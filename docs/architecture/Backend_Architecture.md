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
