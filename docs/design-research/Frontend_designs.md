# Design System & UI Architecture: Artisanal Chef Experience

## 1. Design References & Inspiration Catalog

> **Reference Repository & Notes**  
> * **Personal Design Collection (Google Doc):** [Websites Inspiration Collection](https://docs.google.com/document/d/1Y155FRNXNQYm4m2hWcJoj9-irCqnK9RU-hzT8orccG0/edit?tab=t.ke1v0kqht6an)  
> * **Primary UI / Interaction Benchmark:** [Roll Call — Shawarma Bar](https://genuine-maamoul-a94c46.netlify.app/)  
> * **Component Primitives Library:** [21st.dev](https://21st.dev) *(API Key configured in `.env` for direct CLI/component installation)*  
> * **Key Font Providers:** [Fontshare](https://www.fontshare.com/) (Clash Display, Cabinet Grotesk) & [Google Fonts](https://fonts.google.com/) (Instrument Serif, JetBrains Mono)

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

### 3.1 CSS Variables & Palette Tokens

```css
/* app/globals.css */
@layer base {
  :root {
    /* Palette Tokens */
    --ink: #1d2a1f;            /* Deep forest slate black */
    --ink-muted: #5d6b55;      /* Herbal muted gray-green */
    --paper: #fffdf6;          /* Clean cream parchment */
    --paper-dark: #f6efe0;     /* Warm table linen base */
    --paper-stripe: #efe2c6;   /* Subtle striped awning tone */
    
    /* Semantic Status Accents */
    --color-vacant: #1f6b45;   /* Rich basil green (Calendar Vacant) */
    --color-talks: #f2b134;    /* Saffron golden yellow (In Talks) */
    --color-booked: #d83a2b;   /* Paprika crimson red (Finalized) */
    --color-copper: #c97a3e;   /* Burnished tandoor copper */
  }

  body {
    background-color: var(--paper-dark);
    color: var(--ink);
    background-image: repeating-linear-gradient(
      90deg,
      #f7f0e1 0px,
      #f7f0e1 56px,
      #efe2c6 56px,
      #efe2c6 112px
    );
  }

  /* Awning Scallop Header Border */
  .awning-header {
    background: radial-gradient(circle at 28px 0, var(--color-vacant) 26px, transparent 27px) 0 0 / 56px 22px repeat-x;
  }
}
```

### 3.2 The 3D Tactile Mechanical Button System (`.kbtn`)

```css
/* Tactile 3D Buttons with Physical Press Depth */
.kbtn {
  --btn-face: #1d2a1f;
  --btn-shadow: #0a110b;
  --btn-text: #ffffff;
  
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  height: 52px;
  padding: 0 24px;
  border-radius: 16px;
  font-family: 'Clash Display', sans-serif;
  font-weight: 600;
  font-size: 16px;
  color: var(--btn-text);
  background: linear-gradient(180deg, color-mix(in srgb, var(--btn-face) 85%, #fff), var(--btn-face) 50%, color-mix(in srgb, var(--btn-face) 85%, #000));
  box-shadow: 0 7px 0 var(--btn-shadow), 0 14px 22px rgba(29, 42, 31, 0.25);
  transition: transform 0.12s cubic-bezier(0.3, 1.4, 0.5, 1), box-shadow 0.12s ease;
  user-select: none;
  cursor: pointer;
}

.kbtn:hover {
  transform: translateY(2px);
  box-shadow: 0 5px 0 var(--btn-shadow), 0 10px 16px rgba(29, 42, 31, 0.25);
}

.kbtn:active {
  transform: translateY(7px);
  box-shadow: 0 0 0 var(--btn-shadow), 0 4px 8px rgba(29, 42, 31, 0.2);
}

/* Status Variants */
.kbtn-vacant  { --btn-face: #1f6b45; --btn-shadow: #0f3d26; }
.kbtn-booked  { --btn-face: #d83a2b; --btn-shadow: #8f2116; }
.kbtn-saffron { --btn-face: #e59b1a; --btn-shadow: #996205; --btn-text: #1d2a1f; }
.kbtn-cream   { --btn-face: #fffdf6; --btn-shadow: #d6c8a6; --btn-text: #1d2a1f; }
```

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

### 4.2 Feature 2: Customer Intake "Banquet Guestbook Ledger"
* **Visual Style:** Styled as an open parchment banquet register with double-paged layout on desktop and bottom-sheet ledger on mobile.
* **Voice-Fill Mic:** Large copper-ringed microphone button with real-time audio waveform ripple animation that auto-fills fields via Whisper API.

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

```text
e:/Chef/
├── app/
│   ├── layout.tsx                # Font declarations (Clash Display, Instrument Serif, Cabinet)
│   ├── globals.css               # Awning borders, .kbtn 3D styles, paper noise filters
│   ├── page.tsx                  # Landing / Chef Dashboard entry
│   ├── calendar/page.tsx         # The Interactive Chef Availability Pegboard
│   ├── intake/page.tsx           # The Banquet Guestbook Intake Ledger
│   └── planner/[eventId]/
│       └── page.tsx              # Interactive Culinary Board + Live KOT Receipt Slip
├── components/
│   ├── ui/
│   │   ├── button-3d.tsx         # Reusable .kbtn tactile mechanical button
│   │   ├── paper-ticket.tsx      # Jagged receipt KOT container
│   │   ├── awning-header.tsx     # Repeating restaurant canopy border
│   │   └── audio-chime.ts        # Sound effects for button clicks and dispatches
│   ├── calendar/
│   │   ├── calendar-grid.tsx     # Monthly view with Vacant/In Talks/Finalized chips
│   │   └── date-range-lasso.tsx  # Multi-date selection visualizer
│   └── planner/
│       ├── culinary-board.tsx    # Central food plating interactive workspace
│       └── session-tabs.tsx      # Breakfast / Lunch / Dinner date switcher
```
