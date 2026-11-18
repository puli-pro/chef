# Product Requirements Document (PRD)

# Project: CHEF-OS (Automated Catering, Schedule & Ingredient Logistics Platform)

**Document Version:** 2.0.0 (Master Unified Specification)  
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
10. [Unified Production Database Schema (PostgreSQL DDL)](#10-unified-production-database-schema-postgresql-ddl)
11. [Server Actions & TypeScript Interface Contracts](#11-server-actions--typescript-interface-contracts)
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

* **`VACANT` (Available - Solid Green):** Date is free. Shows badge: *"Vacant & Ready to Book"*. Clicking or dragging across dates opens the Customer Intake Wizard with dates pre-filled.
* **`IN_TALKS` (Tentative Hold - Amber):** A customer has inquired, but advance payment or menu selection is pending. Displays customer name and hold timer (default: 72 hours). Emits warning if another inquiry is attempted: *"Conflict: Tentative inquiry already exists for Rajesh Patel."*
* **`FINALIZED` (Confirmed Booking - Solid Red):** Advance received and contract confirmed. The date is locked. Double-booking is strictly prevented by application logic and database unique constraints.
* **`COMPLETED` / `CANCELLED` (Muted Grey):** Archived for reporting and client history.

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
* $S_m$ = Service Mode Factor: $1.15$ for Buffet (self-service load factor), $1.00$ for Plated Thali.

### 6.2 Raw Ingredient Requirement Model ($Q_{\text{raw}}$)
For each ingredient $i$ in dish $d$:

$$Q_{\text{raw}}(i, d) = P_{\text{eff}}(d) \times \text{BaseQty}(i, d) \times \left(\frac{1}{Y_i}\right) \times (1 + W_i) \times (1 + B_{\text{event}})$$

* $\text{BaseQty}(i, d)$: Base quantity per standard portion (calibrated per 10-person benchmark).
* $Y_i$: **Yield Factor** (Cooked vs raw ratio: e.g., Rice yields $2.8\times$; Spinach wilts to $0.28\times$).
* $W_i$: **Trimming & Peeling Wastage** (e.g., $12\%$ for unpeeled onions; $35\%$ for cauliflower stalks).
* $B_{\text{event}}$: **Event Safety Buffer** ($5\%$ standard, $10\%$ for weddings, $15\%$ for open feasts).

### 6.3 Commercial Pack-Size Quantization
The engine rounds raw decimal requirements into standard wholesale pack units:
* Grains/Flour/Sugar: Rounded UP to nearest $25\text{ kg}$ or $50\text{ kg}$ sack if $Q > 20\text{ kg}$.
* Cooking Oil: Rounded UP to nearest $15\text{ L}$ commercial tin.
* Premium Spices (Cardamom, Saffron): Rounded to $50\text{ g}$ or $100\text{ g}$ sealed pouches.

---

## 7. Chef-Centric UX/UI Architecture & Design System

```
┌────────────────────────────────────────────────────────────────────────┐
│                        CHEF-OS DESIGN SYSTEM                           │
├───────────────────┬────────────────────┬───────────────────────────────┤
│ COLOR SYSTEM      │ TYPOGRAPHY         │ INTERACTION TARGETS           │
├───────────────────┼────────────────────┼───────────────────────────────┤
│ • Slate Canvas:   │ • Display: Inter   │ • Minimum Touch Target: 48px  │
│   #0F172A         │ • Numerics: Jet-   │ • Stepper Controls: 64x64px   │
│ • Accent Amber:   │   Brains Mono      │ • High-Contrast Ratio:        │
│   #F97316         │   (Tabular digits) │   WCAG AAA (7:1 Contrast)     │
│ • Vacant: #16A34A │ • Size Scale:      │ • Persistent Screen Lock:     │
│ • Booked: #DC2626 │   Body min 18px    │   HTML5 WakeLock API          │
└───────────────────┴────────────────────┴───────────────────────────────┘
```

1. **Greasy-Finger Touch Targets:** Minimum button target $\ge 48\text{ px} \times 48\text{ px}$; primary steppers $\ge 64\text{ px} \times 64\text{ px}$.
2. **Glanceable Monospace Numbers:** Monospaced tabular figures (`JetBrains Mono`) legible from 3 feet away on a prep counter.
3. **No-Modal Cooking Mode:** Slide-over sheets with sticky top dismiss bars prevent getting stuck in nested dialogs.
4. **Universal Color Language:**
   * Pure Vegetarian: Solid Green dot (`#16A34A`)
   * Non-Vegetarian: Solid Red triangle (`#DC2626`)
   * Jain (No onion/garlic): Amber leaf (`#CA8A04`)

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
    App->>DB: Stores Event as "IN_TALKS", blocks dates with Amber badge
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
│   │ • Tailwind CSS v4 + Motion/GSAP (Smooth mobile interactions)            │   │
│   │ • React Three Fiber (R3F) & Three.js (Optional 3D visualizer)           │   │
│   │ • IndexedDB + Serwist/Workbox (100% Offline-First Kitchen Caching)      │   │
│   │ • Web Speech API & HTML5 Audio (Multilingual Voice + Text-to-Speech)     │   │
│   └────────────────────────────────────┬────────────────────────────────────┘   │
│                                        │ HTTPS / WSS / gRPC                     │
│                                        ▼                                        │
│   EDGE & APPLICATION TIER (Vercel Edge Functions & Server Actions)              │
│   ┌─────────────────────────────────────────────────────────────────────────┐   │
│   │ • Server Actions for Mutative Transactions                              │   │
│   │ • Vercel AI SDK (Whisper Voice Transcription & Entity Extraction)       │   │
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
│   │ • pg_cron Extension (48-Hour Event Reminder Scheduler)                  │   │
│   └─────────────────────────────────────────────────────────────────────────┘   │
│                                                                                 │
└─────────────────────────────────────────────────────────────────────────────────┘
```

---

## 10. Unified Production Database Schema (PostgreSQL DDL)

```sql
-- Enable Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Enum Definitions
CREATE TYPE booking_phase_enum AS ENUM ('vacant', 'in_talks', 'finalized', 'completed', 'cancelled');
CREATE TYPE service_mode_enum AS ENUM ('buffet_self_service', 'plated_thali', 'live_food_counters');
CREATE TYPE meal_session_type_enum AS ENUM ('breakfast', 'lunch', 'high_tea_snacks', 'dinner', 'midnight_counter');
CREATE TYPE ingredient_category_enum AS ENUM ('produce_vegetables', 'dry_groceries_grains', 'dairy_cold_storage', 'meat_seafood', 'spices_condiments', 'oils_fats', 'packaging_gas');
CREATE TYPE unit_type_enum AS ENUM ('kg', 'g', 'liter', 'ml', 'piece', 'bunch', 'packet', 'tin_15l', 'sack_25kg', 'sack_50kg', 'cylinder_19kg');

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

-- 11. Market Vendors (Phase 2 Vendor Routing)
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

-- Enable Row Level Security (RLS)
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE chefs ENABLE ROW LEVEL SECURITY;
ALTER TABLE chef_calendar_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE event_meal_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE vendors ENABLE ROW LEVEL SECURITY;
ALTER TABLE grocery_checklists ENABLE ROW LEVEL SECURITY;

-- Tenant Isolation Policies
CREATE POLICY org_isolation_events ON events
    FOR ALL USING (organization_id = (auth.jwt() ->> 'organization_id')::uuid);

CREATE POLICY org_isolation_calendar ON chef_calendar_schedules
    FOR ALL USING (chef_id IN (SELECT id FROM chefs WHERE organization_id = (auth.jwt() ->> 'organization_id')::uuid));
```

---

## 11. Server Actions & TypeScript Interface Contracts

```typescript
// types/catering.ts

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
// server/actions/calculate-and-dispatch-customer.ts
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
| **Attempted Double-Booking** | Two customers want the same auspicious wedding date. | System checks calendar: if date is `FINALIZED`, booking is blocked with alert. If `IN_TALKS`, system alerts chef of existing tentative hold with expiration timestamp. |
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
    Given Chef Anand has a "FINALIZED" booking for "Verma Wedding" on 15 Dec 2026
    When a user attempts to create a new event intake including 15 Dec 2026
    Then the calendar must flag 15 Dec 2026 in RED with status "FINALIZED"
    And the system must disable the "Confirm Dates" button
    And a schedule collision dialog must appear: "Date is already booked for Verma Wedding".
```

#### Scenario 2: Multi-Date Ingredient Aggregation & Customer WhatsApp Delivery
```gherkin
Feature: Multi-Date AI Ingredient Aggregation and WhatsApp Delivery
  As a Caterer
  I want the system to combine ingredient needs across all event dates and send them to the customer
  So that the customer has an accurate grocery shopping list.

  Scenario: Aggregating ingredients across a 2-day wedding
    Given an event spanning 2 dates with 500 guests each day
    And Day 1 Dinner includes "Shahi Paneer" requiring 40 kg onions
    And Day 2 Lunch includes "Dal Makhani" requiring 25 kg onions
    When the user triggers "Calculate & Send to Customer via WhatsApp"
    Then the AI engine must consolidate the onion demand into a single line item of "65 kg Onions"
    And the system must format the message in the customer's preferred language
    And the WhatsApp message must be delivered to the customer's phone number within 5 seconds.
```

#### Scenario 3: 48-Hour Reminder with Shortest Macro Highway Route
```gherkin
Feature: 48-Hour Event Reminder and Route Corridor Guidance
  As an Executive Chef
  I want an automated reminder 2 days before my event with clear highway directions
  So that my kitchen transport arrives safely without getting lost in village roads.

  Scenario: Automated 48-hour trigger
    Given a confirmed event scheduled to start at 06:00 on 20 Dec 2026
    When the system clock strikes 06:00 on 18 Dec 2026 (exactly 48 hours prior)
    Then an automated reminder notification must be dispatched to the Chef's WhatsApp
    And the message must state the event name, location, and guest count
    And the message must include the Macro Route Guidance naming the key connecting highway and bypass town
    And a direct Google Maps link with the exact GPS coordinates must be attached.
```

---

## 15. End-User Operating Guides & Procedures

### 15.1 Quick-Start Guide for Banquet Managers & Caterers
1. **Check Availability:** Open the Calendar. Verify if dates are green (`VACANT`).
2. **Onboard Customer:** Tap the vacant date range. Enter client name, mobile number, venue landmark, and expected headcount. Save as `IN_TALKS` or `FINALIZED`.
3. **Plan Menus by Date:** Tap into the event. Select dishes for each date and meal session (Lunch, Dinner, etc.).
4. **Send Ingredients to Customer:** Tap **"Send Ingredients to Customer via WhatsApp"**. The customer receives the consolidated grocery list in seconds.
5. **Relax on Logistics:** 48 hours before the event, the Chef receives an automated reminder with the recommended highway corridor and 1-tap Google Maps navigation.


---

## 16. Project Folder & Repository Structure

The CHEF-OS repository adheres to the Next.js 15 App Router standard, integrated with modular architecture rules, Claude Code developer automation conventions (as documented in `.claude/` and `CLAUDE.md`), and strict separation of presentation, business logic, and database access.

```text
e:/Chef/
├── .claude/                                  # Claude Code configuration & agent definitions
│   ├── hooks/                                # Deterministic lifecycle scripts
│   │   ├── PostToolUse.sh                    # Auto-commits or validates after edits
│   │   ├── SessionStart.sh                   # Ingests project context on agent startup
│   │   └── PreCompact.sh                     # Serializes active state before context compaction
│   ├── commands/                             # Project-level slash commands
│   │   ├── ship.md                           # Lint, type-check, test, and release command
│   │   └── review.md                         # Code review and security inspection prompt
│   ├── skills/                               # Canonical tool-invokable agent skills
│   │   ├── ingredient-math/                  # Yield factor & cannibalization logic
│   │   │   └── SKILL.md
│   │   └── whatsapp-formatter/               # Vernacular grocery list templating
│   │       └── SKILL.md
│   ├── agents/                               # Specialized subagents with isolated context
│   │   ├── code-reviewer.md                  # PR diff and type safety reviewer
│   │   ├── security-auditor.md               # RLS policy and injection scanner
│   │   └── test-generator.md                 # Gherkin and Vitest suite builder
│   ├── rules/                                # Path-scoped engineering rules
│   │   ├── api-conventions.md                # Server Action & Zod validation rules
│   │   └── code-style.md                     # TypeScript strict & Tailwind conventions
│   ├── settings.json                         # Global permissions, model preferences, hooks
│   └── settings.local.json                   # Local developer overrides (gitignored)
├── .github/                                  # Continuous integration & automation
│   └── workflows/
│       ├── ci.yml                            # Lint, type-check, prisma validate, test
│       └── deploy.yml                        # Vercel preview & production release pipeline
├── docs/                                     # Canonical Product & Technical Documentation
│   ├── prd/
│   │   └── PRD.md                            # Master Unified Product Requirements Document
│   ├── architecture/
│   │   ├── Frontend_Architecture.md          # Artisanal UI/UX architecture & components
│   │   └── Backend_Architecture.md           # API design, database schemas, queues, voice
│   └── design-research/
│       └── inspiration_site.html             # Offline benchmark capture (Roll Call Shawarma Bar)
├── prisma/                                   # Prisma ORM schema & migrations
│   ├── schema.prisma                         # Declarative data models & relationships
│   └── migrations/                           # Incremental SQL migration history
├── public/                                   # Static assets, sound effects, PWA manifests
│   ├── sounds/                               # Kitchen auditory chimes & thuds
│   │   ├── acoustic-click.mp3
│   │   └── brass-bell-chime.mp3
│   ├── icons/                                # PWA masks & high-contrast kitchen icons
│   ├── fonts/                                # Clash Display & Cabinet Grotesk font files
│   └── manifest.json                         # Progressive Web App manifest
├── src/
│   ├── app/                                  # Next.js 15 App Router
│   │   ├── (auth)/                           # Unauthenticated routes (Phone OTP login)
│   │   │   └── login/
│   │   │       └── page.tsx
│   │   ├── (dashboard)/                      # Authenticated Chef & Manager workspace
│   │   │   ├── layout.tsx                    # Shared awning canopy, persistent bottom navigation
│   │   │   ├── page.tsx                      # Dashboard home: upcoming events & quick calendar
│   │   │   ├── calendar/                     # Feature 1: Tactile Availability Pegboard
│   │   │   │   └── page.tsx
│   │   │   ├── intake/                       # Feature 2: Banquet Guestbook Intake Ledger
│   │   │   │   └── page.tsx
│   │   │   ├── planner/                      # Feature 3 & 4: Multi-Date Plater & Live KOT
│   │   │   │   └── [eventId]/
│   │   │   │       ├── page.tsx
│   │   │   │       └── loading.tsx
│   │   │   └── travel/                       # Feature 5: 48-Hour Macro Highway Pass
│   │   │       └── [eventId]/
│   │   │           └── page.tsx
│   │   ├── api/                              # Route Handlers & Webhooks
│   │   │   ├── webhooks/
│   │   │   │   └── whatsapp/                 # Inbound Meta Cloud API WhatsApp webhooks
│   │   │   │       └── route.ts
│   │   │   └── voice/
│   │   │       └── transcribe/               # Indic ASR voice transcription route
│   │   │           └── route.ts
│   │   ├── globals.css                       # Tailwind v4 theme, awning scallops, .kbtn styles
│   │   └── layout.tsx                        # Root layout with font definitions & sound providers
│   ├── components/                           # Reusable UI & Domain Components
│   │   ├── ui/                               # Primitives (21st.dev inspired & custom 3D)
│   │   │   ├── button-3d.tsx                 # Tactile mechanical press button (.kbtn)
│   │   │   ├── paper-ticket.tsx              # Perforated KOT receipt card container
│   │   │   ├── awning-header.tsx             # Scalloped canopy restaurant border
│   │   │   ├── voice-mic-button.tsx          # Audio recording ripple mic button
│   │   │   └── modal-sheet.tsx               # Spring physics drawer for mobile
│   │   ├── calendar/                         # Calendar Domain Components
│   │   │   ├── availability-grid.tsx         # Month pegboard with vacant/talks/finalized chips
│   │   │   ├── date-range-picker.tsx         # Multi-date fluid connection visualizer
│   │   │   └── collision-alert-modal.tsx     # Double-booking guard warning dialog
│   │   ├── intake/                           # Customer Intake Domain Components
│   │   │   ├── ledger-form.tsx               # Parchment guestbook fields with validation
│   │   │   ├── vernacular-selector.tsx       # Language badge picker (Hi, Te, Ta, Gu, Mr)
│   │   │   └── landmark-suggest.tsx          # Google Maps venue landmark autocomplete
│   │   ├── planner/                          # Menu & Ingredient Domain Components
│   │   │   ├── culinary-board.tsx            # Interactive plating stage with dish tokens
│   │   │   ├── session-tabs.tsx              # Multi-date Breakfast/Lunch/Dinner switcher
│   │   │   ├── live-kot-ticket.tsx           # Pinned slip with live ingredient tally
│   │   │   └── dish-search-palette.tsx       # Fast fuzzy dish selector with dietary tags
│   │   └── travel/                           # Logistics & Routing Components
│   │       ├── highway-corridor-card.tsx     # Macro highway badge & bypass town highlight
│   │       └── navigation-launcher.tsx       # 1-tap Google Maps native navigation deep-link
│   ├── hooks/                                # Custom React 19 Hooks
│   │   ├── use-offline-sync.ts               # Dexie.js IndexedDB local mutation synchronizer
│   │   ├── use-audio-feedback.ts             # Kitchen sound effect triggers (clicks, bells)
│   │   ├── use-voice-recorder.ts             # MediaRecorder stream capture for Indic ASR
│   │   └── use-screen-wake-lock.ts           # Keeps chef's screen illuminated in the kitchen
│   ├── lib/                                  # Core infrastructure clients & utilities
│   │   ├── db.ts                             # Prisma client singleton with connection pooling
│   │   ├── supabase.ts                       # Supabase client (Client-side & Server-side RLS)
│   │   ├── whatsapp.ts                       # Meta WhatsApp Cloud API client wrapper
│   │   ├── maps.ts                           # Google Maps Directions & corridor extractor
│   │   ├── ai.ts                             # Vercel AI SDK & IndicConformer orchestrator
│   │   └── sound.ts                          # Web Audio API sound synthesis and playback
│   ├── server/                               # Server Actions (Mutative business logic)
│   │   ├── actions/
│   │   │   ├── calendar-actions.ts           # Check vacancies, hold dates, finalize bookings
│   │   │   ├── intake-actions.ts             # Create customers, register multi-date events
│   │   │   ├── menu-actions.ts               # Attach dishes to event sessions, scale quantities
│   │   │   ├── ingredient-actions.ts         # Multi-date ingredient calculation & WhatsApp dispatch
│   │   │   └── travel-actions.ts             # Compute highway corridors & trigger 48h reminders
│   │   └── schemas/                          # Zod runtime validation schemas
│   │       ├── intake-schema.ts
│   │       ├── menu-schema.ts
│   │       └── dispatch-schema.ts
│   ├── services/                             # Pure business logic engines (zero I/O dependencies)
│   │   ├── ingredient-calculator.ts          # Cannibalization and yield factor calculations
│   │   ├── route-corridor-extractor.ts       # Filters turn-by-turn into macro highway advice
│   │   └── whatsapp-message-builder.ts       # Multi-language grocery list markdown generator
│   ├── stores/                               # Client State Management (Zustand)
│   │   ├── calendar-store.ts                 # Selected dates, active filter, hover states
│   │   ├── planner-store.ts                  # Active session, selected dishes, live KOT preview
│   │   └── offline-queue-store.ts            # Pending IndexedDB actions to sync on reconnect
│   └── types/                                # Shared TypeScript interface declarations
│       ├── catering.ts                       # Event, Customer, Session, Dish data models
│       ├── ingredient.ts                     # Aggregation, Yield, Unit conversion contracts
│       └── whatsapp.ts                       # Meta Cloud API request/response payloads
├── supabase/                                 # Supabase local environment & Edge Functions
│   ├── config.toml                           # Local Supabase CLI configuration
│   ├── migrations/                           # SQL DDL migrations with RLS policies
│   └── functions/                            # Deno Edge Functions (background jobs)
│       └── process-reminders/                # pg_cron triggered 48h route reminder worker
│           └── index.ts
├── tests/                                    # Automated Verification Suites
│   ├── unit/                                 # Mathematical engine & scaling unit tests
│   │   └── ingredient-scaling.test.ts
│   ├── integration/                          # Server Action & Database RLS tests
│   │   ├── calendar-booking.test.ts
│   │   └── whatsapp-dispatch.test.ts
│   └── bdd/                                  # Gherkin scenario validation specs
│       └── features/
│           ├── calendar-collision.feature
│           └── multi-date-aggregation.feature
├── .env.example                              # Reference template of all required environment keys
├── .gitignore                                # Ignores secrets, node_modules, build outputs
├── CLAUDE.md                                 # High-priority coding conventions & project rules
├── components.json                           # 21st.dev / shadcn component configuration
├── next.config.ts                            # Next.js 15 config (PWA, image domains, headers)
├── package.json                              # Project dependencies, scripts, engine pins
├── postcss.config.mjs                        # PostCSS configuration for Tailwind v4
├── README.md                                 # Project overview, quick links, Git cheat sheet
├── tailwind.config.ts                        # Tailwind v4 color tokens & typography setup
└── tsconfig.json                             # TypeScript 5.6 strict compiler configuration
```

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
│   │ • pgmq Transactional Job Queue    │    │ • AI4Bharat IndicConformer        │                 │
│   │ • Supabase Storage (PDFs & Media) │    │   (Self-hosted / Bhashini API)    │                 │
│   └─────────────────┬─────────────────┘    └───────────────────────────────────┘                 │
│                     │                                                                            │
│                     │ Hourly Cron Trigger                                                        │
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
| **Language** | Type Safety | **TypeScript** | `5.6.x` | Strict mode enabled (`strict: true`, `noImplicitAny: true`); end-to-end type safety between database, server actions, and UI. |
| **Styling** | Utility CSS | **Tailwind CSS** | `v4.0.x` | Zero-runtime CSS engine with custom color variables for artisanal parchment, slate ink, and high-contrast status accents. |
| **Component Primitives** | UI Building Blocks | **21st.dev Primitives** | Latest | Production-grade tactile components, physical 3D button animations (`.kbtn`), spring-physics drawer sheets, and audio feedback. |
| **Animation Engine** | Tactile Transitions | **Framer Motion + GSAP** | `11.x` / `3.12.x`| Framer Motion for layout transitions and sheet gestures; GSAP for complex timelines (e.g. food plating drops, receipt tearing). |
| **3D Engine (Phase 2)**| Buffet Visualizer | **Three.js + React Three Fiber**| `0.170.x` / `8.x`| Lightweight interactive 3D layout of banquet thalis and chafing dishes with WebGL hardware acceleration. |
| **Primary Database** | Relational Persistence | **Supabase PostgreSQL** | `16.x` | ACID compliance, JSONB support for recipe specifications, and native support for India data residency (`ap-south-1`). |
| **Security & Isolation**| Multi-Tenancy | **Row Level Security (RLS)**| Native PG | Hardware-enforced isolation ensuring caterers cannot view competitor bookings, client numbers, or proprietary recipes. |
| **ORM & Schema** | Database Mapping | **Prisma ORM** | `6.1.x` | Declarative schema modeling, automatic migration generation, and type-safe query generation with connection pooling. |
| **Authentication** | User Verification | **Supabase Auth (Phone OTP)**| Native | Instant passwordless authentication via SMS WhatsApp OTP tailored for Indian chefs who do not operate via work email. |
| **ASR (Voice-to-Text)**| Speech Recognition | **AI4Bharat IndicConformer** | Open-source | Superior accuracy for accented Indian English, Hindi, Telugu, Tamil, and Gujarati over generic Whisper baselines. |
| **Entity Extraction** | Menu & Intake Parsing | **Vercel AI SDK + Gemini 2.0 Flash**| `4.x` | Sub-second extraction of dish names, dates, and headcounts from raw vernacular voice transcripts. |
| **Messaging Gateway** | Customer Delivery | **Meta WhatsApp Cloud API** | `v20.0` | Official Graph API integration for zero-cost delivery of ingredient lists directly to customer smartphones. |
| **Geospatial & Routes**| Travel Guidance | **Google Maps Directions API**| v3 | Macro highway extraction filtering turn-by-turn clutter down to key national corridors and bypass towns. |
| **Job Scheduling** | 48-Hour Reminders | **pg_cron + pgmq** | Native PG | Database-native clock and transactional message queue eliminating the cost and operational overhead of Redis/BullMQ. |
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

### 20.2 Deployment Pipeline & Release Stages
1. **Preview Deployments (Ephemeral):** Every PR triggers a unique Vercel preview deployment URL with isolated Supabase preview branch schemas, enabling UX validation of the artisanal theme and mobile responsive behavior before merging.
2. **Production Release:** Merging into `master` initiates the automated production release:
   * Prisma migrations are executed against the production database using `prisma migrate deploy`.
   * Production Next.js build is compiled with standalone output optimization.
   * Zero-downtime deployment rolls out across global edge nodes.
   * Sentry release tag is published to track post-deployment error telemetry.
