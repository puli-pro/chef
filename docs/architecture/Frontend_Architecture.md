# Design System & UI Architecture: Artisanal Chef Experience

> **This is the canonical design system for CHEF-OS.** PRD §7 is a summary of this document. The folder layout lives in [PRD §16](../prd/PRD.md#16-project-folder--repository-structure).

## 1. Design References & Inspiration Catalog

> **Reference Repository & Notes**  
> * **Personal Design Collection (Google Doc):** [Websites Inspiration Collection](https://docs.google.com/document/d/1Y155FRNXNQYm4m2hWcJoj9-irCqnK9RU-hzT8orccG0/edit?tab=t.ke1v0kqht6an)  
> * **Primary UI / Interaction Benchmark:** [Roll Call — Shawarma Bar](https://genuine-maamoul-a94c46.netlify.app/)  
> * **Component Primitives Library:** [21st.dev](https://21st.dev) *(API Key configured in `.env` for direct CLI/component installation)*  
> * **Fonts (v3):** [Google Fonts](https://fonts.google.com/) via `next/font`: Fraunces (display), Hanken Grotesk (interface), JetBrains Mono (quantities)

---

## 2. Aesthetic DNA Deconstruction (Benchmark Analysis)

| Design Dimension | Benchmark Implementation ([Roll Call](https://genuine-maamoul-a94c46.netlify.app/)) | CHEF-OS Product Translation |
|---|---|---|
| **Color Atmosphere** | Warm cream parchment with subtle vertical awning stripes (`#f6efe0` to `#efe2c6`), forest slate ink (`#1d2a1f`), saffron amber (`#f2b134`), and paprika red (`#d83a2b`). | **Warm Culinary Parchment & Brass Palette:** Replaces clinical enterprise dashboard grays with an organic, tactile kitchen theme with high-contrast status accents. |
| **Typography Pairing** | **Clash Display** (bold geometric display) + **Instrument Serif** (italicized handwritten notes) + **Cabinet Grotesk** (body text). | **Artisanal Typography Triad:** Headers in *Clash Display*, personal chef tips and vernacular subtitles in *Instrument Serif Italic*, quantities in tabular *JetBrains Mono*. |
| **Physical 3D Buttons (`.kbtn`)** | Chunky 3D mechanical press buttons with a physical base shadow (`box-shadow: 0 7px 0 var(--ks)`). Depresses 7px downward on click. | Every primary call to action (**"Book Dates"**, **"Dispatch WhatsApp"**, **"Calculate Ingredients"**) gets real mechanical press feedback. |
| **Playful Tactile Stage** | Central cutting board where you spread sauce, carve meat, pile toppings, and watch it roll into wrap paper with real-time meter feedback. | **Interactive "Chef's Thali & Buffet Board":** Selecting dishes places them onto a visual culinary stage (brass handis, thali bowls) with live ingredient weight counters. |
| **Live Ticket / Receipt Slip** | "Chef's Note" ticket updating live with dish details, cooking status, and price breakdown. | **Authentic Kitchen Order Ticket (KOT):** Pinned perforated paper slip that updates live with ingredient weights, cost-per-plate, and 1-click WhatsApp dispatch. |
| **Atmospheric Accents** | Awning scallop headers along the top edge (`body::after` radial gradient repeat). | Subtle canopy/awning scallops along the top navigation bar and paper tear textures along the footer. |

---

## 3. Core Design Tokens & CSS Architecture

> **Design system v3, "basil, marigold and kumkum on ivory".** Colours come from the work itself: kitchen herbs, wedding garlands and vermilion. It replaces the earlier cream-and-copper parchment palette and its Clash Display / Cabinet Grotesk fonts. Section 2 above is kept as inspiration history. The source of truth for every value below is `src/app/globals.css`; `tailwind.config.ts` exposes the same tokens as utility classes.

**Rules of use**

1. Components read **semantic** tokens (`--bg-*`, `--text-*`, `--line-*`, `--brand-*`, `--accent-*`, `--signal-*`, `--status-*`). They never hard-code a hex value.
2. The legacy names (`--ink`, `--paper`, `--color-vacant`, and so on) are aliases of the new tokens so screens not yet migrated keep working. Do not use them in new code.
3. Status is always **colour plus shape**: leaf-green circle (vacant), marigold diamond (in talks), kumkum seal (finalized), grey square (completed or cancelled).

### 3.1 Colour hierarchy

Three tiers, so no single colour carries the whole interface:

| Tier | Colour | Tokens | Used for |
|---|---|---|---|
| **1. Primary** | Basil green | `--brand` `#1e4d3b`, `--brand-strong` `#153a2b`, `--brand-soft` `#dbe9d9`, `--brand-mid` `#b4d2b7` | Actions, selection, structure, focus ring |
| **2. Accent** | Marigold | `--accent` `#e3a008`, `--accent-strong` `#c98a06`, `--accent-soft` `#fbefc8`, `--accent-ink` `#6e4700` | Today, brand mark, highlights, tentative (in talks) |
| **3. Signal** | Kumkum red | `--signal` `#b3261e`, `--signal-soft` `#f9e1dc`, `--signal-ink` `#7c1913` | Finalized bookings, alerts, destructive actions |

| Role | Token | Value | Use |
|---|---|---|---|
| Surface | `--bg-canvas` | `#f4eedf` | Page background (warm ivory) |
| | `--bg-surface` / `--bg-raised` | `#fffcf4` / `#ffffff` | Cards and panels / popovers, inputs, calendar days |
| | `--bg-sunken` | `#ebe2cc` | Wells, weekend columns, segmented-control tracks |
| Line | `--line-subtle` / `--line-default` / `--line-strong` | `#e8dfc8` / `#d8cba9` / `#b3a27a` | Dividers / card and input borders / hover borders |
| Calendar frame | `--frame` / `--on-frame` / `--grid-line` | `#173626` / `#f3ecd9` / `#c4b58c` | The month board's own 2px frame, weekday band and cell lines. Deliberately different from card borders |
| Text | `--text-strong` / `--text-default` | `#1b2a22` / `#2b3a31` | Headings / body |
| | `--text-muted` / `--text-faint` | `#586453` / `#8d9684` | Secondary (6:1 on surface) / decorative only |
| Dark surface | `--ink` / `--ink-soft` | `#17291f` / `#23392d` | Header and dark panels |
| Status: vacant | `--status-vacant` / `-soft` / `-ink` | `#2f8a4e` / `#e3f1dc` / `#1b5a32` | Solid, soft fill, text |
| Status: in talks | `--status-talks` / `-soft` / `-ink` | `#c98a06` / `#fbefc8` / `#6e4700` | Same family as the accent |
| Status: finalized | `--status-booked` / `-soft` / `-ink` | `#b3261e` / `#f9e1dc` / `#7c1913` | Same family as the signal |
| Status: done | `--status-done` / `-soft` | `#7a7566` / `#ece7da` | Completed and cancelled |

### 3.2 Type, radius, elevation, spacing, motion

| Group | Tokens |
|---|---|
| **Typography** | `--font-display`: **Fraunces** (soft high-contrast serif, optical sizing) for headings, month titles, names. `--font-sans`: **Hanken Grotesk** for all interface text, with `tabular-nums` for dates and counts. `--font-mono`: JetBrains Mono for quantities. Loaded with `next/font/google` in `src/app/layout.tsx`; no external CSS imports. |
| **Radius** | `--radius-xs` 4, `--radius-sm` 8 (inputs, buttons), `--radius-md` 12 (cards), `--radius-lg` 16 (panels), `--radius-xl` 24 (hero containers) |
| **Elevation** | `--shadow-1` (resting), `--shadow-2` (cards), `--shadow-3` (popovers, floating bars). Warm-tinted, two layers each |
| **Spacing** | `--space-1` 4px, then 8, 12, 16, 24, 32, 48 |
| **Motion** | `--ease-out`, `--dur-fast` 120ms, `--dur-base` 200ms. Components animate with Framer Motion; `MotionConfig reducedMotion="user"` is set app-wide and a global CSS rule also disables CSS animations under Reduce Motion |

### 3.3 Buttons (`.kbtn`)

One refined button system. Variants only set `--btn-bg`, `--btn-bg-hover`, `--btn-text` and `--btn-border`. Hover colours are derived from the variant colour with `color-mix`, never hard-coded.

```css
.kbtn { min-height: 48px; border-radius: var(--radius-sm); background: var(--btn-bg); color: var(--btn-text); }
.kbtn:hover:not(:disabled)  { background: var(--btn-bg-hover); transform: translateY(-1px); }
.kbtn:active:not(:disabled) { transform: none; box-shadow: inset 0 2px 4px rgb(0 0 0 / .22); }
/* Variants: default (basil), .kbtn-vacant (leaf), .kbtn-booked (kumkum), .kbtn-saffron (marigold), .kbtn-cream (secondary), .kbtn-copper */
```

**Touch targets:** every tappable element is at least 48 x 48 px.

### 3.4 Calendar: "the booking book"

The calendar is the product's centrepiece, so it is built from physical objects, in the language of the Roll Call benchmark (striped canopy, paper tickets, handwritten notes, stamps), not from a bordered grid.

| Object | What it is | Where |
|---|---|---|
| **Canopy valance** | A striped basil band with a scalloped edge and italic weekday names (weekends in marigold). It replaces a frame or border. | Top of the month board |
| **Paper cells** | Plain white cells with serif numerals. Only a booking, a selection or the Vacant filter ever colours a cell. Other-month and past days have no fill, no tint and no hover, only a faint number | Month board |
| **Event sticker** | One small (40px) round logo on a booking's first day only; the name label itself carries no image (the stretch carries the rest). The ticket shows the event's full image uncropped at the top | Month board, ticket |
| **Scrollbars** | The page uses one thin, soft scrollbar. The side panel and sheet scroll with no visible bar and a bottom fade that hints at more | Whole page |
| **Booking stretch** | Days of one booking have no divider lines between them and carry the event's logo as a light (45%) image behind the whole stretch, right-aligned so the name stays clear. Highlighting a booking rings the whole stretch once, never each day. The strip sits below the name. Logos fill their round or square holders edge to edge | Month board |
| **Strip and name** | A booking across days is a slim washi strip (torn ends where it starts and finishes) that only says "same booking, continuing". The name is large text beneath it, scaled to the span (17px for one day, 20px for two, 24px for three or more), with host on the left and guest count on the right of the span, so every day of the booking is used. Finalized is kumkum, in talks is marigold | Month board |
| **Sticker** | A round event-type sticker on every booked day (gem wedding, cake celebration, music note sangeet, flower ceremony, party popper reception, chef hat catering). Images follow the booking name: mangalsutra for weddings, anniversary set for celebrations and parties, temple for festivals and pujas, gramophone for sangeet, kalash on rangoli for ceremonies (haldi, mehndi, griha pravesh), a baby shower photo for baby showers, chef hat otherwise (first match wins; `event-visuals.tsx`). The thali and temple are drawn in `brand-icons.tsx`, the rest are Lucide. Custom artwork goes in `public/images/` (see its README): a file with the expected name replaces the drawing automatically, via `src/components/ui/asset-image.tsx`. An **icon key** explains them (always beside the Schedule on wide screens, a button elsewhere) | Month board |
| **Pen circle** | The selected day is circled in pen; the ring draws itself | Month board |
| **Today** | A marigold disc with a handwritten "today" note | Month board |
| **Margin note** | A handwritten kumkum hint ("tap a day to open it") shown only while nothing is selected | Above the board |
| **Order ticket** | The selected day's details: a rubber status stamp with "Booking #001" to its right, dashed dividers, a torn bottom edge. It prints in from the top | Side panel or phone sheet |
| **Order rail** | The Schedule: selectable ticket rows grouped by month. Only the month of the next booking starts open, the rest fold to a count and the first names | Schedule view |
| **Search spotlight** | Typing in the search box highlights matching bookings' dates (marigold), dims the rest, lists matches as chips and Enter jumps to the first upcoming match. Nothing is hidden on the board. The Schedule filters and highlights the matched text | Month board |

**Rules**

- **The ticket appears only when a day is selected.** It closes with the ✕, with Esc, or by tapping the open day again. Nothing is reserved for it otherwise, so the board uses the full width.
- **Ticket content:**
  - *Vacant day or range:* free-window context and a major **Start intake** button that hands the dates to the intake form.
  - *Booked day:* the booking with two major buttons, **Directions** (Google Maps to the venue) and **Intake** (expands host, phone, alternate phone, languages, service), plus Call host, WhatsApp, Menu planner and Route pass. Every action is a real bordered or filled button (never a text link), and Directions and WhatsApp carry the Google Maps pin and WhatsApp logo (`brand-icons.tsx`).
- **Wide screens (1280px and up):** the ticket slides in beside the board. **Phones and tablets:** it is a bottom sheet that starts compact.
- **Selecting dates:** tap one day, then the last day. Tapping an earlier day moves the start there. Arrow keys move between days and across months, and only one day is a tab stop.
- **Title line:** the month in large serif with the year in kumkum italic, then one sentence that talks ("26 days open, 2 bookings in December. Next up: Verma & Sharma Royal Wedding, in 19 days") with a link that jumps to that booking.
- **Month and year picker:** the month title opens a 3 x 4 month grid with a year field and booking counts per month. Page Up and Page Down change month, with Shift they change year.
- **Schedule rows** are separable by status at a glance (finalized: solid kumkum stripe, tinted border, red date tile; in talks: hatched marigold stripe, dashed border; done: grey). Each row shows guests, venue and host in the middle, a status pill with a countdown, and quick Directions, Call and WhatsApp buttons. Intake and venue answers use 18px text, questions in kumkum and answers in dark ink. **Show on calendar** jumps to the booking's month, scrolls its first day into view, opens its ticket and rings every day of it in marigold for a few seconds. Tapping a row (or its arrow) expands it in place with intake details, venue and actions including **Show on calendar**. On wide screens the Schedule's side column is always filled: Coming up, Status colours and the icon key. A folded month lists its bookings as chips in their status colours.
- **Motion** is used for things the user caused: the ticket printing in, the pen circle drawing, the month sliding, months folding, the ticket printing in. All of it follows Reduce Motion.

---

## 4. UI Architecture for Tier-1 Top Priority Features

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                          CHEF-OS FRONTEND ARCHITECTURE                          │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│   [ 1. Calendar Pegboard ] ──► [ 2. Guestbook Intake ] ──► [ 3. Culinary Board ]│
│     • Vacant (Green chip)        • Parchment Ledger          • Food Plater      │
│     • In Talks (Amber chip)      • Voice-Fill Mic            • Multi-Date Tabs  │
│     • Finalized (Red wax seal)   • Landmark Autocomplete     • Drag & Drop      │
│                                                                    │            │
│                                                                    ▼            │
│   [ 5. Macro Travel Pass ] ◄── [ Auto-Generated Engine ] ◄── [ 4. Live KOT ]    │
│     • Highway Corridor Card      • 48-Hour Cron Task         • Perforated Slip  │
│     • Bypass town highlight      • WhatsApp Cloud API        • Tabular Numbers  │
│     • 1-Tap Maps Deep-link       • Multi-day Deduplication   • WhatsApp Button  │
│                                                                                 │
└─────────────────────────────────────────────────────────────────────────────────┘
```

### 4.1 Feature 1: The Tactile Chef Calendar Pegboard
* **Visual Style:** Modeled as a wall-mounted artisanal brass-and-wood reservation board.
* **Date Cells:** Circular date chips:
  * **Vacant:** Soft green pulse with an "Available" hover label.
  * **In Talks:** Warm amber chip with an hourglass indicator showing hold expiration.
  * **Finalized:** Deep red wax seal with customer initials and locked padlock icon.
* **Multi-Date Selection:** Clicking and dragging across dates draws an organic animated fluid line connecting the dates.

### 4.0 The home page: "the wedding table"

The home page (`/` on the Book Wedding Catering tab, and `/book`) is built from `src/components/booking/*`, composed in `src/components/client/wedding-booking-experience.tsx`. References: Roll Call (striped doorway, paper ticket, handwritten notes), 21st.dev **dish-orbit-carousel** (one round plate swings in on an orbit over a colour that changes with it, title in two weights), **sushi-conveyor-menu** (plates on a belt: hover stops it, drag spins it, tap opens the dish) and **shadcn-studio-hero-section-41** (hero plate with a synced row of plate thumbnails).

| Part | What it is |
|---|---|
| **Hero** (`hero-stage.tsx`) | An ivory-striped doorway under a marigold and mango-leaf **toran** (`toran.tsx`). Left: headline, one sentence, two actions. Right: the dish photograph in a ceramic ring swings in on an orbit over a colour blob that changes per dish; the name is wiped in in two weights; a paper "chef card" gives the story, the rate per guest and **Add to my feast**. A row of plates underneath chooses the dish. It plays by itself until a visitor touches it, and pauses on hover. Below `xl` the composition is stacked, and on phones the plate comes straight after the headline |
| **Belt** (`feast-belt.tsx`) | Every dish goes round a stadium-shaped belt drawn once at 810px and scaled to fit. Hover stops it, drag turns it (a flick keeps spinning), arrows step one plate, pause stops it; ring colour = kind of dish. A plate opens a dish dialog with **Add to my feast** |
| **Photos** (`food-photos.ts`, `food-plate.tsx`) | One manifest lists every dish, its photo (`public/images/food/<id>.jpg`), crop (`zoom`, `pos`), tint and ring. `FoodPlate` crops round, adds a white ceramic rim, a shared colour grade and a soft highlight so photos from different cameras sit together. **To replace a photo, save yours under the same name**; nothing else changes. Stand-in photos and their credits: `public/images/food/CREDITS.md` |
| **My feast** (`wedding-booking-experience.tsx`) | A floating pill appears once a dish is chosen and opens the two-step enquiry |
| **Enquiry** (`enquiry-dialog.tsx`) | Step 1: occasion, day (the intake `DateField`, booked days marked, live availability line), guests (`GuestSlider` compact), serving style, kitchen. Step 2: name, WhatsApp, venue. Registers the enquiry as "in talks" on the chef's calendar, then offers the same plan on WhatsApp. One price model (`use-feast-order.ts`): dishes with a rate set the rate per guest (minimum Rs 350), serving style scales it (1.0, 1.15, 1.25), guests multiply it |
| **Kitchen diary** (`kitchen-diary.tsx`) | The chef's real calendar as a spiral-bound page; never shows another family's name |
| **Promises, menu card, host notes, closing** (`story-sections.tsx`) | A perforated kitchen pass, a printed menu card with round photos and Hindi names, taped review slips (labelled samples), an invitation back to the top |

Rules: no unverifiable claims (no customer counts or savings figures); the business WhatsApp number lives in `src/lib/site-config.ts` and is a placeholder; coordinates in SVG are rounded with `toFixed` (hydration).

### 4.2 Feature 2: Customer Intake "Banquet Guestbook Ledger"
The intake is a **cloth-bound banquet register**: the same ivory, basil, marigold and kumkum system as the calendar, with its own physical idea.

| Object | What it is |
|---|---|
| **Register page** | One ruled page with a basil cloth binding and white stitching down the left edge. Five entries separated by dashed rules: The family, The occasion, Dates and guests, The venue, Languages and status. Each has a serif title and one plain sentence. |
| **Occasion tiles** | Seven image tiles (wedding, celebration, festival, sangeet, ceremony, baby shower, other) using the calendar's logos. The choice sets the booking's name (family surname plus the occasion) and the logo it wears on the calendar. |
| **Booking slip** | The calendar's order ticket, live: the occasion's full image (smaller on short screens, never hidden), rubber status stamp, "Booking #00N", name, dates, guests, venue, host, languages. It is sticky on wide screens and last on phones. |
| **Pinned footer** | The availability message and the **Save booking** button stay visible under the slip. Messages: open (green), another inquiry in talks on those dates (marigold, allowed), finalized conflict (red, Save disabled), invalid dates. |
| **Language tiles** | Large native-script names (हिन्दी, ગુજરાતી, తెలుగు, தமிழ், मराठी, English); the first one chosen carries a WhatsApp badge because it sets the grocery-list language. |
| **Status stamps** | In talks (dashed marigold stamp) and Finalized (double kumkum stamp) as two large choices, matching the calendar's stamps. |

**Layout:** the page uses the full width (it extends into the page gutters like the calendar). From 1280px the register is two balanced columns (Family and Venue on the left, Dates and Languages on the right) under a full-width row of seven occasion tiles, with Status across the bottom. Below that it is one column in natural order, and the slip comes last.

**Scrolling:** the whole page scrolls normally. The booking slip is sticky beside the register on laptops and is sized to be seen whole (its image shrinks with screen height and gives way below 740px tall). The dotted stitching on the cloth binding is the place marker (`stitched-register.tsx`): the thread turns marigold down to the line you are reading, a bead sits on it, and the thread can be clicked or dragged to jump. The slip's caption ("Booking slip, filled as you write") sits above the slip, outside it.

**Special controls**
- **Guests slider** (`guest-slider.tsx`): a native range input, so touch, mouse and keyboard all work. The scale is logarithmic from 10 to 5,000 (fine control for small events, coarse for big ones) with steps of 5, 25, 50, 100 or 250 by size. The big number is editable (up to 50,000), there are stop buttons (100 to 5k) and step buttons. Arrow keys move by a sensible step.
- **Venue address** (`venue-combobox.tsx`): live place search for anywhere in India, not a fixed list.
  - *Search as you type:* after three letters and a 280ms pause the field asks `/api/places`, which asks the places provider (Photon, from OpenStreetMap, set by `PLACES_BASE_URL`). Late answers are dropped, matched words are highlighted, results with more of your words come first, and with an accurate position the nearest come first with a distance badge ("3.9 km"). Whatever is typed is always accepted as written.
  - *Accurate current location:* the "Use my current location" button (also the first row of the list) listens for position fixes for up to 9 seconds, keeps the best one and stops once it is within 100 m, so a phone's GPS settles on a real spot. It then looks up the street address, fills the field and says "within about 20 m".
  - *Rough locations are never passed off as exact:* a laptop without GPS reports kilometres (for example 50 km). Beyond 2 km the field is left alone; instead it says "We could only find your area, Hyderabad (about 50 km)", leans the search toward that area, and offers "Use Hyderabad as the address". The area snaps to the nearest known city within 40 km so it reads as a place a person recognises.
  - *Venues near you:* with an accurate position and an empty field, the list shows "Venues near you": banquet halls, wedding halls, lawns and hotels within 30 km, nearest first, with distances. The route builds this from category searches qualified by the city, because the public Overpass servers were over capacity.
  - *Offline:* when live search cannot be reached, a small local list (`src/services/venue-suggestions.ts`) keeps the field useful and the dropdown says so.
  - *Privacy:* the browser never talks to the provider; the route forwards only the typed words, or the coordinates the chef chose to share, with a generic client name. Reverse lookups are never cached. Outside-India coordinates are refused. Map data is credited to OpenStreetMap contributors in the dropdown.

**Rules**
- Every field has a visible label above it, 56px height and a basil focus ring. Phones are ten digits with a fixed +91. Errors appear in the slip footer in plain words and clear as soon as the chef edits anything.
- Headcount has a stepper (step 50) and quick presets (100, 250, 500, 1,000).
- The double-booking guard is unchanged: checked live while typing and again in the store on save.
- **Voice fill** is a real button. It fills a sample inquiry in this version; real speech-to-text is described in Backend §6. The chef is told to read every line before saving.

### 4.3 Feature 3: Interactive Multi-Date Culinary Board
* **Visual Style:** Central wooden preparation board flanked by brass serving vessels.
* **Interaction:** Selecting dishes for Breakfast, Lunch, or Dinner visually drops photographic dish tokens onto the board with realistic bounce physics and acoustic thud audio.

### 4.4 Feature 4: Live Kitchen Order Ticket (KOT)
* **Visual Style:** Perforated, thermal-receipt style card pinned to the right edge with subtle paper grain texture.
* **Dynamic Counters:** As dishes are picked, ingredient weights (Onions, Ghee, Paneer, Rice) update instantaneously in monospaced tabular font (`JetBrains Mono`).
* **Direct Action:** Oversized 3D green `.kbtn` **"Send to Customer WhatsApp 💬"** at the bottom.

### 4.5 Feature 5: 48-Hour Macro Highway Travel Pass
* **Visual Style:** Highway transit pass with high-contrast corridor guidance.
* **Corridor Badge:** Prominently highlights the key highway and bypass town (e.g., *NH48 via Kotputli Bypass*) and flags bad rural shortcuts with a red caution ribbon.
* **Navigation CTA:** 1-tap button opening Google Maps directly to venue coordinates.

---

## 5. 21st.dev Component Strategy

Using the API key in `.env` (`21st_sk_...`), we incorporate verified production components:
1. **Interactive Magnetic Buttons:** Adds cursor magnet pull for desktop users.
2. **Spring Physics Modal Sheets:** For mobile drawer transitions when inspecting recipe details.
3. **Audio Feedback System:** Subtle acoustic clicks for button interactions and a kitchen bell chime upon WhatsApp delivery.
4. **SVG Noise Filter Shaders:** Lightweight `<filter id="paper-noise">` applied to ticket surfaces for authentic paper texture.

---

## 6. Implementation File Structure

The canonical repository layout, naming rules and the mapping from today's files are in **[PRD §16](../prd/PRD.md#16-project-folder--repository-structure)**. Frontend summary:

| Path | Contents |
|---|---|
| `src/app/(marketing)/` | Public booking landing at `/` (no login) |
| `src/app/(console)/` | Signed-in chef console: `dashboard`, `calendar`, `intake`, `planner/[eventId]`, `travel/[eventId]` |
| `src/components/ui/` | Design-system primitives (`button-3d.tsx`, `paper-ticket.tsx`, `awning-header.tsx`) |
| `src/components/<feature>/` | `booking`, `calendar`, `intake`, `planner`, `travel` |
| `src/services/` | Pure logic shared with the server (ingredient calculator, calendar availability) |
| `src/stores/` | Zustand UI state only (`calendar-store.ts`, `planner-store.ts`, `offline-queue-store.ts`) |

Files are `kebab-case`; exported components are `PascalCase` (`calendar-grid.tsx` → `export function CalendarGrid`).

---

## 7. Frontend Layered Architecture

The CHEF-OS frontend architecture is organized into four strictly segregated architectural tiers:

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                          CHEF-OS FRONTEND TIERS                                 │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│   [ 1. PRESENTATION & INTERACTION TIER ]                                        │
│   • Artisanal 3D Tactile Components (.kbtn mechanical buttons, paper slips)     │
│   • Awning canopy headers, thali platers, parchment ledgers, acoustic audio     │
│   • Low-literacy visual badges, 64px touch steppers, screen wake lock guard     │
│                                      │                                          │
│                                      ▼                                          │
│   [ 2. CLIENT STATE & OFFLINE TIER ]                                            │
│   • Zustand Reactive Stores (calendar-store, planner-store, offline-queue)       │
│   • Dexie.js (IndexedDB local database mirror for zero-network kitchen tasks)   │
│   • Serwist Service Worker (Stale-While-Revalidate caching of UI and icons)     │
│                                      │                                          │
│                                      ▼                                          │
│   [ 3. DATA ACCESS & SERVER ACTION TIER ]                                       │
│   • React 19 Server Actions (`'use server'`) with `useActionState`              │
│   • `useOptimistic` for instant local UI updates before network confirmation    │
│   • Zod runtime client-side and server-side validation schemas                  │
│                                      │                                          │
│                                      ▼                                          │
│   [ 4. REAL-TIME & HARDWARE ADAPTER TIER ]                                      │
│   • Supabase Realtime WebSockets for cross-device shared grocery checking       │
│   • Web Audio API & MediaRecorder for vernacular voice-in and audio readout     │
│   • Screen Wake Lock API to prevent device sleeping while chef cooks            │
│                                                                                 │
└─────────────────────────────────────────────────────────────────────────────────┘
```

---

## 8. Complete Frontend Pages & Routing Matrix

| Route Path | Rendering Strategy | Dynamic Parameters | Access Guard | Primary UI Components | Purpose & Kitchen Role |
|---|---|---|---|---|---|
| `/` | SSR + Client | None | Public | `BananaLeafHero`, `WeddingEstimator`, `InquiryForm` | Customer booking landing. Inquiries go through a rate-limited Server Action and land as `in_talks`; the visitor stays on this page. |
| `/login` | Static / Client | None | Public | `PhoneOtpForm`, `Button3D` | Instant SMS/WhatsApp OTP login without email requirement. |
| `/dashboard` | SSR + Client | None | Authenticated | `DashboardHeader`, `UrgentAlertCard`, `MiniCalendar` | Overview of today's events, urgent 48h travel alerts, quick vacancy view. |
| `/calendar` | Client-Side Hydrated | `?month=YYYY-MM&chef=UUID` | Authenticated | `AvailabilityGrid`, `EventPopover`, `AgendaList`, `CollisionAlert` | Feature 1: Vacant / In Talks / Finalized dates per chef. Ranges overlapping a finalized event cannot be sent to intake. |
| `/intake` | SSR + Client | `?start=&end=` | Authenticated | `LedgerForm`, `VoiceMicButton`, `LandmarkSuggest` | Feature 2: Banquet guestbook intake ledger with vernacular voice-fill. |
| `/planner/[eventId]` | SSR + Streaming | `eventId: UUID` | Authenticated | `CulinaryBoard`, `SessionTabs`, `LiveKotTicket`, `DishSearchPalette` | Feature 3 & 4: Multi-date dish plating stage & real-time KOT receipt with WhatsApp dispatch. |
| `/travel/[eventId]` | SSR + Static Cache | `eventId: UUID` | Authenticated | `HighwayCorridorCard`, `NavigationLauncher`, `MapPreview` | Feature 5: 48-Hour Macro Highway Pass highlighting bypass towns and 1-tap Google Maps. |

---

## 9. State Management Architecture

```typescript
// src/stores/calendar-store.ts
import { create } from 'zustand';
import type { CalendarDayState } from '@/types/catering'; // 'vacant' | 'in_talks' | 'finalized' | 'completed' | 'cancelled'

type CalendarFilter = 'all' | CalendarDayState;

// UI state only — events themselves come from the server, never from this store.
export interface CalendarState {
  currentMonth: Date;
  selectedRange: { start: string | null; end: string | null };
  activeFilter: CalendarFilter;
  hoveredDate: string | null;
  setSelectedRange: (range: { start: string | null; end: string | null }) => void;
  setCurrentMonth: (month: Date) => void;
  setActiveFilter: (filter: CalendarFilter) => void;
  setHoveredDate: (date: string | null) => void;
}

export const useCalendarStore = create<CalendarState>((set) => ({
  currentMonth: new Date(),
  selectedRange: { start: null, end: null },
  activeFilter: 'all',
  hoveredDate: null,
  setSelectedRange: (selectedRange) => set({ selectedRange }),
  setCurrentMonth: (currentMonth) => set({ currentMonth }),
  setActiveFilter: (activeFilter) => set({ activeFilter }),
  setHoveredDate: (hoveredDate) => set({ hoveredDate }),
}));
```

```typescript
// src/stores/planner-store.ts
import { create } from 'zustand';

export interface PlannerState {
  eventId: string | null;
  activeSessionId: string | null;
  selectedDishes: Record<string, string[]>; // sessionId -> dishIds
  isTicketOpen: boolean;
  toggleTicket: () => void;
  addDishToSession: (sessionId: string, dishId: string) => void;
  removeDishFromSession: (sessionId: string, dishId: string) => void;
}

export const usePlannerStore = create<PlannerState>((set) => ({
  eventId: null,
  activeSessionId: null,
  selectedDishes: {},
  isTicketOpen: true,
  toggleTicket: () => set((state) => ({ isTicketOpen: !state.isTicketOpen })),
  addDishToSession: (sessionId, dishId) =>
    set((state) => {
      const current = state.selectedDishes[sessionId] || [];
      if (current.includes(dishId)) return state;
      return {
        selectedDishes: { ...state.selectedDishes, [sessionId]: [...current, dishId] }
      };
    }),
  removeDishFromSession: (sessionId, dishId) =>
    set((state) => ({
      selectedDishes: {
        ...state.selectedDishes,
        [sessionId]: (state.selectedDishes[sessionId] || []).filter((id) => id !== dishId)
      }
    })),
}));
```

---

## 10. API Integration & Server Action Patterns

All user mutations flow through Next.js 15 Server Actions, utilizing React 19's `useActionState` and `useOptimistic` for instant visual feedback on slow mobile networks.

```tsx
// src/components/planner/live-kot.tsx
'use client';

import { useActionState } from 'react';
import { calculateAndDispatchIngredients, type DispatchResult } from '@/server/actions/ingredient-actions';
import { calculateEventIngredients } from '@/services/ingredient-calculator';
import { soundEngine } from '@/lib/sound';
import { Button3D } from '@/components/ui/button-3d';
import type { CateringEvent, Dish, Ingredient } from '@/types/catering';

interface LiveKotProps {
  event: CateringEvent;
  dishes: Dish[];
  ingredients: Ingredient[];
}

const initialState: DispatchResult = { success: false, aggregatedItemCount: 0 };

export function LiveKot({ event, dishes, ingredients }: LiveKotProps) {
  // Same pure function the Server Action uses, so the preview matches what the customer receives
  const items = calculateEventIngredients(event, dishes, ingredients);
  const totalKg = items.filter((i) => i.unit === 'kg').reduce((sum, i) => sum + i.rawExactQuantity, 0);

  const [state, dispatchAction, isPending] = useActionState(
    async (_prev: DispatchResult): Promise<DispatchResult> => {
      const result = await calculateAndDispatchIngredients(event.id);
      if (result.success) soundEngine.playBrassChime();
      return result;
    },
    initialState,
  );

  return (
    <div className="paper-ticket relative p-6 text-[var(--ink)] rounded-2xl">
      <div className="border-b-2 border-dashed border-[var(--ink-muted)] pb-4 mb-4">
        <h3 className="font-serif italic text-xl">Kitchen Order Ticket</h3>
        <p className="text-xs text-[var(--ink-muted)] uppercase tracking-wider">Live Ingredient Estimation</p>
      </div>

      <div className="flex justify-between items-baseline mb-6 font-mono">
        <span className="text-sm">Total raw weight (kg items):</span>
        <span className="text-2xl font-bold text-[var(--color-copper)]">{totalKg.toFixed(1)} kg</span>
      </div>

      <form action={dispatchAction}>
        <Button3D type="submit" variant="vacant" className="w-full" disabled={isPending || items.length === 0}>
          {isPending ? 'Calculating & Sending…' : 'Dispatch WhatsApp to Customer 💬'}
        </Button3D>
      </form>

      {state.success && (
        <p className="mt-3 text-xs text-[var(--color-vacant)] font-semibold text-center">
          ✓ Sent to {event.customer.fullName}
        </p>
      )}
      {state.error && <p className="mt-3 text-xs text-[var(--color-booked)] text-center">{state.error}</p>}
    </div>
  );
}
```

---

## 11. Kitchen-Proof UI/UX Implementation Details

Operating an application inside a commercial catering kitchen requires strict ergonomic adaptations:

1. **Grease & Water Resistance (Oversized Touch Targets):**
   * Primary action buttons (`.kbtn`) and quantity steppers are at least $64\text{px} \times 64\text{px}$.
   * Every other tappable element (calendar day cells, chips, icon buttons, `.kbtn-sm`) is at least $48\text{px} \times 48\text{px}$, with $12\text{px}$ spacing to prevent mis-taps with wet hands.
   * On phones the calendar sidebar collapses into a drawer so the month grid keeps the full screen width.
2. **Auditory Confirmation Engine (Web Audio API):**
   * Visual feedback alone fails when the chef's eyes are focused on hot burners or cutting boards.
   * Sub-10ms acoustic thuds play when dropping dish tokens onto the plater.
   * A resonant brass temple bell chime sounds upon successful WhatsApp delivery to the customer.
3. **Screen Wake Lock API Integration:**
   * Kitchen chefs cannot touch their phones to unlock them while handling raw ingredients.
   * On `/planner` and `/calendar`, CHEF-OS automatically requests a `navigator.wakeLock.request('screen')` lock, maintaining screen illumination throughout cooking sessions.
4. **Extreme Contrast Highlighting:**
   * Text colours meet WCAG AA or better against the surfaces (`--text-strong` `#1b2a22` on `--bg-surface` `#fffcf4` is about 15:1; `--text-muted` is about 6:1).
   * Semantic calendar statuses utilize distinct colors paired with shape and icon identifiers (Leaf-green Circle for Vacant, Marigold Diamond for In Talks, Kumkum Seal for Finalized, Grey Square for Completed/Cancelled) ensuring legibility under bright outdoor wedding canopies and for color-blind kitchen staff.

## 12. Design References 
https://21st.dev/@kedhareswer/components/dish-orbit-carousel 

https://21st.dev/@dhxwhy/components/sushi-conveyor-menu

https://21st.dev/@clevision/components/shadcn-studio-hero-section-41 

https://sl.bing.net/i7Dqhykxefs


Tiffins : Idly , Dosa , Pulihora , Pongal voda , Borugulu - Bajji , Upma , Tamotabad , 

Lunch - Rice , Dal, Rasam , Sambar , Curd , Chips , Vegatable Briyani , colour rice , Rumal Roti - Panieer ,   

Sweets - (Laadu , Double meta , )

Night - 

Breakfast & Tiffins -  Idly , Dosa , Pulihora , Pongal voda , Borugulu - Bajji , Upma , Tamota bath , Pesarattu , Kobbari Annam

Cur

Traditional Andhra Rice

Evening Snacks

Chutneys & Accompaniments

Special Breakfast Combos

Beverages
