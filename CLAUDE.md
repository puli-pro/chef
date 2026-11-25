# Coding Conventions & Architecture Decisions

## Project Philosophy
- Mobile-first, offline-ready Progressive Web App (PWA).
- Refined, kitchen-ready UI ("basil, marigold and kumkum on ivory": three-tier colour hierarchy) — designed for real kitchen environments.
- Low-literacy and vernacular-first access (Hindi, Gujarati, Tamil, Telugu, Marathi).
- Minimum touch target: **48px × 48px** (primary actions: 64px × 64px).

## Code Standards
- TypeScript strict mode — no `any` types in calculation engine.
- Server Actions for all mutative database operations.
- RLS (Row Level Security) policies on every Supabase table; every tenant table has `organization_id`.
- Prisma bypasses RLS: every Prisma query must filter by the `organizationId` from `requireStaff()`.
- All environment secrets via `.env` — never hardcoded.

## Naming Conventions
- Files & folders: `kebab-case` (e.g., `calendar-grid.tsx`, `paper-ticket.tsx`) — Next.js / shadcn convention.
- React components: exported in `PascalCase` (e.g., `export function CalendarGrid` in `calendar-grid.tsx`).
- Hooks: `use-*.ts` exporting `useCamelCase`; Zustand stores: `*-store.ts`.
- Server Actions: `camelCase` verb-noun in `src/server/actions/*-actions.ts` (e.g., `checkAndHoldCalendarDates`, `calculateAndDispatchIngredients`).
- Pure services: `src/services/*.ts`, no I/O (e.g., `calculateEventIngredients`).
- Database tables & enum values: `snake_case` (e.g., `event_meal_sessions`, `in_talks`); the same enum strings are used in TypeScript.
- CSS tokens: `--kebab-case`, semantic first (e.g., `--status-vacant`, `--bg-surface`, `--brand`). Never hard-code hex colours in components; legacy names (`--ink`, `--paper`) are aliases only.

## Source of Truth
- Data schema: `supabase/migrations/*.sql` (Prisma schema is introspected with `prisma db pull`).
- Folder layout: `docs/prd/PRD.md` §16. Design system: `docs/architecture/Frontend_Architecture.md`.
- Environment variable names: `docs/architecture/Backend_Architecture.md` §11 and `.env.example`.

## Branch Strategy
- `main` / `master` — production-ready, tagged releases only.
- `feat/<feature-name>` — new feature development.
- `fix/<issue>` — bug fixes.
- `docs/<topic>` — documentation-only changes.
