# Product Requirements Document (PRD)

# Project: CHEF-OS (Automated Catering, Schedule & Ingredient Logistics Platform)

**Document Version:** 2.1.0 (Master Unified Specification — schema, security and structure reconciled with the architecture docs)  
**Status:** Approved for Implementation  
**Release Plan:**  
* **Phase 1 (MVP - Top Priority Core):** Sprints 1–5 (Immediate Build)  
* **Phase 2 (GA - Advanced Expansion):** Sprints 6–8 (Post-MVP Rollout)  
**Author:** Senior Product Management, Business Analysis & UX/UI Architecture Team  
**Confidentiality:** Internal / Developer & Stakeholder Reference  

---

## Table of Contents
1. [Executive Summary & Strategic Vision](#1-executive-summary--strategic-vision)
2. [Strategic Phasing & Feature Priority Matrix](#2-strategic-phasing--feature-priority-matrix)
3. [User Personas & Kitchen Ecosystem Mapping](#3-user-personas--kitchen-ecosystem-mapping)
4. [Phase 1: Top-Priority MVP Core Specifications](#4-phase-1-top-priority-mvp-core-specifications)
   * 4.1 [Feature 1: Chef Calendar & Availability Engine (P0-1)](#41-feature-1-chef-calendar--availability-engine-p0-1)
   * 4.2 [Feature 2: Customer Onboarding & Multi-Date Event Intake (P0-2)](#42-feature-2-customer-onboarding--multi-date-event-intake-p0-2)
   * 4.3 [Feature 3: Multi-Date & Multi-Session Menu Builder (P0-3)](#43-feature-3-multi-date--multi-session-menu-builder-p0-3)
   * 4.4 [Feature 4: AI Ingredient Calculation & Customer WhatsApp Delivery (P0-4)](#44-feature-4-ai-ingredient-calculation--customer-whatsapp-delivery-p0-4)
   * 4.5 [Feature 5: 48-Hour Chef Reminder & Macro Highway Route Guidance (P0-5)](#45-feature-5-48-hour-chef-reminder--macro-highway-route-guidance-p0-5)
5. [Phase 2: Advanced Value-Add Specifications](#5-phase-2-advanced-value-add-specifications)
   * 5.1 [Feature 6: Segregated Wholesale Vendor Procurement Routing](#51-feature-6-segregated-wholesale-vendor-procurement-routing)
   * 5.2 [Feature 7: Low-Literacy & Kitchen-Proof UI Mode (Audio/Photo)](#52-feature-7-low-literacy--kitchen-proof-ui-mode-audiophoto)
   * 5.3 [Feature 8: Offline-First PWA Execution & Sync](#53-feature-8-offline-first-pwa-execution--sync)
   * 5.4 [Feature 9: Wholesale Price Index & Profit Margin Simulator](#54-feature-9-wholesale-price-index--profit-margin-simulator)
   * 5.5 [Feature 10: Thermal/Printable Kitchen Sheets & Branded Proposals](#55-feature-10-thermalprintable-kitchen-sheets--branded-proposals)
   * 5.6 [Feature 11: 3D Interactive Buffet & Plate Layouts](#56-feature-11-3d-interactive-buffet--plate-layouts)
6. [Mathematical Foundations & Scaling Algorithms](#6-mathematical-foundations--scaling-algorithms)
7. [Chef-Centric UX/UI Architecture & Design System](#7-chef-centric-uxui-architecture--design-system)
8. [End-to-End User Journeys & Workflow Diagrams](#8-end-to-end-user-journeys--workflow-diagrams)
9. [Technical Architecture & Technology Stack](#9-technical-architecture--technology-stack)
10. [Data Domain Architecture & Logical Data Models](#10-data-domain-architecture--logical-data-models)
11. [Functional API & Server Action Specifications](#11-functional-api--server-action-specifications)
12. [Security, Performance SLAs & Core Web Vitals](#12-security-performance-slas--core-web-vitals)
13. [Edge Cases, Kitchen Hazards & Exception Workflows](#13-edge-cases-kitchen-hazards--exception-workflows)
14. [Implementation Sprint Plan & Gherkin Acceptance Criteria](#14-implementation-sprint-plan--gherkin-acceptance-criteria)
15. [End-User Operating Guides & Procedures](#15-end-user-operating-guides--procedures)
16. [Project Folder & Repository Structure](#16-project-folder--repository-structure)
17. [High-Level System Architecture & System Boundaries](#17-high-level-system-architecture--system-boundaries)
18. [Consolidated Master Technology Stack](#18-consolidated-master-technology-stack)
19. [Infrastructure, Hosting & Network Topology](#19-infrastructure-hosting--network-topology)
20. [CI/CD Pipeline, Quality Gates & Deployment Automation](#20-cicd-pipeline-quality-gates--deployment-automation)

---

## 1. Executive Summary & Strategic Vision

### 1.1 Product Vision
To empower caterers, executive chefs, banquet hall managers, and food service entrepreneurs with an intelligent, voice-enabled operating system that unites booking calendars, customer intake, multi-date menu planning, and AI-driven ingredient logistics into a single cohesive platform—eliminating double-bookings, reducing food waste by 18%, streamlining customer communication via WhatsApp, and providing automated travel guidance for on-time kitchen execution.

### 1.2 Evolution from v1.0.0 and v1.1.0 to Master v2.0.0
* **Version 1.0.0** established the scientific calculation core: mathematical yield factors, buffet cannibalization models, offline-first PWA caching, low-literacy kitchen UI, and vendor segregation.
* **Version 1.1.0** established the operational business flow: chef scheduling calendars (vacant vs booked), comprehensive customer intake, multi-date event menus, automated customer WhatsApp delivery, and 48-hour macro-route travel reminders.
* **Master Version 2.0.0** unifies both dimensions into a structured, two-phase product roadmap where **Phase 1 delivers the operational MVP** and **Phase 2 activates the advanced commercial and kitchen-floor systems**.

### 1.3 Target Business Metrics & KPIs

| Metric Category | Specific KPI | Manual Baseline | Phase 1 (MVP) Target | Phase 2 (GA) Target |
|---|---|---|---|---|
| **Booking Collisions** | Accidental double-bookings / missed dates | 8–12% of peak dates | **0% (Zero collisions)** | **0% (Zero collisions)** |
| **Intake-to-List Time** | Time from client call to finalized grocery list | 4–6 hours | **< 4 minutes** | **< 90 seconds (voice)** |
| **Procurement Accuracy** | Calculated vs actual consumed food variance | ± 25% | **± 8%** | **± 3.5%** |
| **Customer Satisfaction** | Host satisfaction with grocery list transparency | 62% | **94%** | **98%** |
| **Kitchen Punctuality** | On-time arrival at unfamiliar venues | 78% | **95% (48h Route reminder)** | **99%** |

---

## 2. Strategic Phasing & Feature Priority Matrix

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                      CHEF-OS STRATEGIC PHASING ARCHITECTURE                     │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│   PHASE 1: MVP CORE LAUNCH (TOP PRIORITY - BUILD FIRST)                         │
│   ├── [P0-1] Chef Availability Calendar (Vacant / In Talks / Finalized)        │
│   ├── [P0-2] Customer Intake Form (Name, Phone, Dates, Location, Language)      │
│   ├── [P0-3] Multi-Date & Multi-Session Menu Builder (Breakfast/Lunch/Dinner)   │
│   ├── [P0-4] AI Ingredient Scaling & Automated Customer WhatsApp Dispatch       │
│   └── [P0-5] 48-Hour Chef Event Reminder & Macro Highway Route Guidance         │
│                                                                                 │
│   PHASE 2: GA EXPANSION (ADVANCED VALUE-ADD - BUILT ON TOP OF MVP)              │
│   ├── [P1-1] Segregated Wholesale Vendor Lists (Mandi vs Kirana vs Dairy)       │
│   ├── [P1-2] Kitchen-Proof Low-Literacy UI (Audio Readout + Photo Badges)       │
│   ├── [P1-3] Offline-First PWA Engine (IndexedDB + Background Sync)             │
│   ├── [P1-4] Wholesale Market Price Index & Profit Margin Simulator             │
│   ├── [P1-5] Thermal / Dot-Matrix Kitchen Sheets & Branded Proposal PDFs        │
│   └── [P1-6] 3D Interactive Buffet & Plate Visualizer (Three.js / R3F)          │
│                                                                                 │
└─────────────────────────────────────────────────────────────────────────────────┘
```

---

## 3. User Personas & Kitchen Ecosystem Mapping

```
┌────────────────────────────────────────────────────────────────────────┐
│                        CHEF-OS USER ECOSYSTEM                          │
├──────────────────┬──────────────────┬─────────────────┬────────────────┤
│  BUSINESS OWNER  │  EXECUTIVE CHEF  │ KITCHEN HELPER  │ EVENT HOST /   │
│  & BANQUET MGR   │   (HEAD COOK)    │ & PROCUREMENT   │   CLIENT       │
├──────────────────┼──────────────────┼─────────────────┼────────────────┤
│ • Rajesh (48)    │ • Chef Anand(54) │ • Suresh (26)   │ • Priya (32)   │
│ • Tech: Moderate │ • Tech: Low      │ • Tech: Very Low│ • Tech: High   │
│ • Goal: Profit,  │ • Goal: Taste,   │ • Goal: Correct │ • Goal: Menu   │
│   Speed, Quotes  │   Prep Ratios    │   Mandi Buying  │   Transparency │
└──────────────────┴──────────────────┴─────────────────┴────────────────┘
```

1. **Rajesh Sharma (Catering Business Owner):** Needs fast calendar lookup, rapid customer onboarding, margin simulation, and automated WhatsApp communication to win contracts during customer consultations.
2. **Chef Anand Rao (Executive Chef / Maharaj):** Deep culinary experience, low digital literacy, wet/oily hands. Needs glanceable calendar schedules, voice-driven menu inputs, and 48-hour route reminders to ensure timely arrival at banquet venues.
3. **Suresh Kumar (Procurement Runner):** Eighth-grade education, works in noisy wholesale agricultural markets (*mandi*). Needs visual photo icons, native language audio readouts, and offline checklists.
4. **Priya Patel (Event Host / Client):** Tech-savvy bride/host who wants complete transparency on ingredient requirements to verify grocery budgets and organize early deliveries.

---

## 4. Phase 1: Top-Priority MVP Core Specifications

---

### 4.1 Feature 1: Chef Calendar & Availability Engine (P0-1)

#### 4.1.1 Purpose & User Value
Provides the chef and banquet manager with an immediate visual calendar of all dates, distinguishing vacant dates ready for booking from tentative inquiries and finalized events. Eliminates double-booking errors and accelerates quote responses.

#### 4.1.2 Booking Lifecycle States

```
┌──────────┐        Customer Inquiry         ┌───────────┐
│  VACANT  │ ──────────────────────────────► │ IN TALKS  │
│ (Green)  │ ◄────────────────────────────── │ (Amber)   │
└──────────┘        Inquiry Dropped          └─────┬─────┘
     ▲                                             │ Advance / Agreement
     │                                             ▼
     │              Event Over               ┌───────────┐
     └────────────────────────────────────── │ FINALIZED │
                                             │  (Red)    │
                                             └───────────┘
```

* **`vacant` (Available - Solid Green):** Date is free. Shows badge: *"Vacant & Ready to Book"*. Clicking or dragging across dates opens the Customer Intake Wizard with dates pre-filled.
* **`in_talks` (Tentative Hold - Amber):** A customer has inquired, but advance payment or menu selection is pending. Displays customer name and hold timer (default: 72 hours). Emits warning if another inquiry is attempted: *"Conflict: Tentative inquiry already exists for Rajesh Patel."*
* **`finalized` (Confirmed Booking - Solid Red):** Advance received and contract confirmed. The date is locked. Double-booking is prevented by a database exclusion constraint on (chef, date range) for finalized events, so it holds even when two people book at the same moment.
* **`completed` / `cancelled` (Muted Grey):** Archived for reporting and client history.

#### 4.1.3 Calendar Interaction Features
* **Multi-Date Drag Selection:** Click and drag across a date span (e.g., Nov 20 to Nov 23) to initiate a multi-day event booking.
* **1-Tap WhatsApp Availability Broadcast:** Generates a formatted availability message the chef can copy or dispatch in 1 click:
  > *"Namaste! Chef Anand's availability for December 2026: Vacant Dates: Dec 4-7, Dec 14-18, Dec 24-29. Reply to reserve your dates."*

---

### 4.2 Feature 2: Customer Onboarding & Multi-Date Event Intake (P0-2)

#### 4.2.1 Purpose & User Value
A streamlined mobile/desktop wizard that captures all vital client information in under 90 seconds during an active consultation.

#### 4.2.2 Mandatory Data Fields & Validation Rules

| Field Name | Type / UI Component | Validation Rule | Business Purpose |
|---|---|---|---|
| **Customer Full Name** | Text Input | $\ge 2$ characters, auto-capitalized | Primary billing & communication name |
| **Mobile Number** | Phone Input + WhatsApp check | E.164 format (+91 XXXXX XXXXX) | Target for automated WhatsApp grocery list |
| **Alternate Mobile** | Phone Input (Optional) | E.164 format | Secondary venue contact (e.g. Host's brother) |
| **Date Range** | Date Range Picker | Start Date $\le$ End Date; $\ge$ Today | Handles multi-day weddings (1 to 7 days) |
| **Venue Address** | Google Places Autocomplete | Validated address + postal code | Base location for logistics and route reminders |
| **Venue Landmark** | Text Input | $\ge 3$ characters | Crucial local navigation reference |
| **Macro Travel Corridor** | Select / Text Input | Key Highway or Junction town | Route guidance corridor (e.g. "Via NH48 & Kotputli") |
| **Headcount (Attendance)** | Number Inputs | Adults ($1.0\times$), Children ($0.5\times$) | Base scaling factor for recipe math |
| **Preferred Languages** | Multi-Select Chips | Hindi, English, Gujarati, Tamil, Telugu | Sets language of WhatsApp grocery messages |
| **Dietary Classifications** | Multi-Select Badges | Pure Veg, Jain, Halal, Vegan, Non-Veg | Restricts menu options to valid items |
| **Event Type** | Dropdown | Wedding, Reception, Sangeet, Puja, Corporate | Sets default safety buffer (5% to 15%) |

---

### 4.3 Feature 3: Multi-Date & Multi-Session Menu Builder (P0-3)

#### 4.3.1 Purpose & User Value
Large events span multiple days with varied meal sessions (e.g., Day 1 Dinner, Day 2 Breakfast, Lunch, and Grand Reception Dinner). This builder organizes dish selections by date and meal slot with individual session headcounts.

#### 4.3.2 Functional Specifications
1. **Horizontal Date Switcher:** Easy swipeable pills representing each date in the booked date range.
2. **Session Subdivisions per Date:** Each date can contain:
   * `Breakfast` | `Lunch` | `High Tea / Snacks` | `Dinner` | `Midnight Counter`
3. **Session Headcount Customization:** Allows differing guest counts per meal (e.g., 150 guests for Morning Puja Lunch, 850 guests for Evening Reception).
4. **Categorized Dish Picker:** Organized by culinary courses:
   * Starters & Appetizers
   * Main Gravies & Curries
   * Breads & Rotis (Naan, Roti, Puri, Paratha)
   * Rice & Dals (Biryani, Pulao, Dal Makhani)
   * Accompaniments (Raitas, Chutneys, Salads)
   * Desserts, Sweets & Beverages
5. **1-Tap Session Cloning:** Ability to duplicate a standard breakfast or lunch menu across multiple days.

---

### 4.4 Feature 4: AI Ingredient Calculation & Customer WhatsApp Delivery (P0-4)

#### 4.4.1 Purpose & User Value
Instantly aggregates all ingredients across all dates and sessions, eliminates duplicate items, computes exact raw weights factoring in yield and peeling shrinkage, rounds to commercial pack sizes, and dispatches an organized grocery list directly to the customer's WhatsApp.

#### 4.4.2 Mathematical Aggregation & Processing
* **Cross-Date De-duplication:** Automatically combines ingredient requirements across all sessions:
  $$\text{Total Onions} = \text{Day 1 Dinner (18 kg)} + \text{Day 2 Lunch (12 kg)} + \text{Day 2 Dinner (25 kg)} = 55\text{ kg}$$
* **Yield & Wastage Adjustment:** Applies standard culinary yield ratios ($Y$) and trimming wastage ($W$).
* **Departmental Grouping:** Produces an organized shopping list partitioned into:
  * 🥬 **Fresh Produce & Vegetables (सब्जी)**
  * 🥛 **Dairy & Cold Storage (डेयरी)**
  * 🌾 **Grains, Pulses & Dry Groceries (किराना)**
  * 🧂 **Spices & Condiments (मसाले)**
  * 🛢️ **Oils & Fats (तेल / घी)**

#### 4.4.3 Formatted Customer WhatsApp Message
Dispatched via WhatsApp Business Cloud API directly to the customer:

```text
🍽️ *CHEF ANAND CATERING LOGISTICS*
Namaste *Mr. Rajesh Patel*,
Here is your verified Ingredient & Grocery Requirement List for your upcoming event:

🎉 *Event:* Patel Family Wedding Celebration
📅 *Dates:* 12 Dec 2026 to 14 Dec 2026 (3 Days / 5 Sessions)
👥 *Max Attendance:* 800 Guests
📍 *Location:* Grand Heritage Lawn, Jaipur
--------------------------------------------------

🥬 *FRESH PRODUCE & VEGETABLES (सब्जी मंडी)*
• Onions (प्याज): 95 kg (Clean, medium size)
• Tomatoes (टमाटर): 65 kg (Firm, ripe red)
• Potatoes (आलू): 50 kg
• Ginger (अदरक): 8 kg
• Garlic (लहसुन): 10 kg
• Fresh Coriander (हरा धनिया): 12 kg
• Green Chillies (हरी मिर्च): 6 kg

🥛 *DAIRY & COLD STORAGE (डेयरी)*
• Fresh Malai Paneer (पनीर): 75 kg (Vacuum packed blocks)
• Full Cream Milk (दूध): 120 Liters
• Fresh Curd / Dahi (दही): 40 kg
• Cooking Butter (मक्खन): 15 kg
• Fresh Cream (मलाई): 12 Liters

🌾 *DRY GROCERIES & GRAINS (किराना)*
• Basmati Rice (बासमती चावल): 60 kg (Daawat / India Gate)
• Sharbati Atta / Flour (गेहूं का आटा): 80 kg
• Desi Ghee (शुद्ध देसी घी): 35 Liters
• Refined Cooking Oil: 4 Tins (15L each = 60 Liters)
• Sugar (चीनी): 45 kg

🧂 *SPICES & CONDIMENTS (मसाले)*
• Degi Mirch Powder: 4 kg
• Turmeric Powder (हल्दी): 2 kg
• Green Cardamom (इलायची): 500 g
• Cashew Nuts (काजू टुकड़ा): 12 kg

--------------------------------------------------
💡 *Purchasing Advice:* Please ensure fresh dairy arrives by 6:00 AM on 12 Dec.
📞 Questions? Reply directly to Chef Anand at +91 98200XXXXX.
```

---

### 4.5 Feature 5: 48-Hour Chef Reminder & Macro Highway Route Guidance (P0-5)

#### 4.5.1 Purpose & User Value
Ensures the catering crew and transport trucks report on time by sending an automated notification to the chef **48 hours (2 days) prior** to the event, providing high-level macro route advice to avoid impassable rural village roads.

#### 4.5.2 Macro Route Guidance Logic
* **The Route Problem:** Standard turn-by-turn navigation often misleads heavy catering trucks down narrow, unpaved village alleys to save 2 km, causing stuck vehicles and delayed meals.
* **The Solution:** The system computes and recommends the **primary commercial highway corridor**:
  * Highlights key highways, bypasses, and landmark towns.
  * Explicitly flags known hazards: *"Travel via [Highway A] passing [Major Town B]. Do NOT use the interior canal road — it is damaged and unpaved."*
* **1-Tap Navigation Link:** Includes an active Google Maps deep-link pointing directly to venue coordinates.

#### 4.5.3 48-Hour Chef Reminder Message Template

```text
⏰ *UPCOMING EVENT REMINDER (IN 48 HOURS)*
Namaste Chef Anand! You have a confirmed event in 2 days.

📋 *Event Summary:*
• Event: Kapoor-Verma Sangeet & Reception
• Date: Friday, 18 December 2026 (Reporting Time: 6:00 AM)
• Client: Mr. Vikram Kapoor (+91 98111XXXXX)
• Headcount: 650 Guests (Buffet Dinner)
• Venue: The Palms Country Resort, Sohna Road

🛣️ *RECOMMENDED TRAVEL ROUTE (SHORTEST & SAFEST):*
👉 *Best Corridor:* Travel via *Rajiv Chowk Expressway through Badshahpur Town*.
⚠️ *Route Advice:* Stay on the main Sohna Elevated Corridor. Do NOT take the interior Dhunela village bypass (road is under construction).
📍 *Google Maps Venue Link:* https://maps.google.com/?q=28.3587,77.0543

✅ *Preparation Checklist:*
[ ] Kitchen crew headcount confirmed (12 cooks + 6 helpers)
[ ] Customer confirmed delivery of raw groceries
[ ] 4 Commercial Gas Cylinders (19kg) loaded
```

---

## 5. Phase 2: Advanced Value-Add Specifications

---

### 5.1 Feature 6: Segregated Wholesale Vendor Procurement Routing
* **Wholesale Split View:** Automatically divides the master grocery list into 5 vendor-specific order slips:
  1. *Sabzi Mandi Vendor:* Fresh vegetables, herbs, and roots.
  2. *Kirana Wholesale Merchant:* Sacks of grains, pulses, sugar, and oils.
  3. *Dairy Supplier:* Paneer, milk, curd, cream, and butter.
  4. *Butcher / Poultry Supplier:* Boneless cuts, curry cuts, seafood.
  5. *Logistics & Packaging Vendor:* Commercial 19 kg LPG cylinders, buffet foils, napkins, disposables.
* **Direct Vendor WhatsApp Dispatch:** Dispatches separate, tailored purchase orders to individual vendor WhatsApp numbers with delivery time requirements.

---

### 5.2 Feature 7: Low-Literacy & Kitchen-Proof UI Mode (Audio/Photo)
* **Visual Photo Badges:** High-resolution photographs alongside every ingredient and dish name so non-reading kitchen staff can verify items visually.
* **Vernacular Text-to-Speech (TTS):** Tapping any ingredient row triggers an audio pronunciation in the worker's native language (e.g., *"पनीर: पचहत्तर किलो"* or *"Paneer: 75 kg"*).
* **Oversized Touch Targets:** All touch targets are $\ge 48\text{ px}$ (primary stepper actions $\ge 64\text{ px}$) to allow operation with flour-dusted, wet, or oily fingers.
* **Screen Wake Lock:** Keeps mobile displays active continuously during prep hours without timing out.

---

### 5.3 Feature 8: Offline-First PWA Execution & Sync
* **Service Worker Caching:** Full application shell, recipe catalogs, and UI assets are pre-cached using Serwist / Workbox.
* **Local IndexedDB Database:** Active event checklists are stored locally in the browser via Dexie.js.
* **Background Sync:** Allows procurement runners to tick off purchased items in subterranean wholesale market basements with zero cell coverage; synchronizes automatically to Supabase when network is restored.

---

### 5.4 Feature 9: Wholesale Price Index & Profit Margin Simulator
* **Live Price Tracking:** Tracks wholesale unit prices per kg/liter across produce and grocery commodities.
* **Cost-per-Plate Simulation:** Live calculates food cost per guest vs client quoted price, displaying projected gross margin (e.g., *"Food Cost: ₹240/plate \| Quoted: ₹650/plate \| Margin: 63%"*).
* **Overhead Margin Buffers:** Factors in fuel (commercial LPG), transport van rentals, and helper wages.

---

### 5.5 Feature 10: Thermal/Printable Kitchen Sheets & Branded Proposals
* **Kitchen Production PDF:** 300 DPI high-contrast black-and-white print layout with large tick-boxes, formatted for low-cost thermal receipt rolls or A4 clipboards.
* **Branded Client Proposal PDF:** High-resolution client-facing presentation featuring company branding, course-by-course menu descriptions, and dietary disclosures.

---

### 5.6 Feature 11: 3D Interactive Buffet & Plate Layouts
* Built using **React Three Fiber (R3F) and Three.js**.
* Visualizes buffet table arrangements (warmers, live counters, salad displays) and simulated plated thali layouts for high-end corporate and wedding client presentations.

---

## 6. Mathematical Foundations & Scaling Algorithms

### 6.1 Buffet Cannibalization & Effective Guest Portions ($P_{\text{eff}}$)
In multi-dish buffets, guest consumption of individual dishes decreases as course variety increases:

$$P_{\text{eff}}(d) = G_{\text{session}} \times D_c(d) \times S_m$$

Where:
* $G_{\text{session}} = \text{Adults} + (\text{Children} \times 0.50)$
* $D_c(d) = \max\left(0.35, \, \frac{1 + (N_c - 1) \times \gamma}{N_c}\right)$  
  * $N_c$ = Total competing dishes in that course category.
  * $\gamma$ = Course Overlap Coefficient ($0.45$ for main curries, $0.60$ for starters, $0.70$ for desserts).
* $S_m$ = Service Mode Factor: $1.15$ for Buffet (self-service load factor), $1.10$ for Live Food Counters, $1.00$ for Plated Thali.

### 6.2 Raw Ingredient Requirement Model ($Q_{\text{raw}}$)
For each ingredient $i$ in dish $d$:

$$Q_{\text{raw}}(i, d) = P_{\text{eff}}(d) \times \text{BaseQty}(i, d) \times \left(\frac{1}{Y_i}\right) \times (1 + W_i) \times (1 + B_{\text{event}})$$

* $\text{BaseQty}(i, d)$: Recipe quantity for the dish's `base_serving_benchmark` (default 100 guests); the engine scales it by $P_{\text{eff}}(d) / \text{benchmark}$.
* $Y_i$: **Yield Factor** (Cooked vs raw ratio: e.g., Rice yields $2.8\times$; Spinach wilts to $0.28\times$).
* $W_i$: **Trimming & Peeling Wastage** (e.g., $12\%$ for unpeeled onions; $35\%$ for cauliflower stalks).
* $B_{\text{event}}$: **Event Safety Buffer** ($5\%$ standard, $10\%$ for weddings, $15\%$ for open feasts).

### 6.3 Commercial Pack-Size Quantization
Each ingredient stores its own wholesale pack (`commercial_pack_type`, `commercial_pack_size`). The engine rounds the raw requirement **up to whole packs**: $\text{packs} = \lceil Q_{\text{raw}} / \text{pack size} \rceil$. Typical catalog settings:
* Grains / Flour / Sugar: $25\text{ kg}$ katta or $50\text{ kg}$ bora.
* Cooking Oil / Ghee: $15\text{ L}$ commercial tin.
* Paneer / Khoya: $5\text{ kg}$ blocks.
* Premium Spices (Cardamom, Saffron): $50\text{ g}$ or $100\text{ g}$ sealed pouches.

---

## 7. Chef-Centric UX/UI Architecture & Design System

> **Canonical source:** the design tokens, `.kbtn` buttons, animations and component specs live in [Frontend_Architecture.md](../architecture/Frontend_Architecture.md). This section is a summary; if the two ever differ, the Frontend document wins.

```
┌──────────────────────────────────────────────────────────────────────────────┐
│          CHEF-OS DESIGN SYSTEM — "Basil, marigold and kumkum on ivory"        │
├──────────────────────────┬─────────────────────────┬─────────────────────────┤
│ COLOR HIERARCHY          │ TYPOGRAPHY              │ INTERACTION TARGETS     │
├──────────────────────────┼─────────────────────────┼─────────────────────────┤
│ 1 Primary  basil  #1e4d3b│ Display: Fraunces       │ Minimum target: 48px    │
│ 2 Accent   marigold #e3a008 Interface: Hanken      │ Primary actions larger  │
│ 3 Signal   kumkum #b3261e│   Grotesk               │   where space allows    │
│ Surface    ivory  #f4eedf│ Numbers: tabular-nums   │ Contrast: WCAG AA+      │
│ Text       forest #1b2a22│   (JetBrains Mono for   │   (body text 6:1)       │
│ Calendar frame    #173626│   quantities)           │ Screen Wake Lock on     │
│                          │ Body text min 16px      │   planner & calendar    │
└──────────────────────────┴─────────────────────────┴─────────────────────────┘
```

1. **Greasy-Finger Touch Targets:** Every tappable element $\ge 48\text{ px} \times 48\text{ px}$; primary actions and quantity steppers $\ge 64\text{ px} \times 64\text{ px}$.
2. **Glanceable Monospace Numbers:** Tabular `JetBrains Mono` figures legible from 3 feet away on a prep counter.
3. **No-Modal Cooking Mode:** Slide-over sheets with sticky dismiss bars instead of nested dialogs.
4. **Status = colour + shape:** Vacant leaf-green circle, In Talks marigold diamond, Finalized kumkum seal, Completed/Cancelled grey square — readable by colour-blind staff and under bright canopies.
5. **Universal Dietary Language:**
   * Pure Vegetarian: green dot (`--color-diet-veg`, alias of `--status-vacant`)
   * Non-Vegetarian: red triangle (`--color-diet-nonveg`, alias of `--status-booked`)
   * Jain (no onion/garlic/root vegetables): amber leaf (`--color-diet-jain`)

---

## 8. End-to-End User Journeys & Workflow Diagrams

### 8.1 Flow 1: Client Inquiry $\rightarrow$ Calendar Check $\rightarrow$ Intake Form

```mermaid
sequenceDiagram
    autonumber
    actor Customer as Event Host (Rajesh)
    actor Chef as Head Chef Anand
    participant App as CHEF-OS PWA
    participant DB as Supabase DB

    Customer->>Chef: Calls: "Are you free Dec 12 to 14 for wedding catering in Jaipur?"
    Chef->>App: Opens App -> Taps "Calendar"
    App-->>Chef: Shows Dec 2026: Dec 12, 13, 14 marked GREEN (VACANT)
    Chef->>App: Drags across Dec 12-14 -> Taps "Book (In Talks)"
    App-->>Chef: Opens Customer Intake Wizard
    Chef->>Customer: "Dates are available! Let me take down your details."
    Chef->>App: Inputs Name, Mobile (+WhatsApp), Jaipur Venue, 800 Guests, Gujarati/Hindi
    App->>DB: Stores Event as "in_talks", blocks dates with Amber badge
    App-->>Chef: Dates protected against duplicate inquiries
```

### 8.2 Flow 2: Multi-Date Menu $\rightarrow$ AI Calculation $\rightarrow$ WhatsApp to Customer

```mermaid
sequenceDiagram
    autonumber
    actor Chef as Head Chef Anand
    participant App as CHEF-OS PWA
    participant AI as AI Scaling Engine
    participant WA as WhatsApp Cloud API
    actor Customer as Event Host (Rajesh)

    Chef->>App: Opens "Menu Planner" for Dec 12-14 Event
    App-->>Chef: Shows Date Tabs: [Dec 12] [Dec 13] [Dec 14]
    Chef->>App: Selects dishes for Dec 12 Dinner, Dec 13 Lunch, Dec 13 Dinner
    Chef->>App: Taps "Calculate All Ingredients & Send to Customer"
    App->>AI: Consolidates sessions, eliminates duplicates, applies yield & wastage
    AI-->>App: Consolidated Shopping List grouped into Produce, Dairy, Grains, Spices
    App->>WA: Dispatches localized WhatsApp grocery list to Customer (+91 98201XXXXX)
    WA-->>Customer: Customer receives complete ingredient breakdown with purchasing advice
    Customer-->>Chef: Replies on WhatsApp: "List received, purchasing starts tomorrow!"
```

### 8.3 Flow 3: 48-Hour Chef Reminder & Macro Route Guidance

```mermaid
sequenceDiagram
    autonumber
    participant Cron as 48-Hour Cron Engine
    participant Router as Highway Corridor Engine
    participant WA as WhatsApp API
    actor Chef as Head Chef Anand

    Cron->>Cron: Checks: Event starting in 48 Hours? (Yes: Dec 12 Jaipur Event)
    Cron->>Router: Query optimal commercial highway corridor for Jaipur Venue
    Router-->>Cron: "Take NH48 via Kotputli Bypass — avoid interior Phulera rural roads"
    Cron->>WA: Sends 48h Reminder + Route Guidance + 1-Tap Google Maps Link
    WA-->>Chef: Chef receives WhatsApp alert & route instructions
    Chef->>Chef: Forwards route corridor to transport van driver; prep crew reports on time
```

---

## 9. Technical Architecture & Technology Stack

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                           CHEF-OS SYSTEM TOPOLOGY                               │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│   CLIENT APPLICATION TIER (Next.js 15 PWA - React 19)                           │
│   ┌─────────────────────────────────────────────────────────────────────────┐   │
│   │ • Next.js App Router (SSR + Server Components)                          │   │
│   │ • Tailwind CSS + Framer Motion/GSAP (Smooth mobile interactions)        │   │
│   │ • React Three Fiber (R3F) & Three.js (Optional 3D visualizer)           │   │
│   │ • IndexedDB + Serwist/Workbox (100% Offline-First Kitchen Caching)      │   │
│   │ • Web Speech API & HTML5 Audio (Multilingual Voice + Text-to-Speech)     │   │
│   └────────────────────────────────────┬────────────────────────────────────┘   │
│                                        │ HTTPS / WSS                            │
│                                        ▼                                        │
│   EDGE & APPLICATION TIER (Vercel Edge Functions & Server Actions)              │
│   ┌─────────────────────────────────────────────────────────────────────────┐   │
│   │ • Server Actions for Mutative Transactions                              │   │
│   │ • AI4Bharat IndicConformer ASR + Vercel AI SDK (Entity Extraction)      │   │
│   │ • WhatsApp Business API Gateway (Meta Graph Cloud API / Twilio)         │   │
│   │ • Google Maps Directions API (Highway Corridor Extraction)              │   │
│   └────────────────────────────────────┬────────────────────────────────────┘   │
│                                        │ Secure RLS Connection                  │
│                                        ▼                                        │
│   DATA & STORAGE TIER (Supabase Enterprise Platform)                            │
│   ┌─────────────────────────────────────────────────────────────────────────┐   │
│   │ • PostgreSQL 16 (Relational integrity, Cascading updates, Custom Types) │   │
│   │ • Row Level Security (Tenant isolation per Catering Business)           │   │
│   │ • Realtime WebSockets (Live procurement sync between market and kitchen)│   │
│   │ • Supabase Storage (High-res dish photos & ingredient thumbnail CDN)    │   │
│   │ • pg_cron + pg_net (5-minute sweep for 48-Hour Event Reminders)         │   │
│   └─────────────────────────────────────────────────────────────────────────┘   │
│                                                                                 │
└─────────────────────────────────────────────────────────────────────────────────┘
```

---

## 10. Data Domain Architecture & Logical Data Models

The CHEF-OS data platform manages multi-tenant catering operations across scheduling, customer intake, multi-date menus, and commercial procurement.

> **Implementation Note:** The single source of truth is the SQL in `supabase/migrations/`. The full DDL (13 tables, enums, exclusion constraint, indexes, triggers and Row Level Security) is in [Backend_Architecture.md §4](../architecture/Backend_Architecture.md#4-database-architecture), and the introspected Prisma models are in [§13](../architecture/Backend_Architecture.md#13-prisma-data-models-prismaschemaprisma).

### 10.1 Logical Entity Relationship Overview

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

**Calendar rule:** a chef's day is derived from `events` and `chef_time_off`. A date is **vacant** when no event or time-off covers it; otherwise it shows the covering event's `booking_phase`. There is no per-date calendar table to keep in sync.

### 10.2 Domain Entity Responsibilities

Every table except `organizations` carries `organization_id`, which Row Level Security uses for tenant isolation.

| Entity | Domain Role | Key Attributes & Constraints | Lifecycle / State Machine |
|---|---|---|---|
| **`organizations`** | Catering business tenant | `business_name`, `phone_number`, `base_latitude/longitude` (route origin), `timezone` | Root tenant. |
| **`staff_members`** | Owners, chefs, market runners | `auth_user_id`, `full_name`, `phone_number`, `role` (`business_owner` / `head_chef` / `procurement_runner` / `read_only_staff`) | Role drives permissions; head chefs are assigned to events and receive route reminders. |
| **`chef_time_off`** | Personal unavailability | `chef_id`, `start_date`, `end_date`, `reason` | Shown as unavailable on the calendar. |
| **`customers`** | Banquet hosts & wedding clients | `full_name`, `phone_number` (E.164, unique per org), `alternate_phone`, `preferred_languages` | First language sets the WhatsApp message language. |
| **`events`** | Multi-day catering bookings (the calendar) | `customer_id`, `assigned_chef_id`, `start_date`, `end_date`, `reporting_time`, `booking_phase`, `hold_expires_at`, venue + GPS, `macro_route_corridor` | `in_talks` → `finalized` → `completed`, or `cancelled`. Finalized events cannot overlap for the same chef. |
| **`event_meal_sessions`** | Meal services per date | `event_id`, `session_date`, `session_type`, `label`, `expected_adults`, `expected_children` | One row per date + meal (Breakfast, Lunch, High Tea, Dinner, Midnight Counter). |
| **`dishes`** | Recipe catalog | `name`, `course_category`, `dietary_type`, `base_serving_benchmark` (default 100) | Course category drives buffet cannibalization scaling. |
| **`ingredients`** | Raw materials & staples | `canonical_name`, `vernacular_names`, `yield_factor`, `wastage_percentage`, `commercial_pack_type/size` | Basis for raw-weight scaling and pack rounding. |
| **`dish_ingredients`** | Recipe bill of materials | `dish_id`, `ingredient_id`, `base_quantity`, `unit` | Quantities are per `base_serving_benchmark` guests. |
| **`session_menu_items`** | Dishes chosen for a session | `session_id`, `dish_id`, `custom_serving_override` | The menu for each session. |
| **`scheduled_reminders`** | 48-hour reminder queue & dispatch log | `event_id`, `scheduled_for`, `status`, `attempts`, `whatsapp_message_id` | `pending` → `processing` → `sent` → `delivered` / `read`; retries, then `dead_letter`. Created by a trigger when an event is finalized; swept every 5 minutes. |
| **`vendors`** | Wholesale suppliers | `vendor_name`, `specialty_category`, `phone_number` | Segregated procurement (Mandi, Kirana, Dairy, Meat). |
| **`grocery_checklists`** | Shared procurement checklist | `event_id`, `ingredient_id`, quantities, `is_purchased`, `updated_at` | Real-time, offline-capable; last write wins on `updated_at`. |

---

## 11. Functional API & Server Action Specifications

All mutations are Server Actions (`'use server'`) validated with Zod. The organization is always taken from the signed-in user's session, never from client input.

> **Implementation Note:** Source code, Zod schemas and the WhatsApp webhook are in [Backend_Architecture.md §14](../architecture/Backend_Architecture.md#14-server-action-contracts--validation) and [§15](../architecture/Backend_Architecture.md#15-meta-whatsapp-webhook--inbound-handler).

### 11.1 Functional Operation Contracts

#### 1. `checkAndHoldCalendarDates` (Feature 1: Availability Engine)
* **Functional Scope:** Checks the chef's date range. A `finalized` overlap blocks the request and returns the colliding event. Overlapping `in_talks` holds are allowed but returned as warnings. Creates the event as `in_talks` (72-hour hold) or `finalized` (business owner only). The database exclusion constraint is the final guarantee against double-booking.
* **Input Parameters:** `customerId: UUID`, `assignedChefId: UUID`, `eventName: string`, `startDate: YYYY-MM-DD`, `endDate: YYYY-MM-DD` (≥ start), `reportingTime: HH:MM` (default 06:00), `totalGuestCount: number`, `venueAddress: string`, `bookingPhase: 'in_talks' | 'finalized'`.
* **Output Payload:** `{ success: true, eventId: UUID, tentativeOverlaps: { eventName, startDate }[] }` or `{ success: false, error: string, conflictDetails?: { eventName, startDate, endDate } }`.

#### 2. `registerCustomerIntake` (Feature 2: Banquet Guestbook Ledger)
* **Functional Scope:** Upserts the customer by phone number, then calls the same availability check as contract 1 and creates the event with one meal session per date. The 48-hour reminder is created by the database when the event becomes `finalized`.
* **Input Parameters:** `customer: { fullName, phoneNumber (E.164), alternatePhone?, preferredLanguages[] }`, `event: { eventName, eventType, startDate, endDate, reportingTime, assignedChefId, totalGuestCount (> 0), venueAddress, venueLandmark, venueLatitude?, venueLongitude?, bookingPhase }`.
* **Output Payload:** `{ success: boolean, customerId?: UUID, eventId?: UUID, error?: string, conflictDetails? }`.

#### 3. `saveSessionMenuDishes` (Feature 3: Multi-Date Menu Plater)
* **Functional Scope:** Replaces the dish list of one meal session and validates course balance.
* **Input Parameters:** `eventId: UUID`, `sessionId: UUID`, `dishIds: UUID[]`.
* **Output Payload:** `{ success: boolean, totalDishesSelected: number }`.

#### 4. `calculateAndDispatchIngredients` (Feature 4: AI Scaling & Customer WhatsApp)
* **Functional Scope:** Aggregates ingredients across all sessions, applies cannibalization ($\gamma$), yield, wastage and safety buffer, rounds up to whole commercial packs, formats the message in the customer's first preferred language and sends it via the Meta WhatsApp Cloud API. Uses the same pure calculator as the live KOT.
* **Input Parameters:** `eventId: UUID`.
* **Output Payload:** `{ success: boolean, aggregatedItemCount: number, whatsappMessageId?: string, error?: string }`.

#### 5. `trigger48HourTravelGuidance` (Feature 5: Chef Route Reminder)
* **Functional Scope:** Normally automatic: pg_cron runs every 5 minutes and the `process-reminders` Edge Function sends every reminder whose `scheduled_for` (event start − 48 h, organization timezone) has passed. It computes the highway corridor from the organization's base location to the venue, caches it on the event and sends the chef a WhatsApp reminder with a Google Maps link. This Server Action runs the same steps on demand for testing.
* **Input Parameters:** `eventId: UUID`.
* **Output Payload:** `{ success: boolean, highwayCorridor: string, mapsDeepLink: string | null, sentAt: string }`.

---

## 12. Security, Performance SLAs & Core Web Vitals

1. **Multi-Tenant Data Isolation:** Row Level Security (RLS) policies prevent competitor caterers from accessing private client contact numbers, agreed event dates, or proprietary recipe ratios.
2. **Core Web Vitals SLAs:**
   * **First Contentful Paint (FCP):** $< 0.8\text{ seconds}$ on 4G Android mobile devices.
   * **Calendar & Calculation Latency:** $< 100\text{ ms}$ for 7-day multi-session events with 60+ dishes.
   * **Offline Cold Start:** $< 1.2\text{ seconds}$ from Service Worker cache storage.
   * **WhatsApp Delivery Latency:** Message delivered to client phone within $< 5\text{ seconds}$ of 1-tap trigger.

---

## 13. Edge Cases, Kitchen Hazards & Exception Workflows

| Real-World Scenario | Impact | System Defense & Mitigation Strategy |
|---|---|---|
| **Attempted Double-Booking** | Two customers want the same auspicious wedding date. | System checks calendar: if date is `finalized`, booking is blocked with alert. If `in_talks`, system alerts chef of existing tentative hold with expiration timestamp. |
| **Sudden Headcount Surge (+30%)** | 1,000 guests arrive instead of 750. | **"Emergency +20% Kitchen Booster" Button:** 1-tap recalculation creates an immediate supplemental procurement list for quick-cook buffer dishes (Jeera Rice, Dal Tadka, Paneer Bhurji) that take $< 30$ mins. |
| **Inaccurate Highway Navigation** | Standard GPS guides transport truck onto broken rural dirt road. | **Macro Route Guidance Engine:** Forces routing along validated State/National highway corridors, explicitly advising the bypass town and warning against damaged rural shortcuts. |
| **Market Ingredient Shortage** | Key ingredient unavailable at wholesale mandi. | **Culinary Substitution Engine:** Suggests validated culinary alternatives (e.g. Tomato puree + curd blend if fresh tomato price spikes $3\times$). |
| **Dead Mobile Battery at Market** | Procurement runner's phone dies halfway through purchasing. | **Instant State Resumption:** All checklist state persists to cloud and local storage on every tick. Any staff member logging in on a secondary device immediately resumes the live shared checklist. |

---

## 14. Implementation Sprint Plan & Gherkin Acceptance Criteria

### 14.1 Phased Sprint Plan

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                        CHEF-OS DELIVERY SPRINT PLAN                             │
├───────────────┬─────────────────────────────────────────────────────────────────┤
│ [PHASE 1: MVP TOP PRIORITY CORE]                                                │
│ Sprint 1      │ Chef Calendar (Vacant / In Talks / Finalized), Conflict Guard   │
│ Sprint 2      │ Customer Intake Form (Name, Phone, Dates, Location, Language)   │
│ Sprint 3      │ Multi-Date & Multi-Session Menu Builder (Breakfast/Lunch/Dinner)│
│ Sprint 4      │ AI Ingredient Scaling & Automated Customer WhatsApp Dispatch    │
│ Sprint 5      │ 48-Hour Automated Chef Reminder & Macro Route Guidance Engine   │
├───────────────┼─────────────────────────────────────────────────────────────────┤
│ [PHASE 2: ADVANCED GA EXPANSION]                                                │
│ Sprint 6      │ Segregated Wholesale Vendor Routing (Mandi / Kirana / Dairy)    │
│ Sprint 7      │ Low-Literacy Kitchen UI (Audio Readout, Photos, 64px steppers)  │
│ Sprint 8      │ Offline-First PWA (IndexedDB Sync) + Profit Margin Simulator    │
└───────────────┴─────────────────────────────────────────────────────────────────┘
```

### 14.2 Gherkin BDD Acceptance Criteria

#### Scenario 1: Calendar Vacancy & Collision Prevention
```gherkin
Feature: Chef Availability Calendar
  As a Head Chef
  I want to see which dates are vacant and which are booked
  So that I never double-book dates or lose track of customer inquiries.

  Scenario: Prevent double booking a finalized date
    Given Chef Anand has a "finalized" booking for "Verma Wedding" on 15 Dec 2026
    When a user selects a date range including 15 Dec 2026 for Chef Anand
    Then the calendar must flag 15 Dec 2026 in RED with status "Finalized"
    And the "Onboard Customer" and "Save in Ledger" actions must be disabled for that range
    And a schedule collision dialog must appear: "Date is already booked for Verma Wedding"
    And if the request reaches the server anyway, it must be rejected and no event created.

  Scenario: Reschedule moves the reminder
    Given a finalized event on 20 Dec 2026 with reporting time 06:00 IST
    When the start date is changed to 22 Dec 2026
    Then the pending reminder must move to 06:00 IST on 20 Dec 2026.
```

#### Scenario 2: Multi-Date Ingredient Aggregation & Customer WhatsApp Delivery
```gherkin
Feature: Multi-Date AI Ingredient Aggregation and WhatsApp Delivery
  As a Caterer
  I want the system to combine ingredient needs across all event dates and send them to the customer
  So that the customer has an accurate grocery shopping list.

  Scenario: Aggregating ingredients across a 2-day wedding
    Given an event spanning 2 dates with 500 guests each day
    And onions are sold in 50 kg sacks
    And after yield, wastage and safety buffer, Day 1 Dinner needs 40 kg raw onions
    And after yield, wastage and safety buffer, Day 2 Lunch needs 25 kg raw onions
    When the user triggers "Calculate & Send to Customer via WhatsApp"
    Then the engine must show a single onion line with an exact quantity of 65 kg
    And the procurement quantity must be rounded up to "2 x 50kg Bora (100 kg)"
    And the message must be written in the customer's first preferred language
    And the WhatsApp Cloud API must accept the message within 5 seconds.
```

#### Scenario 3: 48-Hour Reminder with Shortest Macro Highway Route
```gherkin
Feature: 48-Hour Event Reminder and Route Corridor Guidance
  As an Executive Chef
  I want an automated reminder 2 days before my event with clear highway directions
  So that my kitchen transport arrives safely without getting lost in village roads.

  Scenario: Automated 48-hour trigger
    Given a finalized event on 20 Dec 2026 with a crew reporting time of 06:00 IST
    Then its reminder must be scheduled for 06:00 IST on 18 Dec 2026 (exactly 48 hours prior)
    And no reminder may be sent before that time
    When the system clock passes 06:00 IST on 18 Dec 2026
    Then the reminder must be dispatched to the Chef's WhatsApp within 5 minutes
    And the message must state the event name, location, and guest count
    And the message must include the Macro Route Guidance naming the key connecting highway and bypass town
    And a direct Google Maps link with the exact GPS coordinates must be attached.
```

---

## 15. End-User Operating Guides & Procedures

### 15.1 Quick-Start Guide for Banquet Managers & Caterers
1. **Check Availability:** Open the Calendar. Verify if dates are green (`vacant`).
2. **Onboard Customer:** Tap the vacant date range. Enter client name, mobile number, venue landmark, and expected headcount. Save as `in_talks` or `finalized`.
3. **Plan Menus by Date:** Tap into the event. Select dishes for each date and meal session (Lunch, Dinner, etc.).
4. **Send Ingredients to Customer:** Tap **"Send Ingredients to Customer via WhatsApp"**. The customer receives the consolidated grocery list in seconds.
5. **Relax on Logistics:** 48 hours before the crew reporting time on the first day, the Chef receives an automated reminder with the recommended highway corridor and 1-tap Google Maps navigation.


---

## 16. Project Folder & Repository Structure

This is the **canonical** layout; the Frontend and Backend architecture documents link here instead of keeping their own copies. It follows the Next.js 15 App Router conventions with a strict split between UI (`components/`), pure business logic (`services/`), server-only data access (`server/`, `lib/db.ts`) and the database (`supabase/`).

**Naming rules** (also in `CLAUDE.md`): files and folders are `kebab-case` (`calendar-grid.tsx`); React components are exported in `PascalCase` (`export function CalendarGrid`); hooks are `use-*.ts`; stores are `*-store.ts`; Server Actions are `camelCase` verb-noun functions in `*-actions.ts`; database tables are `snake_case`.

```text
e:/Chef/
├── .claude/                          # Claude Code project settings (launch.json; settings.local.json is gitignored)
├── .github/workflows/
│   ├── ci.yml                        # lint, type-check, prisma validate, tests
│   └── deploy.yml                    # Vercel preview & production, supabase db push
├── docs/
│   ├── prd/PRD.md                    # This document
│   ├── architecture/
│   │   ├── Frontend_Architecture.md  # Design system, components, state
│   │   └── Backend_Architecture.md   # Schema, RLS, jobs, integrations
│   └── design-research/
│       └── inspiration_site.html     # Offline benchmark capture
├── public/
│   ├── icons/                        # PWA & high-contrast kitchen icons
│   ├── sounds/                       # Optional recorded chimes (default sounds are synthesized)
│   └── manifest.json                 # PWA manifest
├── prisma/
│   └── schema.prisma                 # Introspected from the database (`prisma db pull`)
├── supabase/
│   ├── config.toml                   # Local Supabase CLI config
│   ├── migrations/                   # SOURCE OF TRUTH: schema, RLS, triggers, cron (SQL)
│   │   ├── 0001_core_schema.sql
│   │   ├── 0002_rls.sql
│   │   └── 0003_reminders.sql
│   ├── seed.sql                      # Demo organization, dishes, ingredients
│   └── functions/
│       ├── process-reminders/index.ts   # 48-hour route reminder dispatcher
│       └── _shared/                     # whatsapp.ts, maps.ts, messages.ts
├── src/
│   ├── middleware.ts                 # Refreshes Supabase session; guards (console) routes
│   ├── app/
│   │   ├── layout.tsx                # Root layout, fonts
│   │   ├── globals.css               # Design tokens, .kbtn, awning, paper textures
│   │   ├── (marketing)/              # Public, no login
│   │   │   ├── layout.tsx
│   │   │   └── page.tsx              # "/" — wedding booking landing & inquiry form
│   │   ├── (auth)/login/page.tsx     # Phone OTP login
│   │   ├── (console)/                # Signed-in chef & manager workspace
│   │   │   ├── layout.tsx            # Awning header + bottom nav (mobile)
│   │   │   ├── dashboard/page.tsx    # Today, urgent 48h alerts, mini calendar
│   │   │   ├── calendar/page.tsx     # Feature 1
│   │   │   ├── intake/page.tsx       # Feature 2 (?start=&end= prefill)
│   │   │   ├── planner/[eventId]/page.tsx  # Features 3 & 4 (+ loading.tsx)
│   │   │   └── travel/[eventId]/page.tsx   # Feature 5
│   │   └── api/
│   │       ├── webhooks/whatsapp/route.ts
│   │       ├── voice/transcribe/route.ts
│   │       └── pdf/kitchen-sheet/[eventId]/route.ts
│   ├── components/
│   │   ├── ui/                       # button-3d.tsx, paper-ticket.tsx, awning-header.tsx, modal-sheet.tsx, voice-mic-button.tsx
│   │   ├── booking/                  # Public landing: banana-leaf hero, estimator, inquiry form
│   │   ├── calendar/                 # availability-grid.tsx, event-popover.tsx, agenda-list.tsx, collision-alert.tsx
│   │   ├── intake/                   # guestbook-ledger.tsx, vernacular-selector.tsx, landmark-suggest.tsx
│   │   ├── planner/                  # culinary-board.tsx, dish-conveyor.tsx, session-tabs.tsx, live-kot.tsx
│   │   └── travel/                   # highway-corridor-pass.tsx, navigation-launcher.tsx
│   ├── hooks/                        # use-offline-sync.ts, use-realtime-checklist.ts, use-voice-recorder.ts, use-screen-wake-lock.ts
│   ├── lib/                          # Infrastructure (may do I/O)
│   │   ├── env.ts                    # Zod-validated environment variables
│   │   ├── db.ts                     # Prisma client singleton (server only)
│   │   ├── auth.ts                   # requireStaff() — reads JWT claims
│   │   ├── supabase/{client,server}.ts
│   │   ├── whatsapp.ts · maps.ts · ai4bharat.ts · gemini.ts
│   │   ├── sound.ts                  # Web Audio synthesized feedback
│   │   └── utils.ts                  # cn() and small helpers
│   ├── server/                       # Server-only code
│   │   ├── actions/                  # calendar-actions.ts, intake-actions.ts, menu-actions.ts, ingredient-actions.ts, travel-actions.ts
│   │   ├── schemas/                  # Zod input schemas
│   │   ├── mappers/                  # Prisma rows → domain types
│   │   └── pdf/                      # PDF document builders
│   ├── services/                     # Pure logic, no I/O, fully unit-tested
│   │   ├── ingredient-calculator.ts
│   │   ├── calendar-availability.ts  # derives vacant / in_talks / finalized per day
│   │   ├── whatsapp-message-builder.ts
│   │   └── route-corridor-extractor.ts
│   ├── stores/                       # Zustand: calendar-store.ts, planner-store.ts, offline-queue-store.ts
│   ├── types/                        # catering.ts (domain), database.ts (generated), whatsapp.ts
│   └── mocks/                        # mock-data.ts for demos & tests only
├── tests/
│   ├── unit/                         # services/* (calculator, availability, message builder)
│   ├── integration/                  # Server Actions + RLS against local Supabase
│   └── e2e/                          # Playwright, incl. Gherkin scenarios from §14
├── .env.example                      # Every variable from Backend_Architecture.md §11
├── CLAUDE.md
├── README.md
├── components.json                   # 21st.dev / shadcn config
├── next.config.mjs
├── package.json
├── postcss.config.mjs
├── tailwind.config.ts
└── tsconfig.json
```

### 16.1 Moving the current code into this layout

| Current location | Target location |
|---|---|
| `src/app/page.tsx` (tab switcher) + `src/app/book/page.tsx` | `src/app/(marketing)/page.tsx` and one route per console page under `src/app/(console)/` |
| `src/components/client/*` | `src/components/booking/*` |
| `src/lib/calculator.ts` | `src/services/ingredient-calculator.ts` + `src/services/whatsapp-message-builder.ts` |
| `src/lib/mock-data.ts` | `src/mocks/mock-data.ts` (replaced by `supabase/seed.sql` once the database is live) |
| `src/stores/chef-store.ts` | `calendar-store.ts`, `planner-store.ts` (UI state only; data comes from the server) |
| Collision check inside the calendar component | `src/services/calendar-availability.ts` + `checkAndHoldCalendarDates` |

---

## 17. High-Level System Architecture & System Boundaries

The CHEF-OS system architecture adopts a hybrid Serverless-Edge model optimized for ultra-low latency within India, resilience against rural 3G/4G network dropouts, and zero server maintenance overhead.

```
┌──────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                     CHEF-OS SYSTEM BOUNDARIES                                    │
├──────────────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                                  │
│   [ CHEF & MANAGER CLIENTS ]             [ CUSTOMER TOUCHPOINT ]         [ VENDOR TOUCHPOINT ]   │
│   • Mobile Android / iOS PWA             • WhatsApp Messenger App        • WhatsApp / Print PDF  │
│   • Desktop Chrome/Safari                • Zero App Installation Req     • Thermal KOT Receipts  │
│               │                                      ▲                              ▲            │
│               │ HTTPS / WSS                          │ HTTPS Webhook                │            │
│               ▼                                      │                              │            │
│   ┌──────────────────────────────────────────────────────────────────────────────────────────┐   │
│   │ NEXT.JS 15 APPLICATION TIER (Vercel Edge & Serverless Network)                           │   │
│   │                                                                                          │   │
│   │   ┌──────────────────────────┐   ┌──────────────────────────┐   ┌────────────────────┐   │   │
│   │   │ Server Actions (RPC)     │   │ Route Handlers (API)     │   │ Edge Middleware    │   │   │
│   │   │ • Calendar State Machine │   │ • WhatsApp Webhooks      │   │ • Auth Session Guard│   │   │
│   │   │ • Customer Intake Parser │   │ • Indic ASR Audio Stream │   │ • Tenant ID Header │   │   │
│   │   │ • Live KOT Aggregator    │   │ • Google Maps Proxy      │   │ • Rate Limiting    │   │   │
│   │   └─────────────┬────────────┘   └─────────────┬────────────┘   └────────────────────┘   │   │
│   └─────────────────┼──────────────────────────────┼─────────────────────────────────────────┘   │
│                     │                              │                                             │
│       PostgreSQL 16 │ Connection Pool (Port 6543)  │ Meta Graph API v20                          │
│                     ▼                              ▼                                             │
│   ┌───────────────────────────────────┐    ┌───────────────────────────────────┐                 │
│   │ SUPABASE ENTERPRISE DATABASE TIER │    │ THIRD-PARTY LOGISTICS INTEGRATIONS│                 │
│   │                                   │    │                                   │                 │
│   │ • Relational Tables (PostgreSQL)  │    │ • Meta WhatsApp Cloud API         │                 │
│   │ • Multi-Tenant Row Level Security │    │   (Verified High-Priority Alerts) │                 │
│   │ • Realtime WebSocket Engine       │    │ • Google Maps Directions API      │                 │
│   │ • pg_cron Automated Scheduler     │    │   (Macro Corridor Extractor)      │                 │
│   │ • Reminder claim-and-retry queue  │    │ • AI4Bharat IndicConformer        │                 │
│   │ • Supabase Storage (PDFs & Media) │    │   (Self-hosted / Bhashini API)    │                 │
│   └─────────────────┬─────────────────┘    └───────────────────────────────────┘                 │
│                     │                                                                            │
│                     │ Cron Trigger (every 5 min)                                                 │
│                     ▼                                                                            │
│   ┌───────────────────────────────────┐                                                          │
│   │ BACKGROUND WORKER TIER            │                                                          │
│   │ (Supabase Deno Edge Functions)    │                                                          │
│   │                                   │                                                          │
│   │ • `process-reminders`             │                                                          │
│   │   Scans events starting in 48 hrs,│                                                          │
│   │   extracts highway route corridor,│                                                          │
│   │   dispatches route reminder.      │                                                          │
│   └───────────────────────────────────┘                                                          │
│                                                                                                  │
└──────────────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 18. Consolidated Master Technology Stack

| Layer | Component | Chosen Technology | Version | Justification & Architectural Role |
|---|---|---|---|---|
| **Frontend Framework** | Web Application Core | **Next.js (App Router)** | `15.1.x` | Server Components reduce client bundle size; Server Actions eliminate boilerplate REST controllers; optimal Core Web Vitals. |
| **UI Library** | Component Architecture | **React** | `19.0.x` | Built-in React Compiler eliminates manual `useMemo`/`useCallback`; `useActionState` and `useOptimistic` simplify kitchen state. |
| **Language** | Type Safety | **TypeScript** | `5.7.x` | Strict mode enabled (`strict: true`, `noImplicitAny: true`); end-to-end type safety between database, server actions, and UI. |
| **Styling** | Utility CSS | **Tailwind CSS** | `3.4.x` (v4 upgrade planned) | Utility classes mapped to the semantic design tokens (surface, line, text, brand, status) in `globals.css` via `tailwind.config.ts`. |
| **Component Primitives** | UI Building Blocks | **21st.dev Primitives** | Latest | Production-grade tactile components, physical 3D button animations (`.kbtn`), spring-physics drawer sheets, and audio feedback. |
| **Animation Engine** | Tactile Transitions | **Framer Motion + GSAP** | `11.x` / `3.12.x`| Framer Motion for layout transitions and sheet gestures; GSAP for complex timelines (e.g. food plating drops, receipt tearing). |
| **3D Engine (Phase 2)**| Buffet Visualizer | **Three.js + React Three Fiber**| `0.170.x` / `8.x`| Lightweight interactive 3D layout of banquet thalis and chafing dishes with WebGL hardware acceleration. |
| **Primary Database** | Relational Persistence | **Supabase PostgreSQL** | `16.x` | ACID compliance, JSONB support for recipe specifications, and native support for India data residency (`ap-south-1`). |
| **Security & Isolation**| Multi-Tenancy | **Row Level Security (RLS)**| Native PG | Hardware-enforced isolation ensuring caterers cannot view competitor bookings, client numbers, or proprietary recipes. |
| **Schema & ORM** | Database Mapping | **SQL migrations + Prisma ORM** | `6.1.x` | Supabase SQL migrations are the source of truth (RLS, exclusion constraint, triggers); Prisma client is introspected with `prisma db pull` for type-safe server queries. |
| **Authentication** | User Verification | **Supabase Auth (Phone OTP)**| Native | Instant passwordless authentication via SMS WhatsApp OTP tailored for Indian chefs who do not operate via work email. |
| **ASR (Voice-to-Text)**| Speech Recognition | **AI4Bharat IndicConformer** | Open-source | Superior accuracy for accented Indian English, Hindi, Telugu, Tamil, and Gujarati over generic Whisper baselines. |
| **Entity Extraction** | Menu & Intake Parsing | **Vercel AI SDK + Gemini 2.0 Flash**| `4.x` | Sub-second extraction of dish names, dates, and headcounts from raw vernacular voice transcripts. |
| **Messaging Gateway** | Customer Delivery | **Meta WhatsApp Cloud API** | `v20.0` | Official Graph API integration for zero-cost delivery of ingredient lists directly to customer smartphones. |
| **Geospatial & Routes**| Travel Guidance | **Google Maps Directions API**| v3 | Macro highway extraction filtering turn-by-turn clutter down to key national corridors and bypass towns. |
| **Job Scheduling** | 48-Hour Reminders | **pg_cron + pg_net** | Native PG | 5-minute sweep calls an Edge Function that claims due reminders (`FOR UPDATE SKIP LOCKED`) with retries — no Redis/BullMQ. |
| **Background Execution**| Async Workers | **Supabase Edge Functions**| Deno 2.x | Serverless functions executing cron jobs without Vercel's 10-second timeout constraints. |
| **Offline Storage** | Kitchen Cache | **Dexie.js (IndexedDB)** | `4.x` | Complete client-side database mirroring for seamless menu planning and grocery auditing without active internet. |
| **Service Worker** | PWA Caching | **Serwist** | `9.x` | Modern TypeScript-first Workbox replacement for stale-while-revalidate caching of assets and offline routes. |
| **Document Rendering** | Thermal Sheets & Proposals| **@react-pdf/renderer** | `4.x` | High-fidelity vector generation of thermal KOT receipts and client-facing branded PDF catering proposals. |

---

## 19. Infrastructure, Hosting & Network Topology

### 19.1 Cloud Hosting Topology
1. **Frontend & Application Tier:** Hosted on **Vercel Enterprise Edge Network**. Static assets and Server Components are automatically geo-routed to edge nodes in Mumbai (`bom1`) and Delhi (`del1`), achieving sub-40ms Time-to-First-Byte (TTFB) across the Indian subcontinent.
2. **Database & Storage Tier:** Hosted on **Supabase Managed Cloud** in AWS Region `ap-south-1` (Mumbai). This guarantees compliance with Indian data sovereignty standards and minimizes database round-trip latency to $< 12\text{ ms}$ from Vercel compute nodes.
3. **Blob & Document Storage:** Backed by **Supabase Storage (S3 compatible)** with CDN edge caching for dish reference photos and generated PDF client proposals.

### 19.2 Resilience & Network Reliability
* **Automatic Failover:** Supabase managed high-availability with automated daily WAL-G backups and 7-day point-in-time recovery (PITR).
* **Connection Pooling:** Supabase built-in Supavisor connection pooling operating in Transaction Mode on port `6543`, supporting up to 10,000 concurrent client connections without database resource starvation.
* **DDoS & Web Application Firewall:** Vercel edge firewall with automated DDoS mitigation, rate-limiting on sensitive endpoints (e.g. Phone OTP requests max 3 per minute per IP), and TLS 1.3 encryption.

---

## 20. CI/CD Pipeline, Quality Gates & Deployment Automation

### 20.1 Continuous Integration Workflow (`.github/workflows/ci.yml`)
Every pull request targeting `master` or `main` automatically triggers a rigorous multi-stage verification matrix:

```yaml
name: CHEF-OS Quality Gates & Verification

on:
  push:
    branches: [ master, main ]
  pull_request:
    branches: [ master, main ]

jobs:
  verify:
    name: Code Quality & Type Safety
    runs-on: ubuntu-latest
    steps:
      - name: Checkout Repository
        uses: actions/checkout@v4

      - name: Setup Node.js 20.x
        uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: 'npm'

      - name: Install Dependencies
        run: npm ci

      - name: Run ESLint
        run: npm run lint

      - name: Validate TypeScript Strict Types
        run: npm run type-check

      - name: Validate Prisma Schema
        run: npx prisma validate

      - name: Execute Mathematical & Unit Test Suites
        run: npm run test:unit

      - name: Execute BDD Acceptance Scenarios
        run: npm run test:bdd
```

> `package.json` must define the scripts this workflow calls: `type-check` (`tsc --noEmit`), `test:unit` (Vitest on `tests/unit`) and `test:bdd` (Playwright on `tests/e2e`). They do not exist yet.

### 20.2 Deployment Pipeline & Release Stages
1. **Preview Deployments (Ephemeral):** Every PR triggers a unique Vercel preview deployment URL with isolated Supabase preview branch schemas, enabling UX validation of the artisanal theme and mobile responsive behavior before merging.
2. **Production Release:** Merging into `master` initiates the automated production release:
   * Prisma migrations are executed against the production database using `prisma migrate deploy`.
   * Production Next.js build is compiled with standalone output optimization.
   * Zero-downtime deployment rolls out across global edge nodes.
   * Sentry release tag is published to track post-deployment error telemetry.
