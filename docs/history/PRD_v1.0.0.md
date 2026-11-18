# Product Requirements Document (PRD)

# Project: CHEF-OS (Automated Catering & Menu Ingredient Logistics Platform)

**Document Version:** 1.0.0  
**Status:** Approved for Implementation  
**Target Release:** MVP (Phase 1) - Q3 2026 / GA (Phase 2) - Q4 2026  
**Author:** Senior Product Management, Business Analysis & UX/UI Architecture Team  
**Confidentiality:** Internal / Developer & Stakeholder Reference  

---

## 1. Executive Summary & Product Overview

### 1.1 Product Vision
To empower caterers, executive chefs, banquet hall managers, and food service entrepreneurs with an intelligent, voice-enabled, and mathematically rigorous operating system that transforms customer menu choices and event headcounts into precise, cost-optimized, categorized grocery lists and kitchen production schedules—eliminating food waste, preventing shortages, and protecting catering profit margins.

### 1.2 Problem Statement
Event catering (weddings, banquets, corporate galas, religious celebrations) is historically plagued by guesswork and archaic manual calculations:
1. **Financial Hemorrhaging via Over/Under-Estimation:** Overestimating ingredient procurement by even 12–18% wipes out the caterer’s net margin. Conversely, underestimating causes catastrophic mid-event food shortages, brand damage, and panicked emergency retail buying at 2x–3x wholesale cost.
2. **The "Cannibalization" Calculation Blindspot:** In a buffet with 4 desserts or 5 starters, guests do not consume 100% of a full single-dish portion for all items. Traditional cooks either ignore menu diversity (leading to massive leftovers) or eyeball portions erratically based on intuition.
3. **Severe Operational Inefficiency:** Compiling procurement lists across 20+ dishes for 1,500 guests takes 4 to 8 hours of manual transcription into paper notebooks or disorganised WhatsApp messages across multiple vendors (produce, dry goods, dairy, butcher).
4. **Digital Divide & Kitchen Illiteracy:** Key kitchen actors (head cooks, prep assistants, procurement runners) often have limited literacy, speak vernacular languages, and operate in loud, greasy, fast-paced kitchen environments where complex spreadsheets or enterprise software fail completely.
5. **Knowledge Siloing:** Master recipe ratios exist exclusively inside senior head chefs' heads. When a senior chef is absent or leaves the business, quote consistency, flavor profiles, and cost controls collapse.

### 1.3 Business Goals & Value Proposition
* **Zero Guesswork:** Automate raw-ingredient calculation down to grams and milliliters in `< 300 ms` based on proven culinary yield factors and wastage allowances.
* **Margin Optimization:** Reduce food raw-material waste by **15% to 22%** per event.
* **Operational Velocity:** Accelerate event quoting and procurement list generation from **5 hours down to 3 minutes**.
* **Inclusive Accessibility:** Enable semi-literate and vernacular-first kitchen staff to execute procurement without errors via multilingual voice commands, audio guidance, and photographic ingredient icons.
* **Direct Vendor Communication:** Instant 1-click export of segregated vendor-specific procurement orders directly to WhatsApp, SMS, and high-contrast printable checklists.

### 1.4 Success Metrics & Key Performance Indicators (KPIs)

| Metric Category | Specific KPI | Baseline (Manual) | MVP Target (3 Months) | Mature Target (12 Months) |
|---|---|---|---|---|
| **Procurement Accuracy** | Variance between calculated vs consumed ingredients | ± 25% | ± 7% | ± 3.5% |
| **Time-to-Quote** | Time to input menu, scale for guests, and generate grocery list | 180–300 mins | < 5 mins | < 90 seconds (voice-driven) |
| **Cost Savings** | Average raw-material spend reduction per 500+ guest event | 0% | 12% savings | 18% savings |
| **Kitchen Usability** | Task completion rate by semi-literate kitchen workers | < 15% | > 85% | > 95% |
| **Vendor Turnaround** | Time taken by suppliers to fulfill segregated WhatsApp lists | 24–48 hours | Same-day confirmation | Real-time acknowledgement |
| **Platform Reliability** | Calculation engine latency and offline readiness | N/A | < 200 ms latency; 100% offline-ready | Sub-100 ms client-side calculation |

---

## 2. User Personas & Ecosystem Mapping

### 2.1 Persona Matrix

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

### 2.2 Deep-Dive Persona Profiles

#### Persona 1: Rajesh Sharma — Catering Business Owner & Banquet Manager
* **Demographics:** Age 48, runs a premier regional catering enterprise managing 15–30 events per month (guest counts from 200 to 5,000).
* **Tech Literacy:** Moderate. Uses WhatsApp, UPI apps, and basic mobile banking, but dislikes desktop spreadsheets (Excel).
* **Pain Points:** 
  * "Clients demand instant quotes during initial meetings; calculating costs by hand takes hours."
  * "Volatile onion, tomato, and dairy prices eat away my fixed per-plate margins."
  * "Suppliers overcharge when orders are sent piecemeal via confusing voice notes."
* **Primary Needs:** Fast event setup, automated margin simulation, vendor price locking, and 1-click WhatsApp quote dispatch.

#### Persona 2: Chef Anand Rao — Veteran Executive Chef ("Maharaj / Ustad")
* **Demographics:** Age 54, 30 years of culinary mastery in large-scale wedding cooking.
* **Tech Literacy:** Very low. Cannot read small text, wears reading glasses irregularly, hands often wet, flour-coated, or oily.
* **Language:** Prefers native tongue (Hindi/Telugu/Tamil/Gujarati); English navigation causes friction.
* **Pain Points:** 
  * "Calculations in grams and kilograms are done by feeling; junior cooks mess up salt and spice proportions."
  * "Tired of answering phone calls from the market asking 'which chili brand or how many kg paneer?'"
* **Primary Needs:** Voice-activated ingredient lookup, big tactile visual buttons, audio readout ("Text-to-Speech"), and batch preparation timing sheets.

#### Persona 3: Suresh Kumar — Kitchen Helper & Market Procurement Runner
* **Demographics:** Age 26, eighth-grade education, basic literacy, highly adept with mobile camera and voice notes on WhatsApp.
* **Tech Literacy:** Low-to-moderate mobile native; struggles with complex tabular data, English terminology, and unit abbreviations (e.g., confuses `1500 g` with `15 kg`).
* **Environment:** Noisy, bustling wholesale agricultural markets ("mandi"), poor 4G connectivity, outdoor dust and sunlight.
* **Pain Points:**
  * Buys the wrong items or misses crucial ingredients, forcing costly last-minute three-wheeler trips back to market.
  * Inability to verify handwritten lists in Hindi or English.
* **Primary Needs:** Clear photo icons of every ingredient, high-contrast outdoor theme, offline-cached interactive tick-box checklists, and automatic item grouping by market stall (Produce, Dry Groceries, Dairy).

#### Persona 4: Priya & Family — Event Host / Client (End Consumer)
* **Demographics:** Age 32, tech-savvy professional planning her wedding for 800 guests.
* **Tech Literacy:** High (iOS/Android native).
* **Pain Points:** Anxious about food shortages or excessive waste; wants clear nutritional/dietary segmentation (Pure Vegetarian, Vegan, Jain, Nut-free, Halal).
* **Primary Needs:** Clean visual digital menu summary, dietary badge transparency, and ability to request custom tasting portions.

---

## 3. Mathematical Foundations & Calculation Engine

The core value proposition of CHEF-OS rests on its deterministic, mathematically sound culinary algorithm. It bridges the gap between raw culinary recipes and real-world catering logistics.

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                      CHEF-OS SCALING ALGORITHM WORKFLOW                         │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│   [ Guest Count (G) ] ──┐                                                       │
│                         ▼                                                       │
│   [ Menu Diversity Factor (D_c) ] ──► [ Effective Portions (P_eff) ]            │
│                         ▲                          │                            │
│   [ Course Cannibalization Model ]                 ▼                            │
│                                           [ Raw Base Need ]                     │
│                                                    │                            │
│   [ Yield & Shrinkage Factor (Y_i) ] ──────────────┤                            │
│   [ Prep Wastage Allowance (W_i) ]   ──────────────┤                            │
│   [ Safety Buffer Margin (B_event) ] ──────────────┘                            │
│                                                    │                            │
│                                                    ▼                            │
│                                      [ Final Procurement Quantity ]             │
│                                                    │                            │
│                                                    ▼                            │
│                                  [ Commercial Pack-Size Rounding ]              │
│                                                                                 │
└─────────────────────────────────────────────────────────────────────────────────┘
```

### 3.1 Mathematical Variables & Formulae

#### 1. Effective Guest Portion Model ($P_{\text{eff}}$)
When a menu features multiple items in the same course, guests do not consume a full 100% serving of every single dish. We apply the **Menu Diversity & Cannibalization Coefficient ($D_c$)**:

$$P_{\text{eff}} = G \times D_c \times S_m$$

Where:
* $G$ = Total confirmed guest count.
* $D_c$ = Course Cannibalization Coefficient based on the number of competing items in that category ($N_c$):
  $$D_c = \max\left(0.35, \, \frac{1 + (N_c - 1) \times \gamma}{N_c}\right)$$
  *(Where $\gamma$ is the category overlap factor, typically $0.45$ for main courses, $0.60$ for starters, and $0.70$ for desserts).*
* $S_m$ = Service Mode Multiplier:
  * Sit-down Fixed Thali / Plated Service: $S_m = 1.00$
  * Buffet Self-Service: $S_m = 1.15$ (accounts for guest plate overload)
  * Heavy Hors d’oeuvres / Cocktail Reception: $S_m = 1.25$

#### 2. Raw Ingredient Demand Calculation ($Q_{\text{raw}}$)
For each ingredient $i$ in dish $d$:

$$Q_{\text{raw}}(i) = P_{\text{eff}}(d) \times B(i, d) \times \left(\frac{1}{Y_i}\right) \times (1 + W_i) \times (1 + B_{\text{event}})$$

Where:
* $B(i, d)$ = Standard base recipe weight per single serving (in grams or ml).
* $Y_i$ = **Yield Factor** (Cooked weight vs Raw weight ratio).
  * Example: Rice yields $\approx 2.5\times$ to $3.0\times$ its dry weight ($Y_i = 2.8$); Paneer cooked in gravy remains $\approx 0.95$; Spinach reduces drastically upon wilting ($Y_i = 0.28$).
* $W_i$ = **Preparation Wastage & Trimming Loss**:
  * Unpeeled Onions: $W_i = 0.12$ (12% skin/root loss)
  * Cauliflower: $W_i = 0.35$ (35% stalk and leaf loss)
  * Boneless Chicken: $W_i = 0.05$ (5% trimming loss)
  * Bone-in Mutton: $W_i = 0.22$ (22% fat trimming & bone scrap loss)
  * Clarified Butter / Oil: $W_i = 0.02$ (2% pan adhesion loss)
* $B_{\text{event}}$ = **Event Safety Buffer Margin**:
  * Standard Family Gathering: $B_{\text{event}} = 0.05$ (+5%)
  * High-End Luxury Wedding: $B_{\text{event}} = 0.10$ (+10%)
  * Open Community Feast / Religious Event: $B_{\text{event}} = 0.15$ (+15% due to unannounced walk-ins)

#### 3. Category Aggregation & Commercial Unit Quantization
Raw ingredient requirements across multiple menu dishes are summed:

$$Q_{\text{total}}(i) = \sum_{d \in \text{Menu}} Q_{\text{raw}}(i, d)$$

The system converts raw decimal amounts into standard **Wholesale Commercial Units**:
* Sugar / Rice / Wheat Flour: Rounded UP to nearest $25\text{ kg}$ or $50\text{ kg}$ commercial sack if $Q > 20\text{ kg}$, else rounded to nearest $1\text{ kg}$.
* Cooking Oil: Rounded UP to nearest $15\text{ L}$ tin.
* Spices (Cardamom, Saffron, Cloves): Kept at $50\text{ g}$ or $100\text{ g}$ sealed pack precisions.
* Fresh Dairy (Milk): Rounded UP to full $1\text{ L}$ pouches or $10\text{ L}$ cans.

---

## 4. Features & Functional Specifications

### 4.1 Feature Breakdown by Phase

```
┌────────────────────────────────────────────────────────────────────────┐
│                        FEATURE ROADMAP BREAKDOWN                       │
├───────────────────────────────────┬────────────────────────────────────┤
│   PHASE 1: MVP (WEEKS 1–8)        │   PHASE 2: GA (WEEKS 9–16)         │
├───────────────────────────────────┼────────────────────────────────────┤
│ • Event & Client Management       │ • Multi-Currency & Wholesale Index │
│ • Interactive Menu Builder        │ • Direct WhatsApp Chatbot Bridge   │
│ • Deterministic Scaling Engine    │ • AI Voice Assistant (Whisper)     │
│ • Automatic Unit Conversion       │ • 3D Buffet & Plate Visualizer     │
│ • Segregated Vendor Grocery Lists │ • Multi-Vendor Live Price Bidding  │
│ • Offline PWA with LocalStorage   │ • Bluetooth Kitchen Scale Link     │
│ • Printable PDF & WhatsApp Export │ • Sub-recipe Batch Cooking Timer   │
└───────────────────────────────────┴────────────────────────────────────┘
```

### 4.2 Module 1: Event & Client Management
* **FR-1.1 Event Creation:**
  * Mandatory fields: Event Name, Date & Time, Event Type, Service Type.
  * Guest Profile: Adult Headcount, Children Headcount ($0.5\times$), VIP buffer toggle.
* **FR-1.2 Dietary Protocols:**
  * Global event filters: 100% Pure Vegetarian, Jain, Halal certified, Vegan, Nut-Allergy alerts.
* **FR-1.3 Multi-Meal Event Bundling:**
  * Ability to attach multiple meal sessions to a single master event.

### 4.3 Module 2: Recipe & Ingredient Master Library
* **FR-2.1 Hierarchical Recipe Architecture:**
  * Recipe $\rightarrow$ Sub-recipes. Base portion metric: Calibrated per **10 Portions**.
* **FR-2.2 Granular Ingredient Parameters:**
  * Canonical and Vernacular names. Category, Default Market Unit, Yield ($Y$), Wastage ($W$).
* **FR-2.3 Live Custom Dish Creator:**
  * Caterers can define a unique house recipe on the fly.

### 4.4 Module 3: Dynamic Menu Builder & Scaling Engine
* **FR-3.1 Visual Course Selector:**
  * Grid layout: Welcome Drinks $\rightarrow$ Appetizers $\rightarrow$ Main Course $\rightarrow$ Accompaniments $\rightarrow$ Desserts.
* **FR-3.2 Real-time Calculation Trigger:**
  * Zero-page-reload state: Changing guest count triggers instantaneous recalculation in $< 50\text{ ms}$.
* **FR-3.3 Automatic Recipe Balancing Warnings:**
  * Flags duplicate flavor profiles and heavy repetitive ingredients.

### 4.5 Module 4: Intelligent Grocery List Aggregation
* **FR-4.1 Universal Deduplication:**
  * Consolidates identical ingredients across all dishes into unified procurement lines.
* **FR-4.2 Vendor Segregation View:**
  * 1-Click Tab Switcher for Mandi Produce, Kirana Dry Goods, Dairy, Butcher, and Logistics.
* **FR-4.3 Commercial Packaging Converter:**
  * Displays both exact mathematical need and suggested commercial wholesale sack/tin rounding.

### 4.6 Module 5: Multimodal Communication & Export
* **FR-5.1 Formatted WhatsApp Dispatch:**
  * Generates clean, emoji-formatted WhatsApp messages partitioned by supplier.
* **FR-5.2 Printable Kitchen Production Sheet:**
  * 300 DPI high-contrast black & white PDF layout tailored for thermal/A4 printing with checkboxes.
* **FR-5.3 Client Menu Proposal PDF:**
  * Branded client-facing summary showcasing selected courses and dietary disclosures.

---

## 5. Chef-Centric UX/UI Architecture & Design System

### 5.1 Environmental Design Constraints
1. **Oily / Wet Finger Usability:** Touch targets strictly $\ge 48\text{ px} \times 48\text{ px}$ (primary actions $\ge 64\text{ px}$). Large `[ + ]` / `[ − ]` steppers.
2. **Glanceable Kitchen Typography:** Monospace numbers (`JetBrains Mono`) with tabular alignment readable from 3 feet away.
3. **No-Modal Philosophy in Cooking Mode:** Slide-over sheets with sticky, oversized dismissal buttons.
4. **Persistent Screen Wake Lock:** Utilizes HTML5 Screen Wake Lock API (`navigator.wakeLock.request('screen')`).

### 5.2 Accessibility & Low-Literacy Support
* **Photographic Ingredient Badges:** High-resolution photos/icons for every ingredient.
* **Text-to-Speech (TTS) Engine:** Tapping any row triggers audio pronunciation in Hindi/vernacular.
* **Universal Color Grammar:** Green dot for Veg, Red triangle for Non-Veg, Yellow leaf for Jain.

### 5.3 Multilingual & Voice Architecture
* Localization across English, Hindi, Gujarati, Tamil, Telugu, Marathi.
* Voice input via Vercel AI SDK and OpenAI Whisper for natural language menu dictation.

---

## 6. End-to-End User Journeys & Workflows

### 6.1 Journey 1: Caterer Fast-Quotes a Client (3-Minute Consultation)
* Client requests quote $\rightarrow$ Caterer speaks menu into app $\rightarrow$ Dynamic scaling calculates costs and quantities $\rightarrow$ Branded proposal sent via WhatsApp.

### 6.2 Journey 2: Kitchen Runner Executes Market Procurement
* Chef locks quantities $\rightarrow$ Segregated lists generated $\rightarrow$ Runner opens offline PWA at market $\rightarrow$ Uses photo checklist and audio playback to purchase from vendors $\rightarrow$ Checks off items $\rightarrow$ Real-time sync upon reconnection.

---

## 7. Technical Architecture & Tech Stack

### 7.1 Architecture Topology
* Client Tier: Next.js 15 PWA, React 19, Tailwind CSS v4, Motion/GSAP, Three.js/R3F, IndexedDB + Serwist.
* Edge Tier: Vercel Server Actions, Vercel AI SDK, PDFKit, WhatsApp Business API.
* Data Tier: Supabase PostgreSQL 16 with RLS, Realtime WebSockets, Storage CDN.

---

## 8. Data Architecture & Relational Database Schema

```sql
-- DDL for organizations, users, ingredients, dishes, dish_ingredients, events, event_menu_items, vendors, grocery_checklists
CREATE TABLE organizations (id UUID PRIMARY KEY DEFAULT uuid_generate_v4(), business_name VARCHAR(255) NOT NULL, owner_name VARCHAR(255) NOT NULL, phone_number VARCHAR(32) UNIQUE NOT NULL);
CREATE TABLE users (id UUID PRIMARY KEY DEFAULT uuid_generate_v4(), organization_id UUID NOT NULL REFERENCES organizations(id), full_name VARCHAR(255) NOT NULL, phone_number VARCHAR(32) NOT NULL, role VARCHAR(32) DEFAULT 'head_chef');
CREATE TABLE ingredients (id UUID PRIMARY KEY DEFAULT uuid_generate_v4(), canonical_name VARCHAR(255) NOT NULL, vernacular_names JSONB DEFAULT '{}'::jsonb, category VARCHAR(64) NOT NULL, standard_unit VARCHAR(16) NOT NULL DEFAULT 'kg', yield_factor NUMERIC(5,3) DEFAULT 1.000, wastage_percentage NUMERIC(5,3) DEFAULT 0.000);
CREATE TABLE dishes (id UUID PRIMARY KEY DEFAULT uuid_generate_v4(), name VARCHAR(255) NOT NULL, vernacular_names JSONB DEFAULT '{}'::jsonb, course_category VARCHAR(64) NOT NULL, base_serving_benchmark INT DEFAULT 10);
CREATE TABLE dish_ingredients (id UUID PRIMARY KEY DEFAULT uuid_generate_v4(), dish_id UUID NOT NULL REFERENCES dishes(id), ingredient_id UUID NOT NULL REFERENCES ingredients(id), base_quantity NUMERIC(10,3) NOT NULL, unit VARCHAR(16) NOT NULL);
CREATE TABLE events (id UUID PRIMARY KEY DEFAULT uuid_generate_v4(), organization_id UUID NOT NULL REFERENCES organizations(id), event_name VARCHAR(255) NOT NULL, event_date DATE NOT NULL, adult_headcount INT NOT NULL, children_headcount INT DEFAULT 0, safety_buffer_percentage NUMERIC(5,3) DEFAULT 0.050);
CREATE TABLE event_menu_items (id UUID PRIMARY KEY DEFAULT uuid_generate_v4(), event_id UUID NOT NULL REFERENCES events(id), dish_id UUID NOT NULL REFERENCES dishes(id));
CREATE TABLE vendors (id UUID PRIMARY KEY DEFAULT uuid_generate_v4(), organization_id UUID NOT NULL REFERENCES organizations(id), vendor_name VARCHAR(255) NOT NULL, specialty_category VARCHAR(64) NOT NULL, phone_number VARCHAR(32) NOT NULL);
CREATE TABLE grocery_checklists (id UUID PRIMARY KEY DEFAULT uuid_generate_v4(), event_id UUID NOT NULL REFERENCES events(id), ingredient_id UUID NOT NULL REFERENCES ingredients(id), calculated_exact_quantity NUMERIC(12,3) NOT NULL, recommended_procure_quantity NUMERIC(12,3) NOT NULL, unit VARCHAR(16) NOT NULL, is_purchased BOOLEAN DEFAULT FALSE);
```

---

## 9. Comprehensive API Specifications & Server Actions
* Full implementation of `calculateEventIngredients` server action with in-memory dynamic scaling, yield/wastage multipliers, and commercial packaging string generator.

---

## 10. Security, Privacy, Offline PWA & Scalability
* Supabase RLS tenant isolation.
* Offline-first IndexedDB caching using Dexie.js + Serwist.
* Core Web Vitals SLAs: FCP $< 0.8\text{s}$, calculation latency $< 80\text{ms}$, offline cold start $< 1.2\text{s}$.

---

## 11. Edge Cases, Exception Handling & Contingency Workflows
* "Emergency +20% Kitchen Booster" for sudden headcount surges.
* Smart culinary substitution engine for market shortages.
* Minimum dispensable threshold rules for micro-quantities.

---

## 12. Future Innovation & Roadmap Horizons
* Phase 2: AI recipe handwritten notebook transcriber (OCR), Mandi marketplace vendor bidding, Bluetooth IoT kitchen scales.
* Phase 3: Central commissary kitchen production load balancing, waste analytics.

---

## 13. Developer Implementation Guide & Acceptance Criteria
* 8-Week MVP Sprint plan.
* Gherkin BDD test scenarios for scaling verification and offline sync.

---

## 14. End-User Documentation & Operating Procedures
* Quick-start guides for Banquet Managers and Market Runners.
