# Product Requirements Document (PRD)

# Project: CHEF-OS (Automated Catering, Schedule & Ingredient Logistics Platform)

**Document Version:** 1.1.0  
**Status:** Approved for Implementation (Priority Focused)  
**Primary Execution Target:** Tier-1 Top Priority MVP Features  
**Author:** Senior Product Management, Business Analysis & UX/UI Architecture Team  
**Confidentiality:** Internal / Developer & Stakeholder Reference  

---

## 1. Executive Summary & Product Overview

### 1.1 Product Vision
To empower caterers, executive chefs, banquet hall managers, and food service entrepreneurs with an intelligent, voice-enabled, and mathematically rigorous operating system that manages chef availability calendars, captures multi-day customer event bookings, constructs cross-date menus, uses AI to compute consolidated grocery demands, sends finalized ingredient requirements directly to customers via WhatsApp, and provides automated 48-hour event reminders with macro-route travel guidance.

### 1.2 Top-Priority Core Problem Statements (Tier-1 Focus)
1. **Schedule Collisions & Lost Bookings:** Chefs currently track booking dates on paper wall calendars or mental notes. Double-bookings cause catastrophic last-minute cancellations, while forgotten inquiries leave lucrative peak wedding dates vacant.
2. **Scattered Customer Intake:** Customer details (dates, guest counts, location, food preferences, languages) arrive across disorganized phone calls, WhatsApp chats, and paper chits, resulting in misplaced information and costly misunderstandings.
3. **Multi-Date Menu Incoherence:** Large celebrations span multiple dates (e.g., 3-day weddings with 5 to 8 meal sessions). Calculating ingredients across consecutive days by hand takes hours and leads to duplicate purchasing or under-ordering.
4. **Customer Ingredient Transparency:** Hosts who prefer procuring raw groceries themselves (to control quality or utilize existing grain stocks) are stranded waiting days for the chef to write out handwritten, illegible grocery lists.
5. **Kitchen Logistics & Travel Friction:** Chefs and their teams often travel long distances to unfamiliar banquet halls and rural wedding lawns. Forgetting event dates or getting lost on impassable interior village bypasses causes delayed meal services.

### 1.3 Strategic Feature Hierarchy (Implementation Prioritization)

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                      CHEF-OS STRATEGIC PRIORITY ROADMAP                         │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│   [ TIER 1: TOP PRIORITY CORE (MUST BUILD FIRST) ]                              │
│   ├── P0-1: Chef Calendar & Availability Engine (Vacant / In Talks / Finalized) │
│   ├── P0-2: Customer Onboarding & Multi-Date Event Intake Form                  │
│   ├── P0-3: Multi-Date & Multi-Session Menu Builder                             │
│   ├── P0-4: AI Ingredient Calculator & Automated Customer WhatsApp Dispatch     │
│   └── P0-5: 48-Hour Chef Event Reminder & Macro Highway Route Guidance          │
│                                                                                 │
│   [ TIER 2: ADVANCED VALUE-ADD (POST-MVP EXPANSION) ]                            │
│   ├── P1-1: Segregated Wholesale Vendor Routing (Mandi vs Kirana vs Dairy)      │
│   ├── P1-2: Offline PWA Market Checklist with Barcode & Audio Readout          │
│   ├── P1-3: Wholesale Price Index & Profit Margin Simulator                    │
│   └── P1-4: Interactive 3D Buffet Plate Layouts (Three.js / R3F)                │
│                                                                                 │
└─────────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Top-Priority Feature Specifications (Detailed Requirements)

### Feature 1: Chef Calendar & Availability Engine (Top Priority P0-1)
* **Lifecycle Phases:** `VACANT` (Green - available), `IN_TALKS` (Amber - tentative inquiry), `FINALIZED` (Red - booked and locked), `COMPLETED` / `CANCELLED`.
* **Conflict Prevention:** Hard collision prevention alert prevents double-booking.
* **1-Tap Share Availability via WhatsApp:** Formatted message broadcast to clients.

### Feature 2: Customer Onboarding & Event Intake Form (Top Priority P0-2)
* Mandatory fields: Customer Name, Mobile Number, Alternate Phone, Date Range (Start/End Date), Event Location, Macro Travel Corridor, Headcount (Adults & Children), Preferred Languages (Hindi, English, Gujarati, Tamil, Telugu, Marathi), Dietary Tags, Event Type.
* Voice-Fill capability via Web Speech / Whisper API.

### Feature 3: Multi-Date & Multi-Session Menu Planner (Top Priority P0-3)
* Date-tab horizontal switcher for multi-day events.
* Meal session subdivisions: Breakfast, Lunch, High Tea, Dinner, Midnight Counter.
* Categorized dish selection across Starters, Gravies, Breads, Rice/Dals, Desserts, Beverages.

### Feature 4: AI Ingredient Calculation & Automated Customer WhatsApp Dispatch (Top Priority P0-4)
* Cross-date multi-session ingredient deduplication and aggregation.
* Culinary Yield ($Y$), Preparation Wastage ($W$), and Buffet Cannibalization ($D_c$) scaling.
* Instant formatted WhatsApp message dispatched directly to the customer in their preferred language.

### Feature 5: 48-Hour Chef Event Reminder & Macro Route Guidance (Top Priority P0-5)
* 48-hour prior automated alert dispatched to Chef's personal WhatsApp and PWA push.
* Macro Route Guidance: Recommends shortest highway corridor (e.g. *"Travel via Highway 48 passing Badshahpur Town"*) avoiding unpaved rural roads.
* 1-Tap Google Maps deep link attached.

---

## 3. Implementation Sprint Plan (Top-Priority P0 Delivery)
* Sprints 1 to 5 mapping directly to P0-1 through P0-5.
