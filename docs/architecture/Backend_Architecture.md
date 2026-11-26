# CHEF-OS Backend Architecture

**Version:** 2.0.0
**Applies To:** PRD v2.1.0 (Phase 1 MVP + Phase 2 GA)

> **Single source of truth for data:** the SQL migrations in `supabase/migrations/`. The Prisma schema (§13) is introspected from that database with `prisma db pull` and is never edited by hand to change structure. If this document and a migration disagree, the migration wins and this document must be updated.

---

## 1. System Architecture Overview

```
┌───────────────────────────────────────────────────────────────────────────────────┐
│                             CHEF-OS BACKEND TOPOLOGY                              │
├───────────────────────────────────────────────────────────────────────────────────┤
│                                                                                   │
│   ┌───────────────────────────────────────────────────────┐                       │
│   │  NEXT.JS 15 LAYER  (Vercel — Mumbai bom1 region)      │                       │
│   │  • Server Components (SSR — fast first load)          │                       │
│   │  • Server Actions   (all mutations, Zod-validated)    │                       │
│   │  • Route Handlers   (webhooks, PDF stream, voice)     │                       │
│   └──────────────────────────┬────────────────────────────┘                       │
│                              │ Prisma (server only) + Supabase JS (RLS-enforced)  │
│                              ▼                                                    │
│   ┌───────────────────────────────────────────────────────┐                       │
│   │  SUPABASE PLATFORM  (Managed PostgreSQL 16, ap-south-1)│                      │
│   │  • Row Level Security (tenant + role isolation)       │                       │
│   │  • Realtime Channels  (chef ↔ market runner sync)     │                       │
│   │  • pg_cron + pg_net   (5-minute reminder sweep)       │                       │
│   │  • Edge Functions     (Deno — WhatsApp dispatch)      │                       │
│   │  • Storage CDN        (dish photos, PDFs)             │                       │
│   └──────────────────────────┬────────────────────────────┘                       │
│                              │                                                    │
│         ┌────────────────────┼─────────────────────┐                             │
│         ▼                    ▼                      ▼                             │
│  ┌─────────────┐   ┌─────────────────┐   ┌──────────────────┐                   │
│  │ WHATSAPP    │   │ VOICE / AI LAYER│   │ MAPS LAYER       │                   │
│  │ Cloud API   │   │ AI4Bharat STT   │   │ Google Maps      │                   │
│  │ (Meta Graph)│   │ IndicConformer  │   │ Directions API   │                   │
│  │ Twilio alt  │   │ Gemini (extract)│   │ (Route Corridor) │                   │
│  └─────────────┘   └─────────────────┘   └──────────────────┘                   │
│                                                                                   │
└───────────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Technology Stack (Definitive Selection)

### 2.1 Core Stack

| Layer | Technology | Reason |
|---|---|---|
| **Framework** | Next.js 15 (App Router) | Server Components + Server Actions = no separate REST layer |
| **Language** | TypeScript 5.x (strict) | No `any` in calculation code; prevents `NaN` quantity bugs |
| **Database** | Supabase PostgreSQL 16 | RLS, Realtime, pg_cron, Vault — one managed platform |
| **Schema source** | SQL migrations (`supabase/migrations/`) | Only SQL can express RLS, exclusion constraints, triggers and cron jobs |
| **ORM** | Prisma 6 (introspected client) | Type-safe queries inside Server Actions |
| **Scheduler** | pg_cron + pg_net | Calls the reminder Edge Function every 5 minutes |
| **Dispatch queue** | `scheduled_reminders` table with claim-and-retry (§5) | Idempotent, retryable, no extra infrastructure |
| **Background workers** | Supabase Edge Functions (Deno) | WhatsApp dispatch and heavy jobs outside Vercel timeouts |
| **Auth** | Supabase Auth (Phone OTP) + Custom Access Token Hook | Phone login; JWT carries `organization_id` and `app_role` |
| **Deployment** | Vercel + Supabase Cloud | GitHub-integrated CI/CD |

### 2.2 AI & Voice Stack

| Feature | Tool | License | Notes |
|---|---|---|---|
| **Menu Voice Input (STT)** | AI4Bharat IndicConformer | MIT | Hindi, Telugu, Tamil, Gujarati, Marathi |
| **Ingredient Audio Readout (TTS, Phase 2)** | AI4Bharat Indic-TTS (FastPitch + HiFi-GAN) | MIT | Market-runner audio |
| **Code-Mixed Speech** (Hinglish/Tanglish) | Whisper-Vaani fine-tunes | MIT | Fallback for mixed-language speech |
| **Entity Extraction** | Vercel AI SDK + Gemini 2.0 Flash | Proprietary | Transcript → structured JSON (dishes, guests, dates) |
| **LLM Dialogue (Phase 2)** | Sarvam-1 / Llama-3.1 fine-tune | MIT / Apache 2.0 | Conversational order changes |

### 2.3 Communication Stack

| Feature | Tool | Fallback |
|---|---|---|
| **WhatsApp Business** | Meta WhatsApp Cloud API (Graph API v20) | Twilio WhatsApp API |
| **SMS Fallback** | Twilio SMS | MSG91 (DLT-compliant) |
| **Push Notifications** | Web Push API (VAPID) | — |
| **Maps & Route** | Google Maps Directions API | OSRM (self-hostable) |

---

## 3. Authentication & Authorization

### 3.1 Phone OTP Flow

```
User enters phone → Supabase sends OTP → Verified → Custom Access Token Hook runs
Hook looks up staff_members by auth_user_id and adds two claims:
  { organization_id: <uuid>, app_role: 'business_owner' | 'head_chef' | 'procurement_runner' | 'read_only_staff' }
RLS policies read these claims on every query.
```

> The claim is named `app_role`, **not** `role`. Supabase already uses the `role` claim (`authenticated` / `anon`) to pick the Postgres role; overwriting it breaks every request.

```sql
-- Custom Access Token Hook (enable in Dashboard → Authentication → Hooks)
create or replace function public.custom_access_token_hook(event jsonb)
returns jsonb
language plpgsql
stable
as $$
declare
  claims jsonb := event -> 'claims';
  member record;
begin
  select organization_id, role
    into member
    from public.staff_members
   where auth_user_id = (event ->> 'user_id')::uuid
     and is_active;

  if found then
    claims := jsonb_set(claims, '{organization_id}', to_jsonb(member.organization_id::text));
    claims := jsonb_set(claims, '{app_role}', to_jsonb(member.role::text));
  end if;

  return jsonb_set(event, '{claims}', claims);
end;
$$;

grant usage on schema public to supabase_auth_admin;
grant execute on function public.custom_access_token_hook to supabase_auth_admin;
grant select on public.staff_members to supabase_auth_admin;
revoke execute on function public.custom_access_token_hook from authenticated, anon, public;
```

### 3.2 Role-Based Access Control (RBAC)

| Role (`staff_role` enum) | Permissions |
|---|---|
| `business_owner` | Full CRUD on all organization data; manages staff; the only role that can **finalize** a booking |
| `head_chef` | Create/update customers, events, sessions, menus, catalog; trigger WhatsApp dispatch |
| `procurement_runner` | Read organization data; tick grocery checklist items as purchased |
| `read_only_staff` | Read-only access to organization data |

### 3.3 Which client touches the database

| Client | Runs where | RLS applies? | Rule |
|---|---|---|---|
| **Prisma** | Server Actions / Route Handlers only | **No** (connects as a privileged role) | Every query must filter by the `organizationId` taken from the verified session (`requireStaff()` helper, §14.1). Never import `@/lib/db` into client components. |
| **Supabase JS (user session)** | Browser, Realtime, Server Components | **Yes** | Used for Realtime subscriptions and RLS-protected reads. |
| **Supabase service role** | Edge Functions, public booking Server Action | No | Never exposed to the browser. Public inquiry form is rate-limited. |

---

## 4. Database Architecture

### 4.1 Entity Relationship Overview

```
organizations ──< staff_members ──< chef_time_off
      │                │ (assigned_chef_id)
      ├──< customers   │
      │       │        │
      │       └──< events >──┘
      │              ├──< event_meal_sessions ──< session_menu_items >── dishes ──< dish_ingredients >── ingredients
      │              ├──< grocery_checklists >── ingredients
      │              │          └──> vendors
      │              └──< scheduled_reminders
      └──< vendors
```

**Calendar model:** a chef's day is **derived**, not stored per date.

| Displayed state | Rule |
|---|---|
| `vacant` | No event for that chef covers the date and no `chef_time_off` row covers it |
| `in_talks` | An event with `booking_phase = 'in_talks'` covers the date (amber, hold until `hold_expires_at`) |
| `finalized` | An event with `booking_phase = 'finalized'` covers the date (red, locked) |
| `completed` / `cancelled` | Archived events (grey) |

This removes the old one-row-per-date `chef_calendar_schedules` table, which had to be kept in sync with `events` by hand. Double-booking is blocked by a database exclusion constraint (§16).

Every tenant table carries `organization_id`, so one RLS pattern covers all of them.

### 4.2 Production DDL (`supabase/migrations/0001_core_schema.sql`)

```sql
-- Extensions
create extension if not exists pgcrypto;    -- gen_random_uuid()
create extension if not exists btree_gist;  -- exclusion constraint on (chef, date range)

-- Enums (lowercase values; identical strings are used in TypeScript)
create type staff_role          as enum ('business_owner', 'head_chef', 'procurement_runner', 'read_only_staff');
create type booking_phase       as enum ('in_talks', 'finalized', 'completed', 'cancelled'); -- 'vacant' is derived
create type service_mode        as enum ('buffet_self_service', 'plated_thali', 'live_food_counters');
create type meal_session_type   as enum ('breakfast', 'lunch', 'high_tea_snacks', 'dinner', 'midnight_counter');
create type course_category     as enum ('welcome_drink', 'appetizer', 'main_curry', 'dal_lentils',
                                         'rice_biryani', 'bread_roti', 'dessert_mithai', 'condiment');
create type dietary_type        as enum ('pure_veg', 'jain', 'non_veg');
create type ingredient_category as enum ('produce_vegetables', 'dairy_cold_storage', 'dry_groceries_grains',
                                         'meat_seafood', 'spices_condiments', 'oils_fats', 'packaging_gas');
create type unit_type           as enum ('kg', 'g', 'liter', 'ml', 'piece', 'bunch', 'packet',
                                         'tin_15l', 'sack_25kg', 'sack_50kg', 'cylinder_19kg');
create type recipient_type      as enum ('chef', 'customer');
create type reminder_status     as enum ('pending', 'processing', 'sent', 'delivered', 'read', 'failed', 'dead_letter');

-- 1. Organizations (catering businesses = tenants)
create table organizations (
  id                     uuid primary key default gen_random_uuid(),
  business_name          varchar(255) not null,
  owner_name             varchar(255) not null,
  phone_number           varchar(20)  not null unique,            -- E.164, e.g. +919820100000
  gst_number             varchar(20),
  city                   varchar(100),
  base_latitude          numeric(10, 7),                           -- kitchen / depot: route origin
  base_longitude         numeric(10, 7),
  timezone               text not null default 'Asia/Kolkata',
  default_currency       varchar(8) not null default 'INR',
  whatsapp_api_connected boolean not null default false,
  created_at             timestamptz not null default now(),
  updated_at             timestamptz not null default now()
);

-- 2. Staff members (owners, chefs, runners) linked to Supabase Auth users
create table staff_members (
  id                 uuid primary key default gen_random_uuid(),
  organization_id    uuid not null references organizations(id) on delete cascade,
  auth_user_id       uuid unique references auth.users(id) on delete set null,
  full_name          varchar(255) not null,
  phone_number       varchar(20)  not null,
  role               staff_role   not null default 'head_chef',
  preferred_language varchar(10)  not null default 'hi',
  is_active          boolean      not null default true,
  created_at         timestamptz  not null default now(),
  unique (organization_id, phone_number)
);

-- 3. Chef time off (personal blocks shown as unavailable on the calendar)
create table chef_time_off (
  id              uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  chef_id         uuid not null references staff_members(id) on delete cascade,
  start_date      date not null,
  end_date        date not null,
  reason          text,
  created_at      timestamptz not null default now(),
  check (end_date >= start_date)
);

-- 4. Customers
create table customers (
  id                  uuid primary key default gen_random_uuid(),
  organization_id     uuid not null references organizations(id) on delete cascade,
  full_name           varchar(255) not null,
  phone_number        varchar(20)  not null,                      -- E.164
  alternate_phone     varchar(20),                                 -- NULL when not given (never '+91' alone)
  preferred_languages text[] not null default array['hi', 'en'],  -- first entry = WhatsApp language
  created_at          timestamptz not null default now(),
  unique (organization_id, phone_number)
);

-- 5. Events (multi-date bookings; the calendar is derived from this table)
create table events (
  id                       uuid primary key default gen_random_uuid(),
  organization_id          uuid not null references organizations(id) on delete cascade,
  customer_id              uuid not null references customers(id) on delete restrict,
  assigned_chef_id         uuid not null references staff_members(id) on delete restrict,
  event_name               varchar(255) not null,
  event_type               varchar(32),                            -- wedding, reception, sangeet, puja, corporate
  start_date               date not null,
  end_date                 date not null,
  reporting_time           time not null default '06:00',         -- crew reporting time on start_date (org timezone)
  booking_phase            booking_phase not null default 'in_talks',
  hold_expires_at          timestamptz,                            -- in_talks hold, default now() + 72h
  total_guest_count        int not null check (total_guest_count > 0),
  venue_address            text not null,
  venue_landmark           varchar(255),
  venue_latitude           numeric(10, 7),
  venue_longitude          numeric(10, 7),
  macro_route_corridor     text,                                   -- computed from the venue (§8), never hard-coded
  bypass_town              varchar(255),
  service_mode             service_mode not null default 'buffet_self_service',
  dietary_tags             dietary_type[] not null default array['pure_veg']::dietary_type[],
  safety_buffer_percentage numeric(4, 3) not null default 0.050
                           check (safety_buffer_percentage between 0 and 0.300),
  notes                    text,
  created_at               timestamptz not null default now(),
  updated_at               timestamptz not null default now(),
  check (end_date >= start_date),
  -- A chef can never have two FINALIZED events on overlapping dates (see §16)
  constraint no_finalized_overlap exclude using gist (
    assigned_chef_id with =,
    daterange(start_date, end_date, '[]') with &&
  ) where (booking_phase = 'finalized')
);

-- 6. Event meal sessions (one row per date + meal)
create table event_meal_sessions (
  id                uuid primary key default gen_random_uuid(),
  organization_id   uuid not null references organizations(id) on delete cascade,
  event_id          uuid not null references events(id) on delete cascade,
  session_date      date not null,
  session_type      meal_session_type not null,
  label             varchar(100),                                  -- "Day 2: Mehndi Lunch"
  start_time        time,
  expected_adults   int not null check (expected_adults >= 0),
  expected_children int not null default 0 check (expected_children >= 0),
  special_notes     text,
  created_at        timestamptz not null default now(),
  unique (event_id, session_date, session_type)
);

-- 7. Ingredients catalog (per organization)
create table ingredients (
  id                    uuid primary key default gen_random_uuid(),
  organization_id       uuid not null references organizations(id) on delete cascade,
  canonical_name        varchar(255) not null,
  vernacular_names      jsonb not null default '{}'::jsonb,       -- { "hi": "पनीर", "te": "పనీర్" }
  category              ingredient_category not null,
  standard_unit         unit_type not null default 'kg',
  commercial_pack_type  unit_type not null default 'kg',
  commercial_pack_size  numeric(10, 2) not null default 1.00 check (commercial_pack_size > 0),
  yield_factor          numeric(5, 3) not null default 1.000 check (yield_factor > 0),
  wastage_percentage    numeric(5, 3) not null default 0.000 check (wastage_percentage >= 0),
  default_cost_per_unit numeric(10, 2) not null default 0.00,
  image_url             text,
  created_at            timestamptz not null default now(),
  unique (organization_id, canonical_name)
);

-- 8. Dishes catalog (per organization)
create table dishes (
  id                     uuid primary key default gen_random_uuid(),
  organization_id        uuid not null references organizations(id) on delete cascade,
  name                   varchar(255) not null,
  vernacular_names       jsonb not null default '{}'::jsonb,
  course_category        course_category not null,
  dietary_type           dietary_type not null default 'pure_veg',
  base_serving_benchmark int not null default 100 check (base_serving_benchmark > 0), -- recipe quantities are per this many guests
  rate_per_guest         numeric(10, 2),
  instructions           text,
  image_url              text,
  created_at             timestamptz not null default now(),
  unique (organization_id, name)
);

-- 9. Dish ingredients (recipe bill of materials)
create table dish_ingredients (
  id              uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  dish_id         uuid not null references dishes(id) on delete cascade,
  ingredient_id   uuid not null references ingredients(id) on delete restrict,
  base_quantity   numeric(10, 3) not null check (base_quantity > 0),
  unit            unit_type not null,
  prep_notes      varchar(255),
  unique (dish_id, ingredient_id)
);

-- 10. Session menu items (dishes chosen for a session)
create table session_menu_items (
  id                      uuid primary key default gen_random_uuid(),
  organization_id         uuid not null references organizations(id) on delete cascade,
  session_id              uuid not null references event_meal_sessions(id) on delete cascade,
  dish_id                 uuid not null references dishes(id) on delete restrict,
  custom_serving_override numeric(10, 2),
  unique (session_id, dish_id)
);

-- 11. Vendors (Phase 2 procurement routing)
create table vendors (
  id                 uuid primary key default gen_random_uuid(),
  organization_id    uuid not null references organizations(id) on delete cascade,
  vendor_name        varchar(255) not null,
  specialty_category ingredient_category not null,
  phone_number       varchar(20) not null,
  market_location    varchar(255),
  created_at         timestamptz not null default now()
);

-- 12. Grocery checklists (Phase 2 shared offline checklist)
create table grocery_checklists (
  id                           uuid primary key default gen_random_uuid(),
  organization_id              uuid not null references organizations(id) on delete cascade,
  event_id                     uuid not null references events(id) on delete cascade,
  ingredient_id                uuid not null references ingredients(id) on delete restrict,
  vendor_id                    uuid references vendors(id) on delete set null,
  calculated_exact_quantity    numeric(12, 3) not null,
  recommended_procure_quantity numeric(12, 3) not null,
  unit                         unit_type not null,
  is_purchased                 boolean not null default false,
  purchased_at                 timestamptz,
  purchased_by                 uuid references staff_members(id) on delete set null,
  actual_unit_price            numeric(10, 2),
  updated_at                   timestamptz not null default now(),   -- last-write-wins for offline sync
  unique (event_id, ingredient_id)
);

-- 13. Scheduled reminders (48-hour chef reminder + dispatch log)
create table scheduled_reminders (
  id                  uuid primary key default gen_random_uuid(),
  organization_id     uuid not null references organizations(id) on delete cascade,
  event_id            uuid not null references events(id) on delete cascade,
  recipient_type      recipient_type not null,
  recipient_phone     varchar(20) not null,
  notification_type   varchar(32) not null,                        -- '48h_chef_route_reminder'
  scheduled_for       timestamptz not null,                        -- exactly 48h before event start (§5.1)
  status              reminder_status not null default 'pending',
  attempts            int not null default 0,
  last_error          text,
  whatsapp_message_id varchar(255),
  macro_route_summary text,
  maps_deep_link      text,
  dispatched_at       timestamptz,
  created_at          timestamptz not null default now(),
  unique (event_id, recipient_type, notification_type)
);
```

### 4.3 Indexes

```sql
-- Calendar: events covering a date range for one chef
create index idx_events_chef_dates   on events (assigned_chef_id, start_date, end_date);
create index idx_events_org_phase    on events (organization_id, booking_phase);
create index idx_time_off_chef_dates on chef_time_off (chef_id, start_date, end_date);

-- Reminder sweep (every 5 minutes)
create index idx_reminders_due on scheduled_reminders (scheduled_for) where status = 'pending';
create index idx_reminders_wamid on scheduled_reminders (whatsapp_message_id);

-- Ingredient aggregation
create index idx_dish_ingredients_dish    on dish_ingredients (dish_id);
create index idx_session_menu_items_sess  on session_menu_items (session_id);
create index idx_sessions_event           on event_meal_sessions (event_id, session_date);

-- Realtime checklist
create index idx_grocery_event on grocery_checklists (event_id, is_purchased);

-- RLS: every policy filters on organization_id
create index idx_staff_org     on staff_members (organization_id);
create index idx_customers_org on customers (organization_id);
create index idx_events_org    on events (organization_id);
```

### 4.4 Row Level Security (`supabase/migrations/0002_rls.sql`)

All **13** tables have RLS enabled and explicit policies. Claims come from the hook in §3.1. Wrapping the helper calls in `(select …)` lets Postgres evaluate them once per query instead of once per row.

```sql
create schema if not exists private;

create or replace function private.org_id() returns uuid
language sql stable as $$
  select nullif(auth.jwt() ->> 'organization_id', '')::uuid
$$;

create or replace function private.app_role() returns text
language sql stable as $$
  select auth.jwt() ->> 'app_role'
$$;

grant usage on schema private to authenticated;

-- organizations: members read their own tenant; only the owner edits it
alter table organizations enable row level security;
create policy organizations_select on organizations for select to authenticated
  using (id = (select private.org_id()));
create policy organizations_update on organizations for update to authenticated
  using (id = (select private.org_id()) and (select private.app_role()) = 'business_owner')
  with check (id = (select private.org_id()));

-- staff_members: members read colleagues; only the owner manages staff
alter table staff_members enable row level security;
create policy staff_select on staff_members for select to authenticated
  using (organization_id = (select private.org_id()));
create policy staff_write on staff_members for all to authenticated
  using (organization_id = (select private.org_id()) and (select private.app_role()) = 'business_owner')
  with check (organization_id = (select private.org_id()) and (select private.app_role()) = 'business_owner');
create policy staff_auth_hook_read on staff_members for select to supabase_auth_admin
  using (true);

-- Standard tenant tables: every member reads, owners and head chefs write
do $$
declare
  t text;
begin
  foreach t in array array[
    'chef_time_off', 'customers', 'events', 'event_meal_sessions', 'ingredients', 'dishes',
    'dish_ingredients', 'session_menu_items', 'vendors', 'grocery_checklists', 'scheduled_reminders'
  ]
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format(
      'create policy %I on public.%I for select to authenticated
         using (organization_id = (select private.org_id()))',
      t || '_select', t);
    execute format(
      'create policy %I on public.%I for all to authenticated
         using (organization_id = (select private.org_id())
                and (select private.app_role()) in (''business_owner'', ''head_chef''))
         with check (organization_id = (select private.org_id())
                and (select private.app_role()) in (''business_owner'', ''head_chef''))',
      t || '_write', t);
  end loop;
end $$;

-- Market runners may tick checklist items (column limits enforced in the Server Action)
create policy grocery_checklists_runner_update on grocery_checklists for update to authenticated
  using (organization_id = (select private.org_id()) and (select private.app_role()) = 'procurement_runner')
  with check (organization_id = (select private.org_id()));

-- Child rows must belong to the same organization as their parent
create or replace function private.enforce_same_org() returns trigger
language plpgsql as $$
begin
  if TG_TABLE_NAME = 'event_meal_sessions' and
     new.organization_id <> (select organization_id from events where id = new.event_id) then
    raise exception 'organization mismatch';
  elsif TG_TABLE_NAME = 'session_menu_items' and
     new.organization_id <> (select organization_id from event_meal_sessions where id = new.session_id) then
    raise exception 'organization mismatch';
  end if;
  return new;
end $$;

create trigger trg_sessions_same_org   before insert or update on event_meal_sessions
  for each row execute function private.enforce_same_org();
create trigger trg_menu_items_same_org before insert or update on session_menu_items
  for each row execute function private.enforce_same_org();
```

Finalizing a booking is restricted to `business_owner` in the `checkAndHoldCalendarDates` / `finalizeBooking` Server Actions (§14.1).

---

## 5. Background Jobs: the 48-Hour Reminder

### 5.1 When it fires

The reminder fires **exactly 48 hours before the crew reporting time on the first day**, in the organization's timezone:

```
event_start   = start_date + reporting_time   (Asia/Kolkata by default, e.g. 2026-12-20 06:00 IST)
scheduled_for = event_start − 48 hours         (2026-12-18 06:00 IST)
```

The old design used midnight of `start_date`, so a 06:00 event was reminded 54 hours early, and the Edge Function also picked up rows due up to 1 hour in the future. Both are fixed below.

A trigger keeps the reminder correct whenever an event is finalized, rescheduled, re-assigned or cancelled:

```sql
-- supabase/migrations/0003_reminders.sql
create or replace function private.sync_chef_reminder() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  tz         text;
  chef_phone text;
  due_at     timestamptz;
begin
  if new.booking_phase <> 'finalized' then
    delete from scheduled_reminders
     where event_id = new.id and status = 'pending';
    return new;
  end if;

  select o.timezone into tz from organizations o where o.id = new.organization_id;
  select s.phone_number into chef_phone from staff_members s where s.id = new.assigned_chef_id;

  due_at := ((new.start_date + new.reporting_time) at time zone tz) - interval '48 hours';
  if due_at < now() then
    due_at := now();             -- booked less than 48h ahead: send on the next sweep
  end if;

  insert into scheduled_reminders
    (organization_id, event_id, recipient_type, recipient_phone, notification_type, scheduled_for)
  values
    (new.organization_id, new.id, 'chef', chef_phone, '48h_chef_route_reminder', due_at)
  on conflict (event_id, recipient_type, notification_type) do update
    set scheduled_for   = excluded.scheduled_for,
        recipient_phone = excluded.recipient_phone,
        status          = 'pending',
        attempts        = 0,
        last_error      = null
  where scheduled_reminders.status in ('pending', 'failed');

  return new;
end $$;

create trigger trg_events_sync_reminder
  after insert or update of booking_phase, start_date, reporting_time, assigned_chef_id
  on events
  for each row execute function private.sync_chef_reminder();
```

### 5.2 Claim-and-retry dispatch

```
pg_cron (every 5 min) ──pg_net──► Edge Function `process-reminders`
                                     │ rpc('claim_due_reminders')   ← status pending → processing,
                                     │                                FOR UPDATE SKIP LOCKED (no double sends)
                                     │ send WhatsApp
                                     ├─ success → status = 'sent', whatsapp_message_id saved
                                     └─ failure → attempts + 1, retry in 2^attempts minutes,
                                                  'dead_letter' after 3 attempts
```

A reminder is therefore delivered between 0 and 5 minutes after `scheduled_for`, never before it.

```sql
create or replace function public.claim_due_reminders(batch_size int default 50)
returns setof scheduled_reminders
language sql security definer set search_path = public as $$
  update scheduled_reminders r
     set status = 'processing', attempts = r.attempts + 1
   where r.id in (
     select id from scheduled_reminders
      where status = 'pending' and scheduled_for <= now()
      order by scheduled_for
      limit batch_size
      for update skip locked
   )
  returning r.*;
$$;
revoke execute on function public.claim_due_reminders from public, anon, authenticated;

-- Service role key is read from Supabase Vault, never written into SQL
select cron.schedule(
  'chef-reminder-sweep',
  '*/5 * * * *',
  $$
  select net.http_post(
    url     := (select decrypted_secret from vault.decrypted_secrets where name = 'project_url')
               || '/functions/v1/process-reminders',
    headers := jsonb_build_object(
      'Authorization', 'Bearer ' ||
        (select decrypted_secret from vault.decrypted_secrets where name = 'service_role_key'),
      'Content-Type', 'application/json'),
    body    := '{}'::jsonb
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
import { buildChefReminderMessage } from '../_shared/messages.ts';

const MAX_ATTEMPTS = 3;

Deno.serve(async () => {
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  );

  const { data: reminders, error } = await supabase.rpc('claim_due_reminders', { batch_size: 50 });
  if (error) return new Response(error.message, { status: 500 });

  for (const reminder of reminders ?? []) {
    try {
      const { data: event } = await supabase
        .from('events')
        .select('event_name, start_date, reporting_time, total_guest_count, venue_address, venue_landmark, venue_latitude, venue_longitude, macro_route_corridor, bypass_town, organizations(base_latitude, base_longitude), customers(full_name, phone_number)')
        .eq('id', reminder.event_id)
        .single();
      if (!event) throw new Error('Event not found');

      const route = event.macro_route_corridor
        ? { summary: event.macro_route_corridor, mapsLink: mapsLink(event.venue_latitude, event.venue_longitude) }
        : await buildRouteGuidance(event.organizations, event.venue_latitude, event.venue_longitude);

      const messageId = await sendWhatsApp(reminder.recipient_phone, buildChefReminderMessage(event, route));

      await supabase.from('scheduled_reminders').update({
        status: 'sent',
        whatsapp_message_id: messageId,
        macro_route_summary: route.summary,
        maps_deep_link: route.mapsLink,
        dispatched_at: new Date().toISOString(),
        last_error: null,
      }).eq('id', reminder.id);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      const giveUp = reminder.attempts >= MAX_ATTEMPTS;
      await supabase.from('scheduled_reminders').update({
        status: giveUp ? 'dead_letter' : 'pending',
        scheduled_for: giveUp
          ? reminder.scheduled_for
          : new Date(Date.now() + 2 ** reminder.attempts * 60_000).toISOString(),
        last_error: message,
      }).eq('id', reminder.id);
    }
  }

  return Response.json({ processed: reminders?.length ?? 0 });
});

function mapsLink(lat: number | null, lng: number | null): string | null {
  return lat != null && lng != null ? `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}` : null;
}
```

---

## 6. Indic Voice & AI Pipeline

```
[Chef speaks] → MediaRecorder (browser) → POST /api/voice/transcribe
  → AI4Bharat IndicConformer (ai4bharat/indicconformer-{hi|te|ta|gu|mr})
      → "शाही पनीर, दाल मखनी, 650 लोगों के लिए"
  → Vercel AI SDK + Gemini 2.0 Flash (structured output, Zod schema)
      → { dishes: ["Shahi Paneer", "Dal Makhani"], guests: 650 }
  → Form fields pre-filled; chef confirms; saved via Server Action
  → (Phase 2) AI4Bharat Indic-TTS reads quantities aloud: "प्याज: पचहत्तर किलो"
```

### 6.1 ASR Model Selection by Language

| Language | Primary Model | Fallback |
|---|---|---|
| Hindi | `ai4bharat/indicconformer-hi` | `whisper-large-v3-vaani-hindi` |
| Telugu | `ai4bharat/indicconformer-te` | `vasista22/whisper-telugu-large-v2` |
| Tamil | `ai4bharat/indicconformer-ta` | `whisper-large-v3-vaani-tamil` |
| Gujarati | `ai4bharat/indicconformer-gu` | Whisper multilingual |
| Marathi | `ai4bharat/indicconformer-mr` | Whisper multilingual |
| English + code-mixed | `whisper-large-v3` | — |

### 6.2 Route Handler: Voice Transcription

```typescript
// src/app/api/voice/transcribe/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { requireStaff } from '@/lib/auth';
import { transcribeIndic } from '@/lib/ai4bharat';
import { extractMenuEntities } from '@/lib/gemini';

const LanguageSchema = z.enum(['hi', 'te', 'ta', 'gu', 'mr', 'en']);

export async function POST(req: NextRequest) {
  await requireStaff(['business_owner', 'head_chef']);

  const formData = await req.formData();
  const audio = formData.get('audio');
  if (!(audio instanceof Blob)) {
    return NextResponse.json({ error: 'Missing audio' }, { status: 400 });
  }
  const language = LanguageSchema.catch('hi').parse(formData.get('language'));

  const transcript = await transcribeIndic(audio, language);
  const entities = await extractMenuEntities(transcript);
  return NextResponse.json({ transcript, entities });
}
```

```typescript
// src/lib/ai4bharat.ts
import { env } from '@/lib/env';

export async function transcribeIndic(audio: Blob, lang: string): Promise<string> {
  const res = await fetch(
    `https://api-inference.huggingface.co/models/ai4bharat/indicconformer-${lang}`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.HF_API_TOKEN}`, 'Content-Type': audio.type || 'audio/wav' },
      body: Buffer.from(await audio.arrayBuffer()),
    },
  );
  if (!res.ok) throw new Error(`ASR failed: ${res.status}`);
  const json = (await res.json()) as { text?: string };
  return json.text ?? '';
}
```

---

## 7. WhatsApp Integration

### 7.1 Delivery Flow

```
Server Action (chef taps "Send to Customer")
  → sendWhatsAppText() → Meta Cloud API (Graph v20.0)
  → 429 rate limit: retry 2s → 4s → 8s, then return an error to the UI
  → Meta webhook (§15) updates delivery status: sent → delivered → read / failed
```

Business-initiated messages outside the 24-hour customer-service window must use an approved **template** message; the free-text body below is only valid inside that window.

### 7.2 WhatsApp Client Wrapper (shared by Next.js and Edge Functions)

```typescript
// src/lib/whatsapp.ts  (Edge copy: supabase/functions/_shared/whatsapp.ts reads Deno.env)
import { env } from '@/lib/env';

export async function sendWhatsAppText(toE164: string, text: string): Promise<string> {
  const to = toE164.replace(/\D/g, '');   // stored numbers are already E.164 (+91…)

  const res = await fetch(
    `https://graph.facebook.com/v20.0/${env.WHATSAPP_PHONE_NUMBER_ID}/messages`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.WHATSAPP_API_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to,
        type: 'text',
        text: { body: text, preview_url: false },
      }),
    },
  );

  if (!res.ok) {
    throw new Error(`WhatsApp API error ${res.status}: ${await res.text()}`);
  }
  const data = (await res.json()) as { messages: { id: string }[] };
  return data.messages[0].id;
}
```

---

## 8. Maps & Route Corridor Engine

The goal is **not** turn-by-turn navigation. The system extracts the macro highway corridor from the organization's kitchen (`organizations.base_latitude/longitude`) to the venue, as 1–3 lines that fit in a WhatsApp message. The result is cached on `events.macro_route_corridor` and `events.bypass_town`; it is never a hard-coded string.

```typescript
// supabase/functions/_shared/maps.ts
const MAPS_KEY = Deno.env.get('GOOGLE_MAPS_API_KEY')!;

interface DirectionsStep { distance: { value: number }; html_instructions: string }
interface DirectionsRoute { summary: string; legs: { duration: { text: string }; steps: DirectionsStep[] }[] }
interface Origin { base_latitude: number | null; base_longitude: number | null }

export async function buildRouteGuidance(
  origin: Origin,
  destLat: number | null,
  destLng: number | null,
): Promise<{ summary: string; mapsLink: string | null }> {
  if (destLat == null || destLng == null || origin.base_latitude == null || origin.base_longitude == null) {
    return { summary: 'Route not available — use the venue landmark.', mapsLink: null };
  }

  const url = new URL('https://maps.googleapis.com/maps/api/directions/json');
  url.searchParams.set('origin', `${origin.base_latitude},${origin.base_longitude}`);
  url.searchParams.set('destination', `${destLat},${destLng}`);
  url.searchParams.set('alternatives', 'true');
  url.searchParams.set('mode', 'driving');
  url.searchParams.set('key', MAPS_KEY);

  const data = (await (await fetch(url)).json()) as { routes?: DirectionsRoute[] };
  const best = data.routes?.[0];
  const mapsLink = `https://www.google.com/maps/dir/?api=1&destination=${destLat},${destLng}`;
  if (!best) return { summary: 'No route data available. Use Google Maps.', mapsLink };

  const leg = best.legs[0];
  const corridor = leg.steps
    .filter((s) => s.distance.value > 15_000)                    // only legs longer than 15 km
    .map((s) => s.html_instructions.replace(/<[^>]+>/g, ''))
    .slice(0, 2)
    .join(' → ');

  return {
    summary:
      `🛣️ Best route: *${best.summary}* (about ${leg.duration.text}).\n` +
      (corridor ? `Key corridor: ${corridor}.\n` : '') +
      `⚠️ Avoid interior village shortcuts — unfit for heavy kitchen trucks.`,
    mapsLink,
  };
}
```

---

## 9. Offline-First & Real-Time Sync

### 9.1 Client-Side Offline Layer

| Component | Technology | Purpose |
|---|---|---|
| **Service Worker** | Serwist | Cache app shell, assets, recipe catalog |
| **Local DB** | Dexie.js (IndexedDB) | Persist the grocery checklist offline |
| **Background Sync** | Background Sync API + offline queue store | Flush offline ticks when back online |
| **Conflict Resolution** | Last-write-wins on `grocery_checklists.updated_at` | Prevents stale overwrites from multiple runners |

### 9.2 Real-Time Grocery Sync (Supabase Realtime)

```typescript
// src/hooks/use-realtime-checklist.ts
'use client';

import { useEffect } from 'react';
import { createBrowserSupabase } from '@/lib/supabase/client';
import type { GroceryChecklistRow } from '@/types/database';

export function useRealtimeChecklist(eventId: string, onChange: (row: GroceryChecklistRow) => void) {
  useEffect(() => {
    const supabase = createBrowserSupabase();
    const channel = supabase
      .channel(`checklist:${eventId}`)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'grocery_checklists', filter: `event_id=eq.${eventId}` },
        (payload) => onChange(payload.new as GroceryChecklistRow),
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [eventId, onChange]);
}
```

Realtime respects RLS, so a runner only receives rows from their own organization.

---

## 10. PDF Generation

| Scenario | Approach | Library |
|---|---|---|
| **Customer Ingredient List PDF** | Route Handler streaming response | `@react-pdf/renderer` |
| **High-Contrast Kitchen Sheet** | Route Handler, thermal-safe layout | `@react-pdf/renderer` |
| **Branded Client Proposal** | React-PDF with logo and course layout | `@react-pdf/renderer` |

```typescript
// src/app/api/pdf/kitchen-sheet/[eventId]/route.ts
import { NextRequest } from 'next/server';
import { requireStaff } from '@/lib/auth';
import { generateKitchenSheet } from '@/server/pdf/kitchen-sheet';

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ eventId: string }> },   // Next.js 15: params is a Promise
) {
  const { eventId } = await params;
  const staff = await requireStaff();
  const pdfStream = await generateKitchenSheet(staff.organizationId, eventId);

  return new Response(pdfStream, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="kitchen-sheet-${eventId}.pdf"`,
    },
  });
}
```

---

## 11. Environment Variables Reference

The same names are used in `.env.example`, `src/lib/env.ts` (Zod-validated at startup) and all code samples.

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=         # server / Edge Functions only

# Prisma (Supabase connection strings)
DATABASE_URL=                      # pooled, port 6543, ?pgbouncer=true
DIRECT_URL=                        # direct, port 5432 (migrations / db pull)

# WhatsApp Business (Meta Cloud API)
WHATSAPP_API_TOKEN=
WHATSAPP_PHONE_NUMBER_ID=
WHATSAPP_VERIFY_TOKEN=             # webhook verification (§15)
WHATSAPP_APP_SECRET=               # verifies X-Hub-Signature-256 on webhooks

# AI & Voice
HF_API_TOKEN=                      # Hugging Face — IndicConformer + Indic-TTS
GOOGLE_GENERATIVE_AI_API_KEY=      # Gemini via Vercel AI SDK (@ai-sdk/google default name)

# Maps
GOOGLE_MAPS_API_KEY=               # Directions API (server only)
PLACES_BASE_URL=                   # Place search for the intake venue field (server only; default https://photon.komoot.io)

# 21st.dev component CLI (local development only)
TWENTYFIRST_DEV_API_KEY=           # renamed: shell variable names cannot start with a digit
```

Edge Functions read `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` (provided automatically by Supabase) plus `WHATSAPP_API_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID` and `GOOGLE_MAPS_API_KEY` set with `supabase secrets set`. pg_cron reads `project_url` and `service_role_key` from Supabase Vault.

---

## 12. Project Folder Structure

The canonical repository layout lives in **[PRD §16](../prd/PRD.md#16-project-folder--repository-structure)**. Backend-relevant paths:

| Path | Contents |
|---|---|
| `supabase/migrations/` | SQL source of truth: schema, RLS, triggers, cron |
| `supabase/functions/process-reminders/` | 48-hour reminder dispatcher |
| `supabase/functions/_shared/` | `whatsapp.ts`, `maps.ts`, `messages.ts` for Edge Functions |
| `prisma/schema.prisma` | Introspected Prisma schema (`prisma db pull`) |
| `src/server/actions/` | Server Actions (`'use server'`) |
| `src/server/schemas/` | Zod input schemas |
| `src/services/` | Pure business logic, no I/O: ingredient calculator, message builders |
| `src/lib/` | Infrastructure clients: `db.ts`, `supabase/`, `auth.ts`, `env.ts`, `whatsapp.ts`, `maps.ts`, `ai4bharat.ts`, `gemini.ts` |
| `src/types/` | Shared TypeScript types (`catering.ts`, `database.ts`) |

---

## 13. Prisma Data Models (`prisma/schema.prisma`)

Generated with `prisma db pull`, then models and fields renamed with `@@map` / `@map` (Prisma keeps these on re-pull). Enum values are the same lowercase strings as the database and `src/types/catering.ts`. Exclusion constraints, RLS, triggers and cron jobs live only in SQL.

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

enum StaffRole {
  business_owner
  head_chef
  procurement_runner
  read_only_staff
  @@map("staff_role")
}

enum BookingPhase {
  in_talks
  finalized
  completed
  cancelled
  @@map("booking_phase")
}

enum ServiceMode {
  buffet_self_service
  plated_thali
  live_food_counters
  @@map("service_mode")
}

enum MealSessionType {
  breakfast
  lunch
  high_tea_snacks
  dinner
  midnight_counter
  @@map("meal_session_type")
}

enum CourseCategory {
  welcome_drink
  appetizer
  main_curry
  dal_lentils
  rice_biryani
  bread_roti
  dessert_mithai
  condiment
  @@map("course_category")
}

enum DietaryType {
  pure_veg
  jain
  non_veg
  @@map("dietary_type")
}

enum IngredientCategory {
  produce_vegetables
  dairy_cold_storage
  dry_groceries_grains
  meat_seafood
  spices_condiments
  oils_fats
  packaging_gas
  @@map("ingredient_category")
}

enum UnitType {
  kg
  g
  liter
  ml
  piece
  bunch
  packet
  tin_15l
  sack_25kg
  sack_50kg
  cylinder_19kg
  @@map("unit_type")
}

enum RecipientType {
  chef
  customer
  @@map("recipient_type")
}

enum ReminderStatus {
  pending
  processing
  sent
  delivered
  read
  failed
  dead_letter
  @@map("reminder_status")
}

model Organization {
  id                   String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  businessName         String   @map("business_name") @db.VarChar(255)
  ownerName            String   @map("owner_name") @db.VarChar(255)
  phoneNumber          String   @unique @map("phone_number") @db.VarChar(20)
  gstNumber            String?  @map("gst_number") @db.VarChar(20)
  city                 String?  @db.VarChar(100)
  baseLatitude         Decimal? @map("base_latitude") @db.Decimal(10, 7)
  baseLongitude        Decimal? @map("base_longitude") @db.Decimal(10, 7)
  timezone             String   @default("Asia/Kolkata")
  defaultCurrency      String   @default("INR") @map("default_currency") @db.VarChar(8)
  whatsappApiConnected Boolean  @default(false) @map("whatsapp_api_connected")
  createdAt            DateTime @default(now()) @map("created_at") @db.Timestamptz
  updatedAt            DateTime @default(now()) @updatedAt @map("updated_at") @db.Timestamptz

  staff       StaffMember[]
  customers   Customer[]
  events      Event[]
  dishes      Dish[]
  ingredients Ingredient[]
  vendors     Vendor[]

  @@map("organizations")
}

model StaffMember {
  id                String    @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  organizationId    String    @map("organization_id") @db.Uuid
  authUserId        String?   @unique @map("auth_user_id") @db.Uuid
  fullName          String    @map("full_name") @db.VarChar(255)
  phoneNumber       String    @map("phone_number") @db.VarChar(20)
  role              StaffRole @default(head_chef)
  preferredLanguage String    @default("hi") @map("preferred_language") @db.VarChar(10)
  isActive          Boolean   @default(true) @map("is_active")
  createdAt         DateTime  @default(now()) @map("created_at") @db.Timestamptz

  organization   Organization  @relation(fields: [organizationId], references: [id], onDelete: Cascade)
  assignedEvents Event[]
  timeOff        ChefTimeOff[]

  @@unique([organizationId, phoneNumber])
  @@map("staff_members")
}

model ChefTimeOff {
  id             String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  organizationId String   @map("organization_id") @db.Uuid
  chefId         String   @map("chef_id") @db.Uuid
  startDate      DateTime @map("start_date") @db.Date
  endDate        DateTime @map("end_date") @db.Date
  reason         String?
  createdAt      DateTime @default(now()) @map("created_at") @db.Timestamptz

  chef StaffMember @relation(fields: [chefId], references: [id], onDelete: Cascade)

  @@map("chef_time_off")
}

model Customer {
  id                 String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  organizationId     String   @map("organization_id") @db.Uuid
  fullName           String   @map("full_name") @db.VarChar(255)
  phoneNumber        String   @map("phone_number") @db.VarChar(20)
  alternatePhone     String?  @map("alternate_phone") @db.VarChar(20)
  preferredLanguages String[] @default(["hi", "en"]) @map("preferred_languages")
  createdAt          DateTime @default(now()) @map("created_at") @db.Timestamptz

  organization Organization @relation(fields: [organizationId], references: [id], onDelete: Cascade)
  events       Event[]

  @@unique([organizationId, phoneNumber])
  @@map("customers")
}

model Event {
  id                     String        @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  organizationId         String        @map("organization_id") @db.Uuid
  customerId             String        @map("customer_id") @db.Uuid
  assignedChefId         String        @map("assigned_chef_id") @db.Uuid
  eventName              String        @map("event_name") @db.VarChar(255)
  eventType              String?       @map("event_type") @db.VarChar(32)
  startDate              DateTime      @map("start_date") @db.Date
  endDate                DateTime      @map("end_date") @db.Date
  reportingTime          DateTime      @default(dbgenerated("'06:00:00'::time")) @map("reporting_time") @db.Time
  bookingPhase           BookingPhase  @default(in_talks) @map("booking_phase")
  holdExpiresAt          DateTime?     @map("hold_expires_at") @db.Timestamptz
  totalGuestCount        Int           @map("total_guest_count")
  venueAddress           String        @map("venue_address")
  venueLandmark          String?       @map("venue_landmark") @db.VarChar(255)
  venueLatitude          Decimal?      @map("venue_latitude") @db.Decimal(10, 7)
  venueLongitude         Decimal?      @map("venue_longitude") @db.Decimal(10, 7)
  macroRouteCorridor     String?       @map("macro_route_corridor")
  bypassTown             String?       @map("bypass_town") @db.VarChar(255)
  serviceMode            ServiceMode   @default(buffet_self_service) @map("service_mode")
  dietaryTags            DietaryType[] @default([pure_veg]) @map("dietary_tags")
  safetyBufferPercentage Decimal       @default(0.050) @map("safety_buffer_percentage") @db.Decimal(4, 3)
  notes                  String?
  createdAt              DateTime      @default(now()) @map("created_at") @db.Timestamptz
  updatedAt              DateTime      @default(now()) @updatedAt @map("updated_at") @db.Timestamptz

  organization  Organization        @relation(fields: [organizationId], references: [id], onDelete: Cascade)
  customer      Customer            @relation(fields: [customerId], references: [id], onDelete: Restrict)
  assignedChef  StaffMember         @relation(fields: [assignedChefId], references: [id], onDelete: Restrict)
  sessions      EventMealSession[]
  groceryItems  GroceryChecklist[]
  reminders     ScheduledReminder[]

  @@index([assignedChefId, startDate, endDate])
  @@index([organizationId, bookingPhase])
  @@map("events")
}

model EventMealSession {
  id               String          @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  organizationId   String          @map("organization_id") @db.Uuid
  eventId          String          @map("event_id") @db.Uuid
  sessionDate      DateTime        @map("session_date") @db.Date
  sessionType      MealSessionType @map("session_type")
  label            String?         @db.VarChar(100)
  startTime        DateTime?       @map("start_time") @db.Time
  expectedAdults   Int             @map("expected_adults")
  expectedChildren Int             @default(0) @map("expected_children")
  specialNotes     String?         @map("special_notes")
  createdAt        DateTime        @default(now()) @map("created_at") @db.Timestamptz

  event     Event             @relation(fields: [eventId], references: [id], onDelete: Cascade)
  menuItems SessionMenuItem[]

  @@unique([eventId, sessionDate, sessionType])
  @@map("event_meal_sessions")
}

model Ingredient {
  id                 String             @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  organizationId     String             @map("organization_id") @db.Uuid
  canonicalName      String             @map("canonical_name") @db.VarChar(255)
  vernacularNames    Json               @default("{}") @map("vernacular_names")
  category           IngredientCategory
  standardUnit       UnitType           @default(kg) @map("standard_unit")
  commercialPackType UnitType           @default(kg) @map("commercial_pack_type")
  commercialPackSize Decimal            @default(1.00) @map("commercial_pack_size") @db.Decimal(10, 2)
  yieldFactor        Decimal            @default(1.000) @map("yield_factor") @db.Decimal(5, 3)
  wastagePercentage  Decimal            @default(0.000) @map("wastage_percentage") @db.Decimal(5, 3)
  defaultCostPerUnit Decimal            @default(0.00) @map("default_cost_per_unit") @db.Decimal(10, 2)
  imageUrl           String?            @map("image_url")
  createdAt          DateTime           @default(now()) @map("created_at") @db.Timestamptz

  organization    Organization       @relation(fields: [organizationId], references: [id], onDelete: Cascade)
  dishIngredients DishIngredient[]
  groceryItems    GroceryChecklist[]

  @@unique([organizationId, canonicalName])
  @@map("ingredients")
}

model Dish {
  id                   String         @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  organizationId       String         @map("organization_id") @db.Uuid
  name                 String         @db.VarChar(255)
  vernacularNames      Json           @default("{}") @map("vernacular_names")
  courseCategory       CourseCategory @map("course_category")
  dietaryType          DietaryType    @default(pure_veg) @map("dietary_type")
  baseServingBenchmark Int            @default(100) @map("base_serving_benchmark")
  ratePerGuest         Decimal?       @map("rate_per_guest") @db.Decimal(10, 2)
  instructions         String?
  imageUrl             String?        @map("image_url")
  createdAt            DateTime       @default(now()) @map("created_at") @db.Timestamptz

  organization    Organization      @relation(fields: [organizationId], references: [id], onDelete: Cascade)
  dishIngredients DishIngredient[]
  menuItems       SessionMenuItem[]

  @@unique([organizationId, name])
  @@map("dishes")
}

model DishIngredient {
  id             String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  organizationId String   @map("organization_id") @db.Uuid
  dishId         String   @map("dish_id") @db.Uuid
  ingredientId   String   @map("ingredient_id") @db.Uuid
  baseQuantity   Decimal  @map("base_quantity") @db.Decimal(10, 3)
  unit           UnitType
  prepNotes      String?  @map("prep_notes") @db.VarChar(255)

  dish       Dish       @relation(fields: [dishId], references: [id], onDelete: Cascade)
  ingredient Ingredient @relation(fields: [ingredientId], references: [id], onDelete: Restrict)

  @@unique([dishId, ingredientId])
  @@map("dish_ingredients")
}

model SessionMenuItem {
  id                    String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  organizationId        String   @map("organization_id") @db.Uuid
  sessionId             String   @map("session_id") @db.Uuid
  dishId                String   @map("dish_id") @db.Uuid
  customServingOverride Decimal? @map("custom_serving_override") @db.Decimal(10, 2)

  session EventMealSession @relation(fields: [sessionId], references: [id], onDelete: Cascade)
  dish    Dish             @relation(fields: [dishId], references: [id], onDelete: Restrict)

  @@unique([sessionId, dishId])
  @@map("session_menu_items")
}

model Vendor {
  id                String             @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  organizationId    String             @map("organization_id") @db.Uuid
  vendorName        String             @map("vendor_name") @db.VarChar(255)
  specialtyCategory IngredientCategory @map("specialty_category")
  phoneNumber       String             @map("phone_number") @db.VarChar(20)
  marketLocation    String?            @map("market_location") @db.VarChar(255)
  createdAt         DateTime           @default(now()) @map("created_at") @db.Timestamptz

  organization Organization       @relation(fields: [organizationId], references: [id], onDelete: Cascade)
  groceryItems GroceryChecklist[]

  @@map("vendors")
}

model GroceryChecklist {
  id                         String    @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  organizationId             String    @map("organization_id") @db.Uuid
  eventId                    String    @map("event_id") @db.Uuid
  ingredientId               String    @map("ingredient_id") @db.Uuid
  vendorId                   String?   @map("vendor_id") @db.Uuid
  calculatedExactQuantity    Decimal   @map("calculated_exact_quantity") @db.Decimal(12, 3)
  recommendedProcureQuantity Decimal   @map("recommended_procure_quantity") @db.Decimal(12, 3)
  unit                       UnitType
  isPurchased                Boolean   @default(false) @map("is_purchased")
  purchasedAt                DateTime? @map("purchased_at") @db.Timestamptz
  purchasedBy                String?   @map("purchased_by") @db.Uuid
  actualUnitPrice            Decimal?  @map("actual_unit_price") @db.Decimal(10, 2)
  updatedAt                  DateTime  @default(now()) @updatedAt @map("updated_at") @db.Timestamptz

  event      Event      @relation(fields: [eventId], references: [id], onDelete: Cascade)
  ingredient Ingredient @relation(fields: [ingredientId], references: [id], onDelete: Restrict)
  vendor     Vendor?    @relation(fields: [vendorId], references: [id], onDelete: SetNull)

  @@unique([eventId, ingredientId])
  @@map("grocery_checklists")
}

model ScheduledReminder {
  id                String         @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  organizationId    String         @map("organization_id") @db.Uuid
  eventId           String         @map("event_id") @db.Uuid
  recipientType     RecipientType  @map("recipient_type")
  recipientPhone    String         @map("recipient_phone") @db.VarChar(20)
  notificationType  String         @map("notification_type") @db.VarChar(32)
  scheduledFor      DateTime       @map("scheduled_for") @db.Timestamptz
  status            ReminderStatus @default(pending)
  attempts          Int            @default(0)
  lastError         String?        @map("last_error")
  whatsappMessageId String?        @map("whatsapp_message_id") @db.VarChar(255)
  macroRouteSummary String?        @map("macro_route_summary")
  mapsDeepLink      String?        @map("maps_deep_link")
  dispatchedAt      DateTime?      @map("dispatched_at") @db.Timestamptz
  createdAt         DateTime       @default(now()) @map("created_at") @db.Timestamptz

  event Event @relation(fields: [eventId], references: [id], onDelete: Cascade)

  @@unique([eventId, recipientType, notificationType])
  @@map("scheduled_reminders")
}
```

---

## 14. Server Action Contracts & Validation

All mutations are Server Actions with Zod validation. Action names match PRD §11.

### 14.1 Session helper and calendar hold

```typescript
// src/lib/auth.ts
import 'server-only';
import { createServerSupabase } from '@/lib/supabase/server';

export type StaffRole = 'business_owner' | 'head_chef' | 'procurement_runner' | 'read_only_staff';
export interface StaffSession { userId: string; organizationId: string; role: StaffRole }

/** Reads the verified JWT claims set by the Custom Access Token Hook. Throws if not allowed. */
export async function requireStaff(allowed?: StaffRole[]): Promise<StaffSession> {
  const supabase = await createServerSupabase();
  const { data, error } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (error || !claims?.organization_id || !claims.app_role) throw new Error('Not signed in');

  const role = claims.app_role as StaffRole;
  if (allowed && !allowed.includes(role)) throw new Error('Not allowed');
  return { userId: claims.sub, organizationId: claims.organization_id as string, role };
}
```

```typescript
// src/server/schemas/calendar-schema.ts
import { z } from 'zod';

const IsoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD');

export const HoldDatesSchema = z
  .object({
    customerId: z.string().uuid(),
    assignedChefId: z.string().uuid(),
    eventName: z.string().min(3).max(100),
    startDate: IsoDate,
    endDate: IsoDate,
    reportingTime: z.string().regex(/^\d{2}:\d{2}$/).default('06:00'),
    totalGuestCount: z.number().int().positive().max(50_000),
    venueAddress: z.string().min(5),
    bookingPhase: z.enum(['in_talks', 'finalized']).default('in_talks'),
  })
  .refine((v) => v.endDate >= v.startDate, { path: ['endDate'], message: 'End date cannot be before start date' });

export type HoldDatesInput = z.infer<typeof HoldDatesSchema>;
```

```typescript
// src/server/actions/calendar-actions.ts
'use server';

import { revalidatePath } from 'next/cache';
import { db } from '@/lib/db';
import { requireStaff } from '@/lib/auth';
import { HoldDatesSchema, type HoldDatesInput } from '@/server/schemas/calendar-schema';

type HoldResult =
  | { success: true; eventId: string; tentativeOverlaps: { eventName: string; startDate: string }[] }
  | { success: false; error: string; conflictDetails?: { eventName: string; startDate: string; endDate: string } };

const iso = (d: Date) => d.toISOString().slice(0, 10);

export async function checkAndHoldCalendarDates(input: HoldDatesInput): Promise<HoldResult> {
  const staff = await requireStaff(['business_owner', 'head_chef']);
  const parsed = HoldDatesSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0].message };

  const v = parsed.data;
  if (v.bookingPhase === 'finalized' && staff.role !== 'business_owner') {
    return { success: false, error: 'Only the business owner can finalize a booking' };
  }

  const start = new Date(v.startDate);
  const end = new Date(v.endDate);

  // Friendly pre-check for the UI. The exclusion constraint is the real guarantee.
  const overlapping = await db.event.findMany({
    where: {
      organizationId: staff.organizationId,
      assignedChefId: v.assignedChefId,
      bookingPhase: { in: ['in_talks', 'finalized'] },
      startDate: { lte: end },
      endDate: { gte: start },
    },
    select: { eventName: true, startDate: true, endDate: true, bookingPhase: true },
  });

  const finalized = overlapping.find((e) => e.bookingPhase === 'finalized');
  if (finalized) {
    return {
      success: false,
      error: `Date is already booked for ${finalized.eventName}`,
      conflictDetails: { eventName: finalized.eventName, startDate: iso(finalized.startDate), endDate: iso(finalized.endDate) },
    };
  }

  try {
    const event = await db.event.create({
      data: {
        organizationId: staff.organizationId,
        customerId: v.customerId,
        assignedChefId: v.assignedChefId,
        eventName: v.eventName,
        startDate: start,
        endDate: end,
        reportingTime: new Date(`1970-01-01T${v.reportingTime}:00Z`),
        totalGuestCount: v.totalGuestCount,
        venueAddress: v.venueAddress,
        bookingPhase: v.bookingPhase,
        holdExpiresAt: v.bookingPhase === 'in_talks' ? new Date(Date.now() + 72 * 3_600_000) : null,
      },
    });
    // The 48-hour reminder is created by the database trigger once the event is finalized (§5.1).

    revalidatePath('/calendar');
    return {
      success: true,
      eventId: event.id,
      tentativeOverlaps: overlapping.map((e) => ({ eventName: e.eventName, startDate: iso(e.startDate) })),
    };
  } catch (err) {
    // 23P01 exclusion_violation: another finalized booking won the race
    if (err instanceof Error && err.message.includes('no_finalized_overlap')) {
      return { success: false, error: 'These dates were just finalized for another event' };
    }
    throw err;
  }
}
```

### 14.2 Ingredient calculation & customer WhatsApp

The calculation is a **pure function** in `src/services/ingredient-calculator.ts`. The same function powers the live KOT in the browser and the Server Action, so the customer receives exactly what the chef saw.

```typescript
// src/types/catering.ts (excerpt — values match the database enums)
export type BookingPhase = 'in_talks' | 'finalized' | 'completed' | 'cancelled';
export type CalendarDayState = BookingPhase | 'vacant';   // 'vacant' is derived, never stored
export type ServiceMode = 'buffet_self_service' | 'plated_thali' | 'live_food_counters';
export type CourseCategory =
  | 'welcome_drink' | 'appetizer' | 'main_curry' | 'dal_lentils'
  | 'rice_biryani' | 'bread_roti' | 'dessert_mithai' | 'condiment';
export type IngredientCategory =
  | 'produce_vegetables' | 'dairy_cold_storage' | 'dry_groceries_grains' | 'meat_seafood'
  | 'spices_condiments' | 'oils_fats' | 'packaging_gas';
export type UnitType =
  | 'kg' | 'g' | 'liter' | 'ml' | 'piece' | 'bunch' | 'packet'
  | 'tin_15l' | 'sack_25kg' | 'sack_50kg' | 'cylinder_19kg';

export interface CalculatedIngredientItem {
  ingredientId: string;
  name: string;
  vernacularName: string;
  category: IngredientCategory;
  rawExactQuantity: number;          // after yield, wastage and buffer
  roundedCommercialQuantity: number; // rounded up to whole commercial packs
  unit: UnitType;
  commercialPackDescription: string; // "2 x 50kg Bora (100 kg)"
  estimatedCost: number;
}
```

```typescript
// src/services/ingredient-calculator.ts (pure: no database, no network)
import type { CateringEvent, CalculatedIngredientItem, CourseCategory, Dish, Ingredient } from '@/types/catering';

const COURSE_OVERLAP: Partial<Record<CourseCategory, number>> = { main_curry: 0.45, dessert_mithai: 0.7 };
const DEFAULT_OVERLAP = 0.6;
const SERVICE_FACTOR = { buffet_self_service: 1.15, plated_thali: 1.0, live_food_counters: 1.1 } as const;

export function calculateEventIngredients(
  event: CateringEvent,
  dishes: Dish[],
  ingredients: Ingredient[],
): CalculatedIngredientItem[] {
  const dishById = new Map(dishes.map((d) => [d.id, d]));
  const ingById = new Map(ingredients.map((i) => [i.id, i]));
  const totals = new Map<string, number>();

  for (const session of event.sessions) {
    const guests = (session.expectedAdults + session.expectedChildren * 0.5) * SERVICE_FACTOR[event.serviceMode];
    const picked = session.selectedDishIds.flatMap((id) => dishById.get(id) ?? []);

    const perCourse = new Map<CourseCategory, number>();
    for (const d of picked) perCourse.set(d.courseCategory, (perCourse.get(d.courseCategory) ?? 0) + 1);

    for (const dish of picked) {
      const n = perCourse.get(dish.courseCategory) ?? 1;
      const gamma = COURSE_OVERLAP[dish.courseCategory] ?? DEFAULT_OVERLAP;
      const diversity = Math.max(0.35, (1 + (n - 1) * gamma) / n);
      const scale = (guests * diversity) / dish.baseServingBenchmark;

      for (const line of dish.ingredients) {
        const ing = ingById.get(line.ingredientId);
        if (!ing) continue;
        const raw =
          line.baseQuantity * scale * (1 / ing.yieldFactor) * (1 + ing.wastagePercentage) * (1 + event.safetyBufferPercentage);
        totals.set(ing.id, (totals.get(ing.id) ?? 0) + raw);
      }
    }
  }

  const lang = event.customer.preferredLanguages[0] ?? 'hi';
  return [...totals].map(([id, raw]) => {
    const ing = ingById.get(id)!;
    const packs = Math.ceil(raw / ing.commercialPackSize);
    const qty = packs * ing.commercialPackSize;
    return {
      ingredientId: id,
      name: ing.name,
      vernacularName: ing.vernacularNames[lang] ?? ing.vernacularNames.hi ?? ing.name,
      category: ing.category,
      rawExactQuantity: Math.round(raw * 100) / 100,
      roundedCommercialQuantity: qty,
      unit: ing.standardUnit,
      commercialPackDescription: describePacks(packs, ing),
      estimatedCost: Math.round(qty * ing.defaultCostPerUnit),
    };
  });
}

function describePacks(packs: number, ing: Ingredient): string {
  const total = packs * ing.commercialPackSize;
  switch (ing.commercialPackType) {
    case 'sack_50kg': return `${packs} x 50kg Bora (${total} kg)`;
    case 'sack_25kg': return `${packs} x 25kg Katta (${total} kg)`;
    case 'tin_15l':   return `${packs} x 15L Tin (${total} L)`;
    default:          return ing.commercialPackSize > 1 ? `${packs} x ${ing.commercialPackSize} ${ing.standardUnit}` : `${total} ${ing.standardUnit}`;
  }
}
```

```typescript
// src/server/actions/ingredient-actions.ts
'use server';

import { db } from '@/lib/db';
import { requireStaff } from '@/lib/auth';
import { sendWhatsAppText } from '@/lib/whatsapp';
import { calculateEventIngredients } from '@/services/ingredient-calculator';
import { buildGroceryMessage } from '@/services/whatsapp-message-builder';
import { toCateringEvent, toDish, toIngredient } from '@/server/mappers/catering-mapper';

export interface DispatchResult {
  success: boolean;
  aggregatedItemCount: number;
  whatsappMessageId?: string;
  error?: string;
}

export async function calculateAndDispatchIngredients(eventId: string): Promise<DispatchResult> {
  const staff = await requireStaff(['business_owner', 'head_chef']);

  const row = await db.event.findFirst({
    where: { id: eventId, organizationId: staff.organizationId },     // tenant scope: Prisma bypasses RLS
    include: {
      customer: true,
      sessions: { include: { menuItems: { include: { dish: { include: { dishIngredients: { include: { ingredient: true } } } } } } } },
    },
  });
  if (!row) return { success: false, aggregatedItemCount: 0, error: 'Event not found' };

  const dishRows = row.sessions.flatMap((s) => s.menuItems.map((m) => m.dish));
  const event = toCateringEvent(row);
  const items = calculateEventIngredients(
    event,
    dishRows.map(toDish),
    dishRows.flatMap((d) => d.dishIngredients.map((di) => toIngredient(di.ingredient))),
  );
  if (items.length === 0) return { success: false, aggregatedItemCount: 0, error: 'No dishes selected' };

  try {
    const whatsappMessageId = await sendWhatsAppText(row.customer.phoneNumber, buildGroceryMessage(event, items));
    return { success: true, aggregatedItemCount: items.length, whatsappMessageId };
  } catch (err) {
    return { success: false, aggregatedItemCount: items.length, error: err instanceof Error ? err.message : 'Send failed' };
  }
}
```

`buildGroceryMessage` groups items by category with readable headers (e.g. `dairy_cold_storage` → "🥛 DAIRY & COLD STORAGE") using a lookup table, not string replacement.

---

## 15. Meta WhatsApp Webhook & Inbound Handler

```typescript
// src/app/api/webhooks/whatsapp/route.ts
import { createHmac, timingSafeEqual } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { env } from '@/lib/env';

const STATUS_MAP = { sent: 'sent', delivered: 'delivered', read: 'read', failed: 'failed' } as const;
type MetaStatus = keyof typeof STATUS_MAP;

// GET: verification challenge from Meta
export async function GET(req: NextRequest) {
  const p = req.nextUrl.searchParams;
  if (p.get('hub.mode') === 'subscribe' && p.get('hub.verify_token') === env.WHATSAPP_VERIFY_TOKEN) {
    return new NextResponse(p.get('hub.challenge'), { status: 200 });
  }
  return new NextResponse('Forbidden', { status: 403 });
}

// POST: delivery receipts and customer replies
export async function POST(req: NextRequest) {
  const body = await req.text();
  const signature = req.headers.get('x-hub-signature-256') ?? '';
  const expected = 'sha256=' + createHmac('sha256', env.WHATSAPP_APP_SECRET).update(body).digest('hex');
  if (signature.length !== expected.length || !timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) {
    return new NextResponse('Invalid signature', { status: 401 });
  }

  const value = JSON.parse(body).entry?.[0]?.changes?.[0]?.value;

  for (const s of value?.statuses ?? []) {
    const status = STATUS_MAP[s.status as MetaStatus];
    if (status) {
      await db.scheduledReminder.updateMany({ where: { whatsappMessageId: s.id }, data: { status } });
    }
  }

  for (const msg of value?.messages ?? []) {
    const text = msg.text?.body?.trim().toLowerCase();
    if (text === 'confirm' || text === 'ok' || text === 'received') {
      // Phase 2: record the acknowledgement against the customer's latest event
    }
  }

  // Always 200 quickly so Meta does not retry
  return NextResponse.json({ status: 'ok' });
}
```

---

## 16. Double-Booking Prevention

Two coordinators can try to finalize the same chef on overlapping dates at the same moment. A `SELECT … FOR UPDATE` check cannot stop this: when no conflicting row exists yet there is nothing to lock, so both transactions pass and both insert.

CHEF-OS relies on the **exclusion constraint** on `events` (§4.2):

```sql
constraint no_finalized_overlap exclude using gist (
  assigned_chef_id with =,
  daterange(start_date, end_date, '[]') with &&
) where (booking_phase = 'finalized')
```

| Situation | Result |
|---|---|
| New `finalized` event overlaps an existing `finalized` event for the same chef | Database rejects it (`23P01 exclusion_violation`); the UI shows "Date is already booked for …" |
| New `in_talks` hold overlaps a `finalized` event | Blocked by the Server Action pre-check (§14.1) |
| New `in_talks` hold overlaps another `in_talks` hold | Allowed, with a warning naming the existing inquiry and its `hold_expires_at` |
| Promoting an `in_talks` event to `finalized` over a finalized date | Database rejects it |

The same rule applies to every entry point: chef intake, calendar, public booking inquiry and imports.
