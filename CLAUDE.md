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

## UI Design Rules & Patterns
Learned while redesigning the Chef Calendar page by page. Full detail for the calendar: `docs/architecture/Frontend_Architecture.md` §3.4. Apply the same rules to every other page.

### Craft standard: special, unique, thoughtfully made
**Every screen we create should feel like it was thoughtfully crafted by an experienced human designer, not assembled by AI.** Pay attention to every little detail, give each page its own identity, and make every interaction, visual element, image, colour and piece of content feel intentional. Nothing should feel generic, repetitive or unfinished. We aren't just building interfaces; we're creating distinctive experiences that feel special, polished, authentic and memorable. If something doesn't meet that standard, refine it until it does.

- **Intentional, never randomly styled.** Every size, colour, border, shadow, icon and word has a reason you can state. If you cannot explain why it is there, change or remove it.
- **Never generic, template-based or obviously AI-generated.** No stock card grids, default shadows, one-size-fits-all radii, placeholder icons or filler copy.
- **Consistent, not identical.** Pages share one system (tokens, type, buttons, status colours, rules below) so the product feels like one hand made it, yet each page gets its own identity and physical idea. Same family, different character.
- **Real-world experience and emotion are part of the design.** Think of the chef in a hot kitchen, the family planning a wedding, the pride of a finalized booking. The design should feel warm, local and respectful of that moment.
- A page is not done because it works; it is done when no detail looks accidental.
- **Start from the real world, not a component library.** The calendar is a *booking book*: canopy valance, paper cells, washi strip, rubber stamp, pen circle, handwritten margin note, order ticket. Every new page needs its own physical idea drawn from the kitchen, the wedding or the venue (a KOT slip, a guestbook ledger, a highway pass), and the same palette ties them together.
- **Sweat the small things.** Check and fix: alignment and gaps, text clipping and overlap at every width, empty space that could carry information, the contrast of every number, hover, active and focus states, tap size, line breaks in real names, loading and empty states, and the exact crop of every image (a cut-off pendant is a bug).
- **Use real content and real assets.** Real Indian names, venues, event types and photos. No lorem ipsum, no stock-icon sets where a proper logo or photograph exists. Draw or crop a missing symbol by hand rather than settle for a generic one.
- **One bold idea per page, everything else quiet.** Do not decorate; each border, colour, stamp or animation must carry meaning (status, grouping, "same booking continues").
- **Words are design.** Plain, specific, warm: "Free 18 to 20 Dec, 3 days between Verma wedding and Mehta jubilee", not "No events". Keep the same word for the same action everywhere, and write for someone reading in Hindi or Gujarati first.
- **Make it easy for tired hands.** Large targets, big readable text, nothing important hidden behind hover, everything reachable by thumb and by keyboard.
- **Review your own work like a critical art director.** Before showing anything ask: would a human designer ship this? Does it look like every other dashboard? What can be removed? What would the user circle in red? Then look at the real screenshot, not the code, and fix what you find. Accept the user's repeated notes as the quality bar and apply each one to every similar place, not only the spot they pointed at.

### Working method (how the user wants design work done)
- **One page at a time.** Show what changed, then wait for approval before starting the next page.
- **Plan like a designer, then build.** Use the installed skills (`frontend-design`, `design-taste-frontend`, `awesome-design-md`, `framer-motion`) and the Roll Call benchmark. Avoid the generic "AI" look: one-colour themes, identical bordered cards, borders as the only structure, text-only links as actions.
- **Verify before presenting:** `npx tsc --noEmit`, then the page in the browser at desktop and 375px phone width, console clean, no horizontal overflow, targets 48px or more.
- **Never change business logic, data or APIs when restyling.** Do not break other pages. No new dependencies without need.
- Reports to the user are short: what changed, what was and was not verified, then ask for approval.

### Colour
- Three tiers on ivory: **basil** `--brand` (structure, primary actions), **marigold** `--accent` (highlights, in talks), **kumkum** `--signal` (finalized, labels, emphasis). **No blue.**
- Status colours are fixed everywhere: finalized = kumkum red, in talks = marigold, vacant = basil green, done/cancelled = grey. Never rely on colour alone: finalized is solid, in talks is dashed or hatched, each has an icon or shape.
- Only tokens (`--*`) in components. Opacity on a `var()` does not work in Tailwind, so use `color-mix(in srgb, var(--x) N%, ...)`. Brand colours that must not change (WhatsApp green) have their own token.
- The calendar's frame must look different from the site's borders. Grid lines stay clearly visible (`--grid-line`).

### Layout and information
- **Details appear only on selection.** The ticket (wide: side panel that hugs the right edge; phone: bottom sheet) opens when a day is chosen and closes with the ✕, Esc, or tapping the day again.
- **Show information without clicking.** A booking must be readable on the board: event logo sticker on its first day only, large name on a solid label (size scales with the number of days), host and guests under it, a light strip below, a faint image behind the stretch (about 45% opacity, right-aligned). No dividers between days of one booking. No image inside the name label.
- Past days and other-month days get no fill, tint or hover.
- **Search spotlights, never hides** (on the board). Lists filter and highlight the matched text.
- Highlighting a booking (Show on calendar, Next up, search) is one soft tint plus **one outline around the whole stretch**, never a border on each day.
- Toolbar controls live in the title row, to the right. Remove empty gaps before shrinking content. Side columns are filled with useful content, never left empty.
- Lists: expandable rows in place (not a side panel), status stripe and border per status, collapsed groups list their items as chips in status colours, only the current group starts open.
- Questions and answers use different colours (labels kumkum, answers dark ink); detail text is 16 to 18px, never below 14px.
- Counts are high-contrast badges, never faint grey numbers.
- One thin soft page scrollbar. Inner scrollers (side panel, sheet) hide the bar and show a bottom fade instead.

### Actions and icons
- Every action is a **real button**: filled for the main two (Directions, Intake), tinted and bordered for the rest, **each in its own colour** (call green, WhatsApp green, planner marigold, route kumkum). Never plain text links. Icons are about 28px.
- Brand actions use the real marks (Google Maps pin, WhatsApp). Shortcut icons on rows are large and borderless.
- Event type is shown by a **logo chosen from the booking name** (`event-visuals.tsx`, first match wins): wedding, celebration, festival, sangeet, ceremony, baby shower, otherwise chef hat. An icon key (large square image cards) explains them.
- **Images:** put real artwork in `public/images/` using the file names listed in its README; `src/components/ui/asset-image.tsx` uses the file when present and the built-in drawing otherwise (each missing file is requested once). Images fill their holder edge to edge, no inner padding. Crop to square, remove flat backgrounds, check the real format (a file's extension can lie), and flag watermarked stock previews before launch.

### Forms and inputs
- Numbers that have a natural range use a **slider** (native range input, log scale when sizes vary a lot) plus an editable number and quick stops; never only a bare number box.
- Free-text places (venues, addresses) use a **live suggestion combobox**: debounce, drop late answers, highlight what was typed, keyboard support, a plain "no match" message, a one-tap "use my current location" that keeps the best GPS fix (never treats a rough, kilometre-level position as a street address: say it is approximate, show the area, and let the user choose), nearby venues with distances, a clear message for every failure, and an offline fallback. External lookups go through our own `/api/places` route (provider set by env, only the typed words or the shared coordinates are forwarded, reverse lookups never cached), never straight from the browser.
- Draw flags and brand marks as SVG. Fixed prefixes (country code) have one fixed width everywhere.
- Form pages scroll as normal pages. The summary/slip stays sticky beside the form and fits whole in one look (shrink or hide its image on short screens). Any extra scroll indicator is a design element of the page (the stitched thread on the register), never a default scrollbar.
- Focus on a large editable number changes its underline, never its background.
- Use the full width. Two balanced columns from 1280px, one natural-order column below, and the live preview or summary pinned with its action button always visible.

### Type, copy and motion
- Fraunces for display (year in kumkum italic), Hanken Grotesk for interface, JetBrains Mono for numbers. Sentence case, plain verbs ("Start intake", "Show on calendar"), one name per action everywhere.
- Motion only for things the user caused (ticket printing in, pen circle, month slide, folding groups). Everything respects Reduce Motion (`MotionProvider`).
- Keyboard: arrow keys across days and months with a single tab stop, Page Up and Down for month (Shift for year), Esc closes the ticket.

### Gotchas
- No nested `<button>`/`<a>`. No time- or random-based values during render (hydration): set "today" after mount, round SVG maths with `toFixed`.
- Row heights that differ by breakpoint use a CSS variable (`--day-row`), not a JS constant.
- Run one dev server per project folder: two servers sharing `.next` wedge the build. In the preview pane, emulating more than the pane width crops the screenshot, so measure with JS or use a smaller viewport.

## Source of Truth
- Data schema: `supabase/migrations/*.sql` (Prisma schema is introspected with `prisma db pull`).
- Folder layout: `docs/prd/PRD.md` §16. Design system: `docs/architecture/Frontend_Architecture.md`.
- Environment variable names: `docs/architecture/Backend_Architecture.md` §11 and `.env.example`.

## Branch Strategy
- `main` / `master` — production-ready, tagged releases only.
- `feat/<feature-name>` — new feature development.
- `fix/<issue>` — bug fixes.
- `docs/<topic>` — documentation-only changes.
