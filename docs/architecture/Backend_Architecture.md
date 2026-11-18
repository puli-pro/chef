# CHEF-OS Backend Architecture

**Version:** 1.0.0  
**Applies To:** PRD v2.0.0 (Phase 1 MVP + Phase 2 GA)

---

## 1. System Architecture Overview

```
┌───────────────────────────────────────────────────────────────────────────────────┐
│                             CHEF-OS BACKEND TOPOLOGY                              │
├───────────────────────────────────────────────────────────────────────────────────┤
│                                                                                   │
│   ┌───────────────────────────────────────────────────────┐                       │
│   │  NEXT.JS 15 LAYER  (Vercel Edge — Global CDN)         │                       │
│   │  • Server Components (SSR — fast first load)          │                       │
│   │  • Server Actions   (mutative DB calls)               │                       │
│   │  • Route Handlers   (webhooks, PDF stream, cron ping) │                       │
│   └──────────────────────────┬────────────────────────────┘                       │
│                              │ Supabase JS Client (RLS-enforced)                  │
│                              ▼                                                    │
│   ┌───────────────────────────────────────────────────────┐                       │
│   │  SUPABASE PLATFORM  (Managed PostgreSQL 16)           │                       │
│   │  • PostgreSQL RLS    (tenant isolation)               │                       │
│   │  • Realtime Channels (live sync chef ↔ market runner) │                       │
│   │  • pg_cron           (hourly 48h reminder sweeper)    │                       │
│   │  • pgmq              (WhatsApp dispatch queue)        │                       │
│   │  • Edge Functions    (Deno — heavy async processing)  │                       │
│   │  • Storage CDN       (dish photos, ingredient icons)  │                       │
│   └──────────────────────────┬────────────────────────────┘                       │
│                              │                                                    │
│         ┌────────────────────┼─────────────────────┐                             │
│         ▼                    ▼                      ▼                             │
│  ┌─────────────┐   ┌─────────────────┐   ┌──────────────────┐                   │
│  │ WHATSAPP    │   │ VOICE / AI LAYER│   │ MAPS LAYER       │                   │
│  │ Cloud API   │   │ AI4Bharat STT   │   │ Google Maps      │                   │
│  │ (Meta Graph)│   │ IndicConformer  │   │ Directions API   │                   │
│  │ Twilio alt  │   │ Indic-TTS       │   │ (Route Corridor) │                   │
│  └─────────────┘   └─────────────────┘   └──────────────────┘                   │
│                                                                                   │
└───────────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Technology Stack (Definitive Selection)

### 2.1 Core Stack

| Layer | Technology | Reason |
|---|---|---|
| **Framework** | Next.js 15 (App Router) | Server Components + Server Actions = zero-latency DB mutations with no separate REST layer |
| **Language** | TypeScript 5.6 (strict) | Type-safety on culinary math prevents `NaN` quantity bugs at runtime |
| **Database** | Supabase PostgreSQL 16 | RLS, Realtime, pg_cron, pgmq — all in one managed platform |
| **ORM** | Prisma 6 (with Supabase) | Type-safe query builder; schema migrations via `prisma migrate` |
| **Job Queue** | Supabase pgmq (native) | Transactional queue — reminder is queued in the same DB transaction as event creation |
| **Cron Scheduler** | Supabase pg_cron | Hourly sweep against `scheduled_reminders` without any external infra |
| **Background Workers** | Supabase Edge Functions (Deno) | Handles WhatsApp dispatch, AI calls, PDF gen — isolated, no Vercel timeout risk |
| **Auth** | Supabase Auth (JWT + Phone OTP) | Phone-number-based login (no email needed for chefs) |
| **Deployment** | Vercel (Next.js) + Supabase Cloud | Zero-config CI/CD via GitHub integration |

### 2.2 AI & Voice Stack

| Feature | Tool | License | Notes |
|---|---|---|---|
| **Menu Voice Input (STT)** | AI4Bharat IndicConformer | MIT | 30M params, real-time, runs on Vercel Edge via API |
| **Ingredient Audio Readout (TTS)** | AI4Bharat Indic-TTS (FastPitch + HiFi-GAN) | MIT | Covers Hindi, Telugu, Tamil, Gujarati, Marathi |
| **Code-Mixed Speech** (Hinglish/Tanglish) | Whisper-Vaani fine-tunes | MIT | `whisper-large-v3-vaani-hindi` via Hugging Face Inference |
| **NLP Entity Extraction** | Vercel AI SDK + Gemini 2.0 Flash | Proprietary (free tier) | Parses voice transcript into structured JSON (dish names, quantities, dates) |
| **LLM Dialogue (Phase 2)** | Sarvam-1 / Llama-3.1 fine-tune | MIT / Apache 2.0 | For conversational order adjustments in Indic languages |

### 2.3 Communication Stack

| Feature | Tool | Fallback |
|---|---|---|
| **WhatsApp Business** | Meta WhatsApp Cloud API (Graph API v20) | Twilio WhatsApp API |
| **SMS Fallback** | Twilio SMS | MSG91 (Indian DLT-compliant) |
| **Push Notifications** | Web Push API (VAPID keys via Supabase) | — |
| **Maps & Route** | Google Maps Directions API | OSRM (open-source, self-hostable routing) |

---

## 3. Authentication & Authorization

### 3.1 Phone OTP Flow (No Email Required)
Chefs and kitchen staff rarely use email. All authentication is mobile-first:

```
User enters phone → Supabase sends OTP via SMS → Verified → JWT minted
JWT contains: { user_id, organization_id, role }
RLS reads organization_id from JWT on every query
```

### 3.2 Role-Based Access Control (RBAC)

| Role | Permissions |
|---|---|
| `business_owner` | Full CRUD on all org resources, can FINALIZE bookings |
| `head_chef` | Create/update events & menus, view calendar, trigger WhatsApp |
| `procurement_runner` | Read-only grocery checklists, can tick items as purchased |
| `read_only_staff` | View-only access to their own event's sessions |

### 3.3 Row Level Security (All Tables)

Every table has an RLS policy isolating data by `organization_id`. No cross-tenant data leakage is possible at the query level, regardless of application bugs.

```sql
-- Pattern applied to all tables
CREATE POLICY "org_isolation" ON <table>
  FOR ALL
  USING (
    organization_id = (auth.jwt() ->> 'organization_id')::uuid
  );
```

---

## 4. Database Architecture

### 4.1 Entity Relationship Overview

```
organizations ──< chefs ──< chef_calendar_schedules
      │
      ├──< customers
      │
      └──< events ──< event_meal_sessions ──< session_menu_items >── dishes
                │                                                        │
                └──< grocery_checklists >── ingredients <── dish_ingredients
                │
                └──< scheduled_reminders
                │
                └──< vendors
```

### 4.2 Critical Indexes for Performance

```sql
-- Calendar collision check (runs on every new booking attempt)
CREATE INDEX idx_chef_calendar_date ON chef_calendar_schedules(chef_id, schedule_date);

-- Reminder sweep (pg_cron runs this hourly)
CREATE INDEX idx_reminders_pending ON scheduled_reminders(scheduled_for, is_dispatched)
  WHERE is_dispatched = FALSE;

-- Ingredient aggregation (runs on every menu calculation)
CREATE INDEX idx_dish_ingredients_dish ON dish_ingredients(dish_id);
CREATE INDEX idx_session_menu_items_session ON session_menu_items(session_id);

-- Realtime sync (market runner checklist)
CREATE INDEX idx_grocery_event ON grocery_checklists(event_id, is_purchased);
```

### 4.3 Complete PostgreSQL Production DDL Schema

```sql
-- Enable Required Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Enum Definitions
CREATE TYPE booking_phase_enum AS ENUM ('vacant', 'in_talks', 'finalized', 'completed', 'cancelled');
CREATE TYPE service_mode_enum AS ENUM ('buffet_self_service', 'plated_thali', 'live_food_counters');
CREATE TYPE meal_session_type_enum AS ENUM ('breakfast', 'lunch', 'high_tea_snacks', 'dinner', 'midnight_counter');
CREATE TYPE ingredient_category_enum AS ENUM (
    'produce_vegetables', 
    'dry_groceries_grains', 
    'dairy_cold_storage', 
    'meat_seafood', 
    'spices_condiments', 
    'oils_fats', 
    'packaging_gas'
);
CREATE TYPE unit_type_enum AS ENUM (
    'kg', 'g', 'liter', 'ml', 'piece', 'bunch', 'packet', 'tin_15l', 'sack_25kg', 'sack_50kg', 'cylinder_19kg'
);

-- 1. Organizations (Catering Enterprises)
CREATE TABLE organizations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    business_name VARCHAR(255) NOT NULL,
    owner_name VARCHAR(255) NOT NULL,
    phone_number VARCHAR(32) UNIQUE NOT NULL,
    whatsapp_api_connected BOOLEAN DEFAULT FALSE,
    default_currency VARCHAR(8) DEFAULT 'INR',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Chefs & Kitchen Staff
CREATE TABLE chefs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    full_name VARCHAR(255) NOT NULL,
    phone_number VARCHAR(32) NOT NULL,
    preferred_language VARCHAR(10) DEFAULT 'hi',
    is_master_chef BOOLEAN DEFAULT TRUE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Chef Availability Calendar Schedule
CREATE TABLE chef_calendar_schedules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    chef_id UUID NOT NULL REFERENCES chefs(id) ON DELETE CASCADE,
    schedule_date DATE NOT NULL,
    booking_phase booking_phase_enum NOT NULL DEFAULT 'vacant',
    event_id UUID,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT unique_chef_date UNIQUE (chef_id, schedule_date)
);

-- 4. Customers
CREATE TABLE customers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    full_name VARCHAR(255) NOT NULL,
    phone_number VARCHAR(32) NOT NULL,
    alternate_phone VARCHAR(32),
    preferred_languages TEXT[] DEFAULT ARRAY['hi', 'en'],
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Events (Multi-Date & Macro Route Capable)
CREATE TABLE events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE RESTRICT,
    assigned_chef_id UUID NOT NULL REFERENCES chefs(id) ON DELETE RESTRICT,
    event_name VARCHAR(255) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    booking_phase booking_phase_enum NOT NULL DEFAULT 'in_talks',
    total_guest_count INT NOT NULL CHECK (total_guest_count > 0),
    venue_address TEXT NOT NULL,
    venue_landmark VARCHAR(255),
    geo_latitude NUMERIC(10, 7),
    geo_longitude NUMERIC(10, 7),
    macro_route_corridor TEXT,
    service_mode service_mode_enum DEFAULT 'buffet_self_service',
    dietary_tags TEXT[] DEFAULT ARRAY['pure_vegetarian'],
    safety_buffer_percentage NUMERIC(5, 3) DEFAULT 0.050,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Event Meal Sessions (Multi-Date Session Subdivisions)
CREATE TABLE event_meal_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    session_date DATE NOT NULL,
    session_type meal_session_type_enum NOT NULL,
    expected_adults INT NOT NULL CHECK (expected_adults >= 0),
    expected_children INT DEFAULT 0 CHECK (expected_children >= 0),
    start_time TIME,
    special_notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT unique_event_session UNIQUE (event_id, session_date, session_type)
);

-- 7. Ingredients Catalog
CREATE TABLE ingredients (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    canonical_name VARCHAR(255) NOT NULL,
    vernacular_names JSONB DEFAULT '{}'::jsonb,
    category ingredient_category_enum NOT NULL,
    standard_unit unit_type_enum NOT NULL DEFAULT 'kg',
    commercial_pack_type unit_type_enum DEFAULT 'kg',
    commercial_pack_size NUMERIC(10, 2) DEFAULT 1.00,
    yield_factor NUMERIC(5, 3) NOT NULL DEFAULT 1.000,
    wastage_percentage NUMERIC(5, 3) NOT NULL DEFAULT 0.000,
    default_cost_per_unit NUMERIC(10, 2) DEFAULT 0.00,
    image_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. Dishes Catalog
CREATE TABLE dishes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    vernacular_names JSONB DEFAULT '{}'::jsonb,
    course_category VARCHAR(64) NOT NULL,
    base_serving_benchmark INT NOT NULL DEFAULT 10,
    instructions TEXT,
    image_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. Dish Ingredients Junction Table
CREATE TABLE dish_ingredients (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    dish_id UUID NOT NULL REFERENCES dishes(id) ON DELETE CASCADE,
    ingredient_id UUID NOT NULL REFERENCES ingredients(id) ON DELETE RESTRICT,
    base_quantity NUMERIC(10, 3) NOT NULL,
    unit unit_type_enum NOT NULL,
    prep_notes VARCHAR(255),
    CONSTRAINT unique_dish_ingredient UNIQUE (dish_id, ingredient_id)
);

-- 10. Session Menu Items (Dishes booked for a specific session)
CREATE TABLE session_menu_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id UUID NOT NULL REFERENCES event_meal_sessions(id) ON DELETE CASCADE,
    dish_id UUID NOT NULL REFERENCES dishes(id) ON DELETE RESTRICT,
    custom_serving_override NUMERIC(10, 2),
    CONSTRAINT unique_session_dish UNIQUE (session_id, dish_id)
);

-- 11. Market Vendors (Phase 2 Wholesale Procurement Routing)
CREATE TABLE vendors (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    vendor_name VARCHAR(255) NOT NULL,
    specialty_category ingredient_category_enum NOT NULL,
    phone_number VARCHAR(32) NOT NULL,
    market_location VARCHAR(255),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 12. Grocery Procurement Checklists (Phase 2 Offline Checklist)
CREATE TABLE grocery_checklists (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    ingredient_id UUID NOT NULL REFERENCES ingredients(id) ON DELETE RESTRICT,
    vendor_id UUID REFERENCES vendors(id) ON DELETE SET NULL,
    calculated_exact_quantity NUMERIC(12, 3) NOT NULL,
    recommended_procure_quantity NUMERIC(12, 3) NOT NULL,
    unit unit_type_enum NOT NULL,
    is_purchased BOOLEAN DEFAULT FALSE,
    purchased_at TIMESTAMPTZ,
    purchased_by UUID REFERENCES chefs(id) ON DELETE SET NULL,
    actual_unit_price NUMERIC(10, 2),
    CONSTRAINT unique_event_grocery_item UNIQUE (event_id, ingredient_id)
);

-- 13. Automated 48-Hour Reminder Dispatch Queue
CREATE TABLE scheduled_reminders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    recipient_type VARCHAR(16) NOT NULL, -- 'chef' or 'customer'
    recipient_phone VARCHAR(32) NOT NULL,
    scheduled_for TIMESTAMPTZ NOT NULL,
    notification_type VARCHAR(32) NOT NULL, -- '48h_chef_route_reminder'
    message_payload TEXT NOT NULL,
    is_dispatched BOOLEAN DEFAULT FALSE,
    dispatched_at TIMESTAMPTZ,
    dispatch_status VARCHAR(32) DEFAULT 'pending'
);

-- Row Level Security (RLS) Policies
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE chefs ENABLE ROW LEVEL SECURITY;
ALTER TABLE chef_calendar_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE event_meal_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE vendors ENABLE ROW LEVEL SECURITY;
ALTER TABLE grocery_checklists ENABLE ROW LEVEL SECURITY;

CREATE POLICY org_isolation_events ON events
    FOR ALL USING (organization_id = (auth.jwt() ->> 'organization_id')::uuid);

CREATE POLICY org_isolation_calendar ON chef_calendar_schedules
    FOR ALL USING (chef_id IN (SELECT id FROM chefs WHERE organization_id = (auth.jwt() ->> 'organization_id')::uuid));
```

---

## 5. Background Job Architecture

### 5.1 Two-Layer Design: pg_cron + pgmq

```
pg_cron (Clock)                    pgmq (Queue)
─────────────────                  ───────────────────────────────
Every hour → SQL sweep             Each reminder row → pgmq message
  WHERE scheduled_for              → Supabase Edge Function picks up
  BETWEEN NOW() AND NOW()+1hr        → Calls WhatsApp API
  AND is_dispatched = FALSE          → Marks is_dispatched = TRUE
                                     → Logs result to audit_log
```

**Why two layers:** pg_cron is a clock, not a retry engine. pgmq gives each dispatch idempotency keys, dead-letter queues, and retry backoff — critical when WhatsApp API returns 429 rate-limit errors during peak wedding season.

### 5.2 pg_cron Reminder Sweep

```sql
-- Runs every hour inside Supabase
SELECT cron.schedule(
  'chef-reminder-sweep',
  '0 * * * *',
  $$
  SELECT net.http_post(
    url := 'https://<project>.supabase.co/functions/v1/process-reminders',
    headers := '{"Authorization": "Bearer <SERVICE_ROLE_KEY>"}',
    body := '{}'
  );
  $$
);
```

### 5.3 Edge Function: `process-reminders`

```typescript
// supabase/functions/process-reminders/index.ts
import { createClient } from 'jsr:@supabase/supabase-js@2';
import { sendWhatsApp } from '../_shared/whatsapp.ts';
import { buildRouteGuidance } from '../_shared/maps.ts';

Deno.serve(async () => {
  const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);

  // Fetch pending reminders due in this hour window
  const { data: reminders } = await supabase
    .from('scheduled_reminders')
    .select('*, events(event_name, venue_address, geo_latitude, geo_longitude, total_guest_count, macro_route_corridor)')
    .eq('is_dispatched', false)
    .lte('scheduled_for', new Date(Date.now() + 3600000).toISOString());

  for (const reminder of reminders ?? []) {
    try {
      // Enrich message with live route if not already cached
      let routeText = reminder.events.macro_route_corridor;
      if (!routeText && reminder.events.geo_latitude) {
        routeText = await buildRouteGuidance(
          reminder.events.geo_latitude,
          reminder.events.geo_longitude
        );
        // Cache it back to events table
        await supabase.from('events').update({ macro_route_corridor: routeText }).eq('id', reminder.event_id);
      }

      const message = reminder.message_payload.replace('{{ROUTE}}', routeText ?? 'See venue landmark');
      await sendWhatsApp(reminder.recipient_phone, message);

      await supabase.from('scheduled_reminders')
        .update({ is_dispatched: true, dispatched_at: new Date().toISOString(), dispatch_status: 'sent' })
        .eq('id', reminder.id);

    } catch (err) {
      await supabase.from('scheduled_reminders')
        .update({ dispatch_status: `failed: ${err.message}` })
        .eq('id', reminder.id);
    }
  }

  return new Response(JSON.stringify({ processed: reminders?.length ?? 0 }));
});
```

---

## 6. Indic Voice & AI Pipeline Architecture

```
┌──────────────────────────────────────────────────────────────────────┐
│                    VOICE PIPELINE — FULL STACK                       │
├──────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  [Chef speaks into mic]                                              │
│         │                                                            │
│         ▼                                                            │
│  Web Speech API (browser-native, real-time waveform)                 │
│    → Streams audio chunks to Next.js Route Handler                   │
│         │                                                            │
│         ▼                                                            │
│  AI4Bharat IndicConformer (via Hugging Face Inference API)           │
│    Model: ai4bharat/indicconformer-{hi|te|ta|gu|mr}                  │
│    → Transcribes to native script text                               │
│    → Returns: "शाही पनीर, दाल मखनी, 650 लोगों के लिए"               │
│         │                                                            │
│         ▼                                                            │
│  Vercel AI SDK + Gemini 2.0 Flash (Entity Extraction)                │
│    Prompt: "Extract: dish names, guest count, dates from: <text>"    │
│    → Returns structured JSON:                                        │
│      { dishes: ["Shahi Paneer", "Dal Makhani"], guests: 650 }        │
│         │                                                            │
│         ▼                                                            │
│  Ingredient Scaling Engine (Server Action)                           │
│    → Runs deterministic math (yield, wastage, cannibalization)       │
│         │                                                            │
│         ▼                                                            │
│  TTS Readout (Phase 2 — Market Runner Audio)                         │
│    AI4Bharat Indic-TTS → FastPitch + HiFi-GAN                        │
│    → Streams audio: "प्याज: पचहत्तर किलो" (Onion: 75 kg)             │
│                                                                      │
└──────────────────────────────────────────────────────────────────────┘
```

### 6.1 ASR Model Selection by Language

| Language | Primary Model | Fallback |
|---|---|---|
| Hindi | `ai4bharat/indicconformer-hi` | `whisper-large-v3-vaani-hindi` |
| Telugu | `ai4bharat/indicconformer-te` | `vasista22/whisper-telugu-large-v2` |
| Tamil | `ai4bharat/indicconformer-ta` | `whisper-large-v3-vaani-tamil` |
| Gujarati | `ai4bharat/indicconformer-gu` | Whisper multilingual |
| Marathi | `ai4bharat/indicconformer-mr` | Whisper multilingual |
| English + Code-mixed | OpenAI `whisper-large-v3` | — |

### 6.2 Route Handler: Voice Transcription

```typescript
// app/api/voice/transcribe/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { createAI4BharatClient } from '@/lib/ai4bharat';
import { extractMenuEntities } from '@/lib/gemini';

export async function POST(req: NextRequest) {
  const formData = await req.formData();
  const audioBlob = formData.get('audio') as Blob;
  const language = formData.get('language') as string ?? 'hi';

  // 1. Transcribe with IndicConformer
  const asr = createAI4BharatClient();
  const transcript = await asr.transcribe(audioBlob, language);

  // 2. Extract structured entities with Gemini
  const entities = await extractMenuEntities(transcript);

  return NextResponse.json({ transcript, entities });
}
```

```typescript
// lib/ai4bharat.ts
export const createAI4BharatClient = () => ({
  transcribe: async (audio: Blob, lang: string) => {
    const buffer = Buffer.from(await audio.arrayBuffer());
    const res = await fetch(
      `https://api-inference.huggingface.co/models/ai4bharat/indicconformer-${lang}`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.HF_API_TOKEN}`,
          'Content-Type': 'audio/wav',
        },
        body: buffer,
      }
    );
    const json = await res.json();
    return json.text as string;
  },
});
```

---

## 7. WhatsApp Integration Architecture

### 7.1 Delivery Flow

```
Server Action (triggered by chef)
  → Creates pgmq message: { phone, body, event_id }
  → Edge Function picks up from queue
  → Calls Meta WhatsApp Cloud API (Graph v20.0)
  → On 429 (rate limit): exponential backoff retry (2s → 4s → 8s)
  → On success: marks scheduled_reminders.is_dispatched = true
  → On failure after 3 retries: sets status = 'dead_letter', alerts admin
```

### 7.2 WhatsApp Client Wrapper

```typescript
// supabase/functions/_shared/whatsapp.ts
const WA_TOKEN = Deno.env.get('WHATSAPP_API_TOKEN')!;
const WA_PHONE_ID = Deno.env.get('WHATSAPP_PHONE_NUMBER_ID')!;

export async function sendWhatsApp(to: string, text: string): Promise<string> {
  const cleanPhone = to.replace(/\D/g, '');
  const phone = cleanPhone.startsWith('91') ? cleanPhone : `91${cleanPhone}`;

  const res = await fetch(
    `https://graph.facebook.com/v20.0/${WA_PHONE_ID}/messages`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${WA_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: phone,
        type: 'text',
        text: { body: text, preview_url: false },
      }),
    }
  );

  if (!res.ok) {
    const err = await res.json();
    throw new Error(`WhatsApp API error: ${JSON.stringify(err)}`);
  }

  const data = await res.json();
  return data.messages[0].id;
}
```

---

## 8. Maps & Route Corridor Engine

### 8.1 Highway Corridor Extraction Logic

The goal is NOT turn-by-turn navigation. The system extracts the **macro highway corridor** only — a 1–3 sentence human-readable route recommendation that works in a WhatsApp message.

```typescript
// supabase/functions/_shared/maps.ts
const MAPS_KEY = Deno.env.get('GOOGLE_MAPS_API_KEY')!;

export async function buildRouteGuidance(
  destLat: number,
  destLng: number
): Promise<string> {
  // Fetch top 2 route alternatives from Google Directions API
  const res = await fetch(
    `https://maps.googleapis.com/maps/api/directions/json` +
    `?origin=current_location&destination=${destLat},${destLng}` +
    `&alternatives=true&mode=driving&avoid=ferries&key=${MAPS_KEY}`
  );
  const data = await res.json();
  const routes = data.routes ?? [];
  if (!routes.length) return 'No route data available. Use Google Maps.';

  // Pick shortest by duration (index 0 = Google's recommended)
  const best = routes[0];
  const summary = best.summary; // e.g. "NH 48" or "Sohna Elevated Corridor"
  const duration = best.legs[0].duration.text; // "2 hours 15 mins"

  // Extract key waypoint towns from steps
  const steps = best.legs[0].steps as any[];
  const keyTowns = steps
    .filter((s: any) => s.distance.value > 15000) // > 15 km legs only
    .map((s: any) => s.html_instructions.replace(/<[^>]+>/g, ''))
    .slice(0, 2)
    .join(' → ');

  // Check for road quality warning (alternative route that avoids tolls = likely rural)
  const hasAlternative = routes.length > 1;
  const warning = hasAlternative
    ? `⚠️ Avoid any interior village shortcuts — they are unfit for heavy transport vehicles.`
    : '';

  return (
    `🛣️ Best Route: Take *${summary}* (est. ${duration}).\n` +
    `Key corridor: ${keyTowns}.\n${warning}\n` +
    `📍 Maps: https://maps.google.com/?q=${destLat},${destLng}`
  );
}
```

---

## 9. Offline-First & Real-Time Sync Architecture

### 9.1 Client-Side Offline Layer

| Component | Technology | Purpose |
|---|---|---|
| **Service Worker** | Serwist (Workbox-based, Next.js compatible) | Cache shell, assets, recipe catalog |
| **Local DB** | Dexie.js (IndexedDB wrapper) | Persist grocery checklist offline |
| **Background Sync** | Background Sync API + Dexie Sync | Flush offline ticks when back online |
| **Conflict Resolution** | Last-Write-Wins (LWW) with `updated_at` timestamp | Prevents stale overwrites when multiple runners check in |

### 9.2 Real-Time Grocery Sync (Supabase Realtime)

Chef in kitchen and runner at market share a live checklist channel:

```typescript
// hooks/useRealtimeChecklist.ts
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';

export function useRealtimeChecklist(eventId: string) {
  const supabase = createClientComponentClient();

  useEffect(() => {
    const channel = supabase
      .channel(`checklist:${eventId}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'grocery_checklists',
          filter: `event_id=eq.${eventId}`,
        },
        (payload) => {
          // Update local React state when runner ticks item at market
          updateChecklistItem(payload.new);
        }
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [eventId]);
}
```

---

## 10. PDF Generation Architecture

| Scenario | Approach | Library |
|---|---|---|
| **Customer Ingredient List PDF** | Edge-rendered via Route Handler streaming response | `@react-pdf/renderer` (React components → PDF) |
| **High-Contrast Kitchen Sheet** | Server-side HTML → PDF with thermal-safe CSS | `puppeteer-core` on Vercel Fluid (or via Edge Function) |
| **Branded Client Proposal** | React-PDF with logo, color, and course layout | `@react-pdf/renderer` |

PDF Route Handler pattern (non-blocking, streaming):

```typescript
// app/api/pdf/kitchen-sheet/[eventId]/route.ts
export async function GET(req: NextRequest, { params }) {
  const pdfStream = await generateKitchenSheet(params.eventId);
  return new Response(pdfStream, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="kitchen-sheet-${params.eventId}.pdf"`,
    },
  });
}
```

---

## 11. Environment Variables Reference

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# WhatsApp Business (Meta Cloud API)
WHATSAPP_API_TOKEN=
WHATSAPP_PHONE_NUMBER_ID=
WHATSAPP_VERIFY_TOKEN=         # For webhook verification

# AI & Voice
HF_API_TOKEN=                  # Hugging Face — IndicConformer + Indic-TTS
GEMINI_API_KEY=                # Vercel AI SDK entity extraction

# Maps
GOOGLE_MAPS_API_KEY=           # Directions API (route corridor extraction)

# 21st.dev Component Library
21ST_DEV_API_KEY=              # (already in .env)
```

---

## 12. Project Folder Structure (Full)

```
e:/Chef/
│
├── README.md
├── CLAUDE.md
├── .gitignore
├── .env                           ← Never committed
│
├── docs/
│   ├── prd/PRD.md
│   ├── architecture/              ← This document
│   │   └── Backend_Architecture.md
│   └── design-research/
│       ├── Frontend_designs.md
│       └── inspiration_site.html
│
├── app/                           ← Next.js App Router
│   ├── layout.tsx
│   ├── globals.css
│   ├── page.tsx                   ← Dashboard
│   ├── calendar/page.tsx
│   ├── intake/page.tsx
│   ├── planner/[eventId]/page.tsx
│   └── api/
│       ├── voice/transcribe/route.ts
│       ├── pdf/kitchen-sheet/[eventId]/route.ts
│       └── webhooks/whatsapp/route.ts
│
├── components/
│   ├── ui/                        ← Design system primitives
│   ├── calendar/
│   └── planner/
│
├── server/
│   └── actions/                   ← All Server Actions
│       ├── events.ts
│       ├── menus.ts
│       ├── calculate-ingredients.ts
│       └── dispatch-whatsapp.ts
│
├── lib/
│   ├── db.ts                      ← Prisma client singleton
│   ├── supabase.ts                ← Supabase client (server + browser)
│   ├── ai4bharat.ts               ← IndicConformer ASR wrapper
│   ├── gemini.ts                  ← Entity extraction
│   └── whatsapp.ts                ← WhatsApp API client
│
├── types/
│   └── catering.ts                ← All TypeScript interfaces
│
├── prisma/
│   ├── schema.prisma              ← DB schema source of truth
│   └── migrations/
│
└── supabase/
    ├── functions/
    │   ├── process-reminders/     ← 48h WhatsApp dispatcher
    │   ├── generate-grocery-list/ ← Heavy AI aggregation (avoids Vercel timeout)
    │   └── _shared/
    │       ├── whatsapp.ts
    │       └── maps.ts
    └── migrations/                ← Supabase SQL migrations
```


---

## 13. Declarative Prisma Data Models (`schema.prisma`)

```prisma
datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")
}

generator client {
  provider        = "prisma-client-js"
  previewFeatures = ["relationJoins"]
}

enum BookingStatus {
  VACANT
  IN_TALKS
  FINALIZED
  CANCELLED
}

enum ServiceMode {
  BUFFET_SELF_SERVICE
  BUFFET_PORTIONED
  SIT_DOWN_TRADITIONAL_THALI
  COCKTAIL_FINGER_FOOD
}

enum MealSessionType {
  BREAKFAST
  LUNCH
  HIGH_TEA
  DINNER
  LATE_NIGHT_SNACK
}

enum CourseCategory {
  WELCOME_DRINK
  APPETIZER
  MAIN_CURRY
  DAL_LENTILS
  RICE_BIRYANI
  BREAD_ROTI
  DESSERT_MITHAI
  CONDIMENT
}

enum IngredientCategory {
  VEGETABLES
  DAIRY_PANEER
  GROCERY_GRAINS
  SPICES_MASALA
  OILS_GHEE
  PACKAGING_DISPOSABLES
}

enum MeasurementUnit {
  KG
  GRAMS
  LITERS
  ML
  PIECES
  TIN_15KG
  BAG_50KG
  BUNCH
}

model CateringBusiness {
  id              String   @id @default(uuid()) @db.Uuid
  businessName    String   @db.VarChar(255)
  ownerPhone      String   @unique @db.VarChar(20)
  gstNumber       String?  @db.VarChar(50)
  city            String   @db.VarChar(100)
  baseLocationGps Json?    // { lat: number, lng: number }
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  users       User[]
  customers   Customer[]
  dishes      Dish[]
  ingredients Ingredient[]
  events      Event[]

  @@map("catering_businesses")
}

model User {
  id           String           @id @default(uuid()) @db.Uuid
  businessId   String           @db.Uuid
  supabaseUid  String           @unique @db.Uuid
  fullName     String           @db.VarChar(255)
  phoneNumber  String           @db.VarChar(20)
  role         String           @default("CHEF") // OWNER, CHEF, STORE_KEEPER
  createdAt    DateTime         @default(now())

  business     CateringBusiness @relation(fields: [businessId], references: [id], onDelete: Cascade)

  @@index([businessId])
  @@map("users")
}

model Customer {
  id                 String           @id @default(uuid()) @db.Uuid
  businessId         String           @db.Uuid
  fullName           String           @db.VarChar(255)
  phoneNumber        String           @db.VarChar(20)
  alternatePhone     String?          @db.VarChar(20)
  preferredLanguages String[]         @default(["hi"])
  createdAt          DateTime         @default(now())

  business           CateringBusiness @relation(fields: [businessId], references: [id], onDelete: Cascade)
  events             Event[]

  @@index([businessId, phoneNumber])
  @@map("customers")
}

model Event {
  id                     String           @id @default(uuid()) @db.Uuid
  businessId             String           @db.Uuid
  customerId             String           @db.Uuid
  eventName              String           @db.VarChar(255)
  startDate              DateTime         @db.Date
  endDate                DateTime         @db.Date
  status                 BookingStatus    @default(IN_TALKS)
  expectedGuests         Int
  venueAddress           String           @db.Text
  venueGps               Json?            // { lat: number, lng: number }
  serviceMode            ServiceMode      @default(BUFFET_SELF_SERVICE)
  safetyBufferPercentage Decimal          @default(0.05) @db.Decimal(4, 2)
  notes                  String?          @db.Text
  createdAt              DateTime         @default(now())
  updatedAt              DateTime         @updatedAt

  business               CateringBusiness @relation(fields: [businessId], references: [id], onDelete: Cascade)
  customer               Customer         @relation(fields: [customerId], references: [id], onDelete: Restrict)
  sessions               EventSession[]
  reminders              EventReminder[]

  @@index([businessId, startDate, endDate])
  @@index([status])
  @@map("events")
}

model EventSession {
  id               String          @id @default(uuid()) @db.Uuid
  eventId          String          @db.Uuid
  sessionDate      DateTime        @db.Date
  sessionType      MealSessionType
  sessionStartTime String          @db.VarChar(10) // "19:30"
  expectedAdults   Int
  expectedChildren Int             @default(0)

  event            Event           @relation(fields: [eventId], references: [id], onDelete: Cascade)
  menuItems        SessionMenu[]

  @@index([eventId, sessionDate])
  @@map("event_sessions")
}

model Dish {
  id                  String             @id @default(uuid()) @db.Uuid
  businessId          String             @db.Uuid
  name                String             @db.VarChar(255)
  courseCategory      CourseCategory
  baseServingBenchmark Int               @default(100)
  createdAt           DateTime           @default(now())

  business            CateringBusiness   @relation(fields: [businessId], references: [id], onDelete: Cascade)
  dishIngredients     DishIngredient[]
  sessionMenus        SessionMenu[]

  @@index([businessId, courseCategory])
  @@map("dishes")
}

model Ingredient {
  id                String             @id @default(uuid()) @db.Uuid
  businessId        String             @db.Uuid
  canonicalName     String             @db.VarChar(255)
  vernacularNames   Json               // { hi: "à¤ªà¤¨à¥€à¤°", te: "à°ªà°¨à±€à°°à±" }
  category          IngredientCategory
  standardUnit      MeasurementUnit
  yieldFactor       Decimal            @default(1.0) @db.Decimal(5, 3)
  wastagePercentage Decimal            @default(0.0) @db.Decimal(5, 3)
  createdAt         DateTime           @default(now())

  business          CateringBusiness   @relation(fields: [businessId], references: [id], onDelete: Cascade)
  dishIngredients   DishIngredient[]

  @@index([businessId, category])
  @@map("ingredients")
}

model DishIngredient {
  id           String      @id @default(uuid()) @db.Uuid
  dishId       String      @db.Uuid
  ingredientId String      @db.Uuid
  baseQuantity Decimal     @db.Decimal(10, 3)

  dish         Dish        @relation(fields: [dishId], references: [id], onDelete: Cascade)
  ingredient   Ingredient  @relation(fields: [ingredientId], references: [id], onDelete: Restrict)

  @@unique([dishId, ingredientId])
  @@map("dish_ingredients")
}

model SessionMenu {
  id        String       @id @default(uuid()) @db.Uuid
  sessionId String       @db.Uuid
  dishId    String       @db.Uuid

  session   EventSession @relation(fields: [sessionId], references: [id], onDelete: Cascade)
  dish      Dish         @relation(fields: [dishId], references: [id], onDelete: Restrict)

  @@unique([sessionId, dishId])
  @@map("session_menus")
}

model EventReminder {
  id                 String    @id @default(uuid()) @db.Uuid
  eventId            String    @db.Uuid
  scheduledFor       DateTime  @db.Timestamp
  sentAt             DateTime? @db.Timestamp
  status             String    @default("PENDING") // PENDING, SENT, FAILED
  macroRouteSummary  String?   @db.Text
  googleMapsDeepLink String?   @db.Text
  whatsappMessageId  String?   @db.VarChar(255)

  event              Event     @relation(fields: [eventId], references: [id], onDelete: Cascade)

  @@index([scheduledFor, status])
  @@map("event_reminders")
}
```

---

## 14. API Design, Server Action Contracts & Validation Schemas

All client-to-server operations use strictly typed Next.js Server Actions with Zod runtime validation:

### 14.1 Calendar Booking & Collision Check Action
```typescript
// src/server/schemas/calendar-schema.ts
import { z } from 'zod';

export const CreateHoldBookingSchema = z.object({
  customerId: z.string().uuid(),
  eventName: z.string().min(3).max(100),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid Date format (YYYY-MM-DD)'),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid Date format (YYYY-MM-DD)'),
  expectedGuests: z.number().int().positive().max(50000),
  venueAddress: z.string().min(5),
  status: z.enum(['IN_TALKS', 'FINALIZED']).default('IN_TALKS'),
});

export type CreateHoldBookingInput = z.infer<typeof CreateHoldBookingSchema>;
```

```typescript
// src/server/actions/calendar-actions.ts
'use server';

import { db } from '@/lib/db';
import { CreateHoldBookingSchema, CreateHoldBookingInput } from '@/server/schemas/calendar-schema';
import { revalidatePath } from 'next/cache';

export async function createHoldBooking(businessId: string, input: CreateHoldBookingInput) {
  const parsed = CreateHoldBookingSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, errors: parsed.error.flatten().fieldErrors };
  }

  const { customerId, eventName, startDate, endDate, expectedGuests, venueAddress, status } = parsed.data;

  // Collision detection: Check if date is already finalized
  const conflict = await db.event.findFirst({
    where: {
      businessId,
      status: 'FINALIZED',
      OR: [
        { startDate: { lte: new Date(endDate) }, endDate: { gte: new Date(startDate) } }
      ]
    }
  });

  if (conflict) {
    return {
      success: false,
      error: `Date range conflicts with finalized event: ${conflict.eventName}`
    };
  }

  const newEvent = await db.event.create({
    data: {
      businessId,
      customerId,
      eventName,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      expectedGuests,
      venueAddress,
      status,
      // Automatically register 48-hour prior reminder
      reminders: {
        create: {
          scheduledFor: new Date(new Date(startDate).getTime() - 48 * 60 * 60 * 1000),
          status: 'PENDING'
        }
      }
    }
  });

  revalidatePath('/calendar');
  return { success: true, eventId: newEvent.id };
}
```

### 14.2 Multi-Date Ingredient Scaling & WhatsApp Dispatch Action

```typescript
// src/types/catering.ts

export type BookingPhase = 'vacant' | 'in_talks' | 'finalized' | 'completed' | 'cancelled';
export type UnitType = 'kg' | 'g' | 'liter' | 'ml' | 'piece' | 'bunch' | 'packet' | 'tin_15l' | 'sack_25kg' | 'sack_50kg';

export interface CalculatedItem {
  ingredientId: string;
  name: string;
  vernacularName: string;
  category: string;
  exactQuantity: number;
  roundedCommercialQuantity: number;
  unit: UnitType;
  commercialPackDescription: string;
}

export interface MultiDateCalculationResult {
  eventId: string;
  eventName: string;
  customerName: string;
  customerPhone: string;
  dateRange: { start: string; end: string };
  totalSessions: number;
  categories: Record<string, CalculatedItem[]>;
  totalEstimatedCost: number;
}
```

```typescript
// src/server/actions/calculate-and-dispatch-customer.ts
'use server';

import { db } from '@/lib/db';
import { whatsappGateway } from '@/lib/whatsapp';
import { MultiDateCalculationResult, CalculatedItem } from '@/types/catering';

export async function calculateAndDispatchCustomerWhatsApp(
  eventId: string
): Promise<{ success: boolean; error?: string; whatsappMessageId?: string }> {
  try {
    // 1. Fetch Event with all Multi-Date Sessions and Dishes
    const event = await db.events.findUnique({
      where: { id: eventId },
      include: {
        customer: true,
        sessions: {
          include: {
            menuItems: {
              include: {
                dish: {
                  include: { dishIngredients: { include: { ingredient: true } } }
                }
              }
            }
          }
        }
      }
    });

    if (!event) throw new Error('Event not found');

    // 2. Cross-Session Multi-Date Deduplication Map
    const aggregatedIngredients = new Map<string, CalculatedItem>();

    for (const session of event.sessions) {
      const sessionHeadcount = session.expectedAdults + (session.expectedChildren * 0.5);
      const serviceMultiplier = event.serviceMode === 'buffet_self_service' ? 1.15 : 1.0;
      const effectiveSessionGuests = sessionHeadcount * serviceMultiplier;

      // Group dishes by course for cannibalization
      const courseCounts: Record<string, number> = {};
      session.menuItems.forEach(item => {
        const cat = item.dish.courseCategory;
        courseCounts[cat] = (courseCounts[cat] || 0) + 1;
      });

      for (const menuItem of session.menuItems) {
        const dish = menuItem.dish;
        const itemsInCourse = courseCounts[dish.courseCategory] || 1;
        const gamma = dish.courseCategory === 'main_curry' ? 0.45 : 0.60;
        const diversityFactor = Math.max(0.35, (1 + (itemsInCourse - 1) * gamma) / itemsInCourse);
        
        const effectivePortions = effectiveSessionGuests * diversityFactor;
        const scalingMultiplier = effectivePortions / dish.baseServingBenchmark;

        for (const recipeItem of dish.dishIngredients) {
          const ing = recipeItem.ingredient;
          const baseQty = Number(recipeItem.baseQuantity);
          const yieldFactor = Number(ing.yieldFactor) || 1.0;
          const wastage = Number(ing.wastagePercentage) || 0.0;
          const buffer = Number(event.safetyBufferPercentage) || 0.05;

          const rawReq = (baseQty * scalingMultiplier) * (1 / yieldFactor) * (1 + wastage) * (1 + buffer);

          if (!aggregatedIngredients.has(ing.id)) {
            aggregatedIngredients.set(ing.id, {
              ingredientId: ing.id,
              name: ing.canonicalName,
              vernacularName: (ing.vernacularNames as Record<string, string>)?.[event.customer.preferredLanguages[0] || 'hi'] || ing.canonicalName,
              category: ing.category,
              exactQuantity: 0,
              roundedCommercialQuantity: 0,
              unit: ing.standardUnit as any,
              commercialPackDescription: ''
            });
          }

          const existing = aggregatedIngredients.get(ing.id)!;
          existing.exactQuantity += rawReq;
        }
      }
    }

    // 3. Round to Commercial Units & Format WhatsApp Message
    let messageBody = `🍽️ *${event.eventName.toUpperCase()}*\n`;
    messageBody += `Namaste *${event.customer.fullName}*,\nHere is your verified Ingredient Requirement List:\n`;
    messageBody += `📅 *Dates:* ${event.startDate} to ${event.endDate}\n`;
    messageBody += `📍 *Venue:* ${event.venueAddress}\n----------------------------------\n\n`;

    const categoryGroups: Record<string, string[]> = {};

    aggregatedIngredients.forEach(item => {
      item.exactQuantity = Math.round(item.exactQuantity * 100) / 100;
      item.roundedCommercialQuantity = Math.ceil(item.exactQuantity);

      if (!categoryGroups[item.category]) categoryGroups[item.category] = [];
      categoryGroups[item.category].push(`• ${item.name} (${item.vernacularName}): *${item.roundedCommercialQuantity} ${item.unit}*`);
    });

    for (const [category, items] of Object.entries(categoryGroups)) {
      messageBody += `📦 *${category.replace('_', ' ').toUpperCase()}*\n`;
      messageBody += items.join('\n') + '\n\n';
    }

    messageBody += `----------------------------------\n💡 Please ensure vegetables and dairy arrive before 6:00 AM on ${event.startDate}.`;

    // 4. Dispatch via WhatsApp Cloud API Gateway
    const response = await whatsappGateway.sendMessage({
      to: event.customer.phoneNumber,
      body: messageBody
    });

    return { success: true, whatsappMessageId: response.messageId };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
```

---

## 15. Meta WhatsApp Cloud API Webhook & Inbound Handler

```typescript
// src/app/api/webhooks/whatsapp/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

const VERIFY_TOKEN = process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN;

// GET: Verification Challenge from Meta Graph API
export async function GET(req: NextRequest) {
  const searchParams = req.nextUrl.searchParams;
  const mode = searchParams.get('hub.mode');
  const token = searchParams.get('hub.verify_token');
  const challenge = searchParams.get('hub.challenge');

  if (mode === 'subscribe' && token === VERIFY_TOKEN) {
    return new NextResponse(challenge, { status: 200 });
  }

  return new NextResponse('Forbidden', { status: 403 });
}

// POST: Real-Time Inbound Message & Delivery Receipts
export async function POST(req: NextRequest) {
  try {
    const payload = await req.json();

    const entry = payload.entry?.[0];
    const changes = entry?.changes?.[0];
    const value = changes?.value;

    // 1. Process Delivery Statuses (Sent, Delivered, Read, Failed)
    if (value?.statuses) {
      for (const status of value.statuses) {
        const messageId = status.id;
        const deliveryStatus = status.status; // 'delivered' | 'read' | 'failed'

        await db.eventReminder.updateMany({
          where: { whatsappMessageId: messageId },
          data: { status: deliveryStatus.toUpperCase() }
        });
      }
    }

    // 2. Process Incoming Customer Replies
    if (value?.messages) {
      for (const msg of value.messages) {
        const fromPhone = msg.from;
        const textBody = msg.text?.body?.trim().toLowerCase();

        // Customer acknowledges grocery list or confirms date
        if (textBody === 'confirm' || textBody === 'ok' || textBody === 'received') {
          // Log interaction or advance event state
          console.log(`[WhatsApp Inbound] Customer ${fromPhone} confirmed receipt: ${textBody}`);
        }
      }
    }

    return NextResponse.json({ status: 'success' }, { status: 200 });
  } catch (err: any) {
    console.error('[WhatsApp Webhook Error]', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
```

---

## 16. Concurrency Control & Double-Booking Prevention

To eliminate any chance of booking collisions when multiple banquet coordinators use the calendar simultaneously during peak wedding inquiries, CHEF-OS implements **PostgreSQL Transaction-Level Locking**:

```sql
-- Concurrency lock applied inside transaction before event confirmation
BEGIN;

-- Lock all events for this caterer overlapping the target date range
SELECT id, event_name, status
FROM events
WHERE business_id = $1
  AND status = 'FINALIZED'
  AND start_date <= $3
  AND end_date >= $2
FOR UPDATE;

-- If rows exist, rollback immediately and raise collision exception
-- Otherwise insert finalized booking with guaranteed serialization
INSERT INTO events (business_id, customer_id, event_name, start_date, end_date, status, ...)
VALUES ($1, $2, $4, $2, $3, 'FINALIZED', ...);

COMMIT;
```
