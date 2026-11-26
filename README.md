# CHEF-OS

> **Automated Catering, Schedule & Ingredient Logistics Platform**  
> Version 2.0.0 — Artisanal Chef Experience .

## What is CHEF-OS?

CHEF-OS is an intelligent web platform for independent chefs and catering businesses. It manages chef availability calendars, captures multi-day customer event bookings, builds cross-date menus, and uses AI to calculate precise ingredient requirements — then sends everything directly to the customer via WhatsApp.

## Canonical Project Documentation

CHEF-OS maintains three primary canonical documentation files governing the product and engineering implementation:

1. **Master PRD:** [`docs/prd/PRD.md`](docs/prd/PRD.md)  
   *Overall product requirements, project folder structure, high-level system architecture, complete technology stack, infrastructure, deployment, CI/CD, and hosting.*
2. **Frontend Architecture:** [`docs/architecture/Frontend_Architecture.md`](docs/architecture/Frontend_Architecture.md)  
   *Artisanal UI design system, Roll Call & 21st.dev inspiration, Next.js 15 App Router architecture, UI components, pages & routing matrix, Zustand state management, Server Action integration, and kitchen ergonomics.*
3. **Backend Architecture:** [`docs/architecture/Backend_Architecture.md`](docs/architecture/Backend_Architecture.md)  
   *Detailed backend architecture, Supabase PostgreSQL DDL, Prisma schema models, Server Action contracts, Meta WhatsApp Cloud API webhooks, AI4Bharat Indic voice pipeline, and pg_cron background queues.*

- **UI Benchmark Reference:** [`docs/design-research/inspiration_site.html`](docs/design-research/inspiration_site.html)  
  *Captured offline single-file reference of the benchmark Roll Call Shawarma Bar experience.*

## Feature Priority

| Phase | Features |
|---|---|
| **Phase 1 (MVP — Build First)** | Chef Calendar · Customer Intake · Multi-Date Menu Builder · AI Ingredient Calculator + Customer WhatsApp Dispatch · 48-Hour Route Reminder |
| **Phase 2 (GA Expansion)** | Vendor Routing · Offline PWA · Low-Literacy UI Mode · Margin Simulator · Printable PDFs · 3D Buffet Visualizer |

## Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | Next.js 15 (App Router) · React 19 · TypeScript 5.7 |
| **Styling & Animation** | Tailwind CSS 3.4 · Framer Motion · GSAP |
| **3D (Phase 2)** | Three.js · React Three Fiber (R3F) |
| **Backend & Database** | Supabase (PostgreSQL 16 + RLS + Realtime + pg_cron) · Prisma (introspected) |
| **AI & Voice** | AI4Bharat IndicConformer (speech) · Vercel AI SDK + Gemini (extraction) |
| **Notifications** | WhatsApp Business Cloud API (Meta Graph) |
| **Offline** | Serwist / Workbox · IndexedDB (Dexie.js) |

## Git Version Control

| Tag | Description |
|---|---|
| `v1.0.0` | Initial PRD — comprehensive catering & ingredient logistics engine |
| `v1.1.0` | Priority features — Calendar, Intake, WhatsApp, 48h Reminders |
| `v2.0.0` | Master Unified Specification — Phase 1 MVP + Phase 2 GA |
| `v2.1.0` (docs) | One database model, complete RLS, exact 48-hour reminders, canonical folder layout and design system |

## Getting Started

```bash
cp .env.example .env    # fill in values (see Backend_Architecture.md §11)
npm install
npm run dev
```

```bash
# View history of any file
git log --oneline docs/prd/PRD.md

# Compare two versions
git diff v1.0.0 v2.0.0 docs/prd/PRD.md

# Restore a file to a previous version
git checkout v1.0.0 -- docs/prd/PRD.md

# See what changed between commits
git show v1.1.0:docs/prd/PRD.md
```
