# Coding Conventions & Architecture Decisions

## Project Philosophy
- Mobile-first, offline-ready Progressive Web App (PWA).
- Artisanal warm UI aesthetic — designed for real kitchen environments.
- Low-literacy and vernacular-first access (Hindi, Gujarati, Tamil, Telugu, Marathi).
- Minimum touch target: **48px × 48px** (primary actions: 64px × 64px).

## Code Standards
- TypeScript strict mode — no `any` types in calculation engine.
- Server Actions for all mutative database operations.
- RLS (Row Level Security) policies on every Supabase table.
- All environment secrets via `.env` — never hardcoded.

## Naming Conventions
- Components: `PascalCase` (e.g., `CalendarGrid.tsx`, `PaperTicket.tsx`).
- Server Actions: `camelCase` verb-noun (e.g., `calculateEventIngredients`).
- Database tables: `snake_case` (e.g., `event_meal_sessions`).
- CSS tokens: `--kebab-case` (e.g., `--color-vacant`, `--paper-dark`).

## Branch Strategy
- `main` / `master` — production-ready, tagged releases only.
- `feat/<feature-name>` — new feature development.
- `fix/<issue>` — bug fixes.
- `docs/<topic>` — documentation-only changes.
