'use client';

import React, { useState } from 'react';
import { useChefStore } from '@/stores/chef-store';
import { Button3D } from '@/components/ui/button-3d';
import { soundEngine } from '@/lib/sound';
import { InteractiveBananaLeafHero } from '@/components/client/interactive-banana-leaf-hero';
import confetti from 'canvas-confetti';
import {
  Sparkles,
  Calendar,
  Users,
  ShieldCheck,
  CheckCircle2,
  Clock,
  MapPin,
  Utensils,
  Flame,
  MessageSquare,
  Award,
  Truck,
  Heart,
  ChevronRight,
  Scale,
  DollarSign,
  Coffee,
  Check,
  Star,
} from 'lucide-react';

export function WeddingBookingExperience() {
  const { events, setActiveTab, createEventFromIntake } = useChefStore();

  // Interactive Wedding Estimator State
  const [selectedEventStyle, setSelectedEventStyle] = useState<'wedding' | 'sangeet' | 'reception' | 'haldi'>('wedding');
  const [serviceStyle, setServiceStyle] = useState<'buffet' | 'thali' | 'live_counters'>('buffet');
  const [headcount, setHeadcount] = useState(600);
  const [targetDate, setTargetDate] = useState('2026-12-18');
  const [venueCity, setVenueCity] = useState('Jaipur / Delhi NCR');
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [dietaryPref, setDietaryPref] = useState<'pure_veg' | 'jain_available'>('pure_veg');
  const [inquirySent, setInquirySent] = useState(false);
  const [inquiryError, setInquiryError] = useState<string | null>(null);

  // Check date availability against store events (finalized first, then holds; archived events don't block)
  const dateStatus = (() => {
    const covering = events.filter(
      (evt) =>
        (evt.bookingPhase === 'finalized' || evt.bookingPhase === 'in_talks') &&
        targetDate >= evt.startDate &&
        targetDate <= evt.endDate,
    );
    const evt = covering.find((e) => e.bookingPhase === 'finalized') ?? covering[0];
    return evt
      ? { status: evt.bookingPhase, eventName: evt.eventName }
      : { status: 'vacant', eventName: null };
  })();

  // Dynamic estimate calculations
  const baseRatePerPlate = {
    wedding: 650,
    sangeet: 550,
    reception: 700,
    haldi: 450,
  }[selectedEventStyle];

  const serviceMultiplier = {
    buffet: 1.0,
    thali: 1.15, // seated silver service
    live_counters: 1.25, // multi-station theatrical
  }[serviceStyle];

  const estimatedPlateRate = Math.round(baseRatePerPlate * serviceMultiplier);
  const totalCateringBudget = estimatedPlateRate * headcount;

  // Approximate grocery scale for transparency
  const approxPaneerKg = Math.round(headcount * 0.12);
  const approxGheeKg = Math.round(headcount * 0.035);
  const approxBasmatiKg = Math.round(headcount * 0.14);

  const scrollToEstimator = () => {
    document.getElementById('wedding-estimator')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleInquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setInquiryError(null);

    const phoneDigits = clientPhone.replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '');
    if (!/^[6-9]\d{9}$/.test(phoneDigits)) {
      setInquiryError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }

    // Register into CHEF-OS store so the Chef sees it in the calendar — but keep the visitor on this page
    const result = createEventFromIntake(
      {
        eventName: `${clientName.trim()}'s ${selectedEventStyle.charAt(0).toUpperCase()}${selectedEventStyle.slice(1)} Banquet`,
        customerId: `cust-web-${Date.now()}`,
        customer: {
          id: `cust-web-${Date.now()}`,
          fullName: clientName.trim(),
          phoneNumber: `+91${phoneDigits}`,
          preferredLanguages: ['hi', 'en'],
        },
        startDate: targetDate,
        endDate: targetDate,
        bookingPhase: 'in_talks',
        totalGuestCount: headcount,
        venueAddress: venueCity.trim() || 'Venue to be confirmed',
        venueLandmark: 'Booked via Public Client Portal',
        serviceMode:
          serviceStyle === 'thali' ? 'plated_thali' : serviceStyle === 'live_counters' ? 'live_food_counters' : 'buffet_self_service',
        safetyBufferPercentage: 0.05,
      },
      { openPlanner: false },
    );

    if (!result.ok) {
      soundEngine.playThud();
      setInquiryError(`Sorry, ${targetDate} is already booked. Please pick another date.`);
      return;
    }

    soundEngine.playBrassChime();
    setInquirySent(true);
    try {
      confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
    } catch {}
  };

  const signatureDishes = [
    {
      name: 'Shahi Malai Kofta & Paneer',
      category: 'Royal Curry',
      desc: 'Simmered in 100% pure desi cow ghee and velvet cashew-melon seed gravy.',
      tag: 'Pure Desi Ghee',
    },
    {
      name: '16-Hour Bukhara Dal Makhani',
      category: 'Signature Lentils',
      desc: 'Slow charcoal simmered overnight with fresh white churned butter and cream.',
      tag: 'Slow Cooked',
    },
    {
      name: 'Awadhi Kacchi Dum Biryani',
      category: 'Rice & Grains',
      desc: 'Aged basmati infused with hand-pounded saffron strands, whole mace & cardamom.',
      tag: 'Royal Aroma',
    },
    {
      name: 'Live Tawa Khurchan & Amritsari Kulcha',
      category: 'Clay Oven Station',
      desc: 'Hot clay tandoor flatbreads with spiced onion-potato filling and bubbling butter.',
      tag: 'Live Counter',
    },
    {
      name: 'Kesar Angoori Jalebi with Rabdi',
      category: 'Mithai Counter',
      desc: 'Micro-piped golden spirals soaked in organic saffron syrup, topped with laccha rabdi.',
      tag: 'Live Sweet Counter',
    },
    {
      name: 'Old Delhi Chaat & Golgappa Fountain',
      category: 'Street Gourmet',
      desc: '5 flavoured mineral water pani puris, dahi bhalla and crispy palak patta chaat.',
      tag: 'Guest Favorite',
    },
  ];

  return (
    <div className="space-y-16 py-2">
      {/* 1. HERO SECTION: INTERACTIVE BANANA LEAF FEAST STAGE (ROLL CALL ARCHITECTURE) */}
      <InteractiveBananaLeafHero />

      {/* Trust Badges Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-5xl mx-auto">
        <div className="bg-[var(--paper)] border-2 border-[var(--line-default)] rounded-2xl p-3.5 text-center shadow-xs">
          <span className="block font-mono text-2xl font-black text-[var(--color-copper)]">1,200+</span>
          <span className="text-[11px] text-[var(--ink-muted)] font-bold uppercase tracking-wider">Weddings Catered</span>
        </div>
        <div className="bg-[var(--paper)] border-2 border-[var(--line-default)] rounded-2xl p-3.5 text-center shadow-xs">
          <span className="block font-mono text-2xl font-black text-[var(--color-vacant)]">100%</span>
          <span className="text-[11px] text-[var(--ink-muted)] font-bold uppercase tracking-wider">Gir Cow Desi Ghee</span>
        </div>
        <div className="bg-[var(--paper)] border-2 border-[var(--line-default)] rounded-2xl p-3.5 text-center shadow-xs">
          <span className="block font-mono text-2xl font-black text-[var(--color-copper)]">₹0</span>
          <span className="text-[11px] text-[var(--ink-muted)] font-bold uppercase tracking-wider">Grocery Markups</span>
        </div>
        <div className="bg-[var(--paper)] border-2 border-[var(--line-default)] rounded-2xl p-3.5 text-center shadow-xs">
          <span className="block font-mono text-2xl font-black text-amber-600">48h</span>
          <span className="text-[11px] text-[var(--ink-muted)] font-bold uppercase tracking-wider">Highway Route Pass</span>
        </div>
      </div>

      {/* 2. THE DUAL PROMISE: FOOD CRAFTSMANSHIP + LOGISTICAL PERFECTION */}
      <section className="space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs uppercase font-extrabold tracking-widest text-[var(--color-copper)]">
            The CHEF-OS Hospitality Standard
          </span>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[var(--ink)]">
            Why Royal Wedding Families Choose Us
          </h2>
          <p className="text-sm text-[var(--ink-muted)]">
            Great food is only half the battle. We solve the four biggest headaches that trouble wedding hosts.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Pillar 1 */}
          <div className="bg-[var(--paper)] p-6 rounded-3xl border-2 border-[var(--line-default)] shadow-md flex flex-col justify-between space-y-4 hover:border-[var(--color-copper)] transition-all">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 border border-emerald-300 text-[var(--color-vacant)] flex items-center justify-center shadow-xs">
                <Scale className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg text-[var(--ink)]">
                AI Scientific Scaling (Zero Shortage)
              </h3>
              <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                Using mathematical buffet cannibalization curves, we calculate exact portion dynamics so even if 200 unexpected barat guests arrive, nobody leaves unfed.
              </p>
            </div>
            <span className="text-[11px] font-bold text-[var(--color-vacant)] flex items-center gap-1">
              <Check className="w-3.5 h-3.5" /> 18% Less Food Wastage
            </span>
          </div>

          {/* Pillar 2 */}
          <div className="bg-[var(--paper)] p-6 rounded-3xl border-2 border-[var(--line-default)] shadow-md flex flex-col justify-between space-y-4 hover:border-[var(--color-copper)] transition-all">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-100 border border-amber-300 text-amber-800 flex items-center justify-center shadow-xs">
                <MessageSquare className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg text-[var(--ink)]">
                100% Grocery Transparency via WhatsApp
              </h3>
              <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                No inflated hidden grocery bills. We send the itemized mandi grocery list directly to your WhatsApp in Hindi/Gujarati so you buy directly from your trusted family merchant.
              </p>
            </div>
            <span className="text-[11px] font-bold text-amber-800 flex items-center gap-1">
              <Check className="w-3.5 h-3.5" /> Saves ₹50,000 to ₹2,00,000
            </span>
          </div>

          {/* Pillar 3 */}
          <div className="bg-[var(--paper)] p-6 rounded-3xl border-2 border-[var(--line-default)] shadow-md flex flex-col justify-between space-y-4 hover:border-[var(--color-copper)] transition-all">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-blue-100 border border-blue-300 text-blue-800 flex items-center justify-center shadow-xs">
                <Truck className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg text-[var(--ink)]">
                48h Highway Route Tracking
              </h3>
              <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                Our logistics system tracks highway corridors and bypass routes, steering transport vans away from narrow village alleys to arrive 6 hours before the muhurat.
              </p>
            </div>
            <span className="text-[11px] font-bold text-blue-800 flex items-center gap-1">
              <Check className="w-3.5 h-3.5" /> Guaranteed On-Time Setup
            </span>
          </div>

          {/* Pillar 4 */}
          <div className="bg-[var(--paper)] p-6 rounded-3xl border-2 border-[var(--line-default)] shadow-md flex flex-col justify-between space-y-4 hover:border-[var(--color-copper)] transition-all">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-red-100 border border-red-300 text-red-800 flex items-center justify-center shadow-xs">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg text-[var(--ink)]">
                Jain & Pure Veg Purity Standards
              </h3>
              <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                Dedicated brass cauldrons, separated root-vegetable prep areas for Jain/Swaminarayan ceremonies, and uncompromised food safety verified by Head Chef Anand.
              </p>
            </div>
            <span className="text-[11px] font-bold text-red-800 flex items-center gap-1">
              <Check className="w-3.5 h-3.5" /> Strict Satvik Discipline
            </span>
          </div>
        </div>
      </section>

      {/* 3. INTERACTIVE AUSPICIOUS DATE & MUHURAT CHECKER */}
      <section id="muhurat-checker" className="bg-[var(--paper)] p-8 sm:p-12 rounded-3xl border-2 border-[var(--line-strong)] shadow-xl space-y-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-[var(--line-default)] pb-6">
          <div>
            <span className="text-xs uppercase font-extrabold tracking-widest text-[var(--color-copper)]">
              Live Kitchen Calendar Sync
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[var(--ink)] mt-1">
              Check If Master Chef Anand Is Free on Your Wedding Date
            </h2>
            <p className="text-xs text-[var(--ink-muted)]">
              Direct connection to our active kitchen reservation board for auspicious muhurat dates in Dec 2026.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <label className="text-xs font-bold text-[var(--ink-muted)] whitespace-nowrap">
              Pick Date:
            </label>
            <input
              type="date"
              value={targetDate}
              onChange={(e) => {
                soundEngine.playClick();
                setTargetDate(e.target.value);
              }}
              className="bg-[var(--bg-raised)] border-2 border-[var(--line-default)] focus:border-[var(--color-copper)] font-mono font-bold text-sm text-[var(--ink)] px-4 py-2 rounded-xl outline-none"
            />
          </div>
        </div>

        {/* Dynamic Status Result Banner */}
        <div
          className={`p-6 rounded-2xl border-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
            dateStatus.status === 'vacant'
              ? 'bg-[var(--status-vacant-soft)] border-[var(--color-vacant)] text-[var(--status-vacant-ink)]'
              : dateStatus.status === 'in_talks'
              ? 'bg-[var(--bg-surface)] border-[var(--color-talks)] text-[var(--status-talks-ink)]'
              : 'bg-[var(--status-booked-soft)] border-[var(--color-booked)] text-[var(--status-booked-ink)]'
          }`}
        >
          <div className="flex items-start gap-3">
            {dateStatus.status === 'vacant' && (
              <CheckCircle2 className="w-8 h-8 text-[var(--color-vacant)] flex-shrink-0 mt-0.5" />
            )}
            {dateStatus.status === 'in_talks' && (
              <Clock className="w-8 h-8 text-[var(--color-talks)] flex-shrink-0 mt-0.5" />
            )}
            {dateStatus.status === 'finalized' && (
              <ShieldCheck className="w-8 h-8 text-[var(--color-booked)] flex-shrink-0 mt-0.5" />
            )}

            <div>
              <h3 className="font-bold text-lg leading-tight">
                {dateStatus.status === 'vacant' && '🟢 Auspicious Date is Completely VACANT!'}
                {dateStatus.status === 'in_talks' && '🟡 Tentative Hold in Progress!'}
                {dateStatus.status === 'finalized' && '🔴 Date is Finalized for Another Royal Wedding'}
              </h3>
              <p className="text-xs mt-1 leading-relaxed opacity-90">
                {dateStatus.status === 'vacant' &&
                  `Chef Anand's master catering crew is available to cook for your banquet on ${targetDate}. Lock this date now before competing wedding inquiries arrive.`}
                {dateStatus.status === 'in_talks' &&
                  `An inquiry is currently in discussions for ${dateStatus.eventName || 'an event'}. You can still register priority interest.`}
                {dateStatus.status === 'finalized' &&
                  `Booked for "${dateStatus.eventName}". Please select adjacent dates or contact us directly for satellite crew dispatch.`}
              </p>
            </div>
          </div>

          <Button3D
            variant={dateStatus.status === 'vacant' ? 'vacant' : 'copper'}
            onClick={scrollToEstimator}
            className="whitespace-nowrap px-6 py-3 text-xs"
          >
            {dateStatus.status === 'vacant' ? 'Reserve This Date Now' : 'Inquire for Alternate Dates'}
          </Button3D>
        </div>
      </section>

      {/* 4. INTERACTIVE WEDDING FEAST & BUDGET ESTIMATOR */}
      <section id="wedding-estimator" className="space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs uppercase font-extrabold tracking-widest text-[var(--color-copper)]">
            Instant Cost & Quantity Calculator
          </span>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[var(--ink)]">
            Design Your Feast & Estimate Everything
          </h2>
          <p className="text-sm text-[var(--ink-muted)]">
            Customize your ceremony, select your guest count, and see estimated plate budgets and raw grocery requirements in real time.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Controls Column (7 Cols) */}
          <div className="lg:col-span-7 bg-[var(--paper)] p-6 sm:p-8 rounded-3xl border-2 border-[var(--line-default)] shadow-lg space-y-6">
            {/* Occasion Selector */}
            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-[var(--ink-muted)] mb-3">
                1. Select Auspicious Occasion
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {[
                  { id: 'wedding', label: 'Grand Wedding', icon: '💍' },
                  { id: 'reception', label: 'Grand Reception', icon: '👑' },
                  { id: 'sangeet', label: 'Sangeet & Dinner', icon: '🎶' },
                  { id: 'haldi', label: 'Haldi & Lunch', icon: '🌼' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setSelectedEventStyle(item.id as any);
                    }}
                    className={`p-3 rounded-2xl border-2 text-center transition-all select-none ${
                      selectedEventStyle === item.id
                        ? 'bg-[var(--ink)] text-white border-[var(--ink)] shadow-md -translate-y-0.5'
                        : 'bg-[var(--bg-raised)] text-[var(--ink)] border-[var(--line-default)] hover:bg-[var(--bg-sunken)]'
                    }`}
                  >
                    <span className="text-xl block mb-1">{item.icon}</span>
                    <span className="text-xs font-bold block">{item.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Service Mode Selector */}
            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-[var(--ink-muted)] mb-3">
                2. Dining & Service Style
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { id: 'buffet', title: 'Grand Royal Buffet', desc: 'Lavish heated chafing handis with dedicated runner staff.' },
                  { id: 'thali', title: 'Royal Sit-Down Thali', desc: 'Traditional kansa / silver platter seated service (Panti).' },
                  { id: 'live_counters', title: 'Live Theatrical Stage', desc: 'Live tandoors, jalebi kadhais, chaat fountains & wok counters.' },
                ].map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setServiceStyle(mode.id as any);
                    }}
                    className={`p-3.5 rounded-2xl border-2 text-left transition-all ${
                      serviceStyle === mode.id
                        ? 'bg-[var(--bg-surface)] border-[var(--color-copper)] ring-2 ring-[var(--color-copper)]'
                        : 'bg-white/70 border-[var(--line-default)] hover:bg-white'
                    }`}
                  >
                    <span className="font-bold text-xs text-[var(--ink)] block">{mode.title}</span>
                    <span className="text-[10px] text-[var(--ink-muted)] mt-1 block leading-normal">{mode.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Headcount Stepper */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-black uppercase tracking-wider text-[var(--ink-muted)]">
                  3. Expected Number of Guests (Pax)
                </label>
                <span className="font-mono text-base font-bold text-[var(--color-copper)]">
                  {headcount} Guests
                </span>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setHeadcount(Math.max(100, headcount - 50));
                  }}
                  className="w-12 h-12 rounded-xl bg-[var(--bg-sunken)] hover:bg-[var(--line-default)] font-black text-xl text-[var(--ink)] border border-[var(--line-default)]"
                >
                  -
                </button>
                <input
                  type="range"
                  min="100"
                  max="2500"
                  step="50"
                  value={headcount}
                  onChange={(e) => setHeadcount(Number(e.target.value))}
                  className="w-full accent-[var(--color-copper)] h-3 bg-[var(--line-subtle)] rounded-lg cursor-pointer"
                />
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setHeadcount(headcount + 50);
                  }}
                  className="w-12 h-12 rounded-xl bg-[var(--bg-sunken)] hover:bg-[var(--line-default)] font-black text-xl text-[var(--ink)] border border-[var(--line-default)]"
                >
                  +
                </button>
              </div>
              <div className="flex justify-between text-[10px] font-mono text-[var(--ink-muted)] mt-1">
                <span>100 Pax (Intimate)</span>
                <span>800 Pax (Grand Wedding)</span>
                <span>2,500 Pax (Mega Banquet)</span>
              </div>
            </div>

            {/* Dietary Preference Filter */}
            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-[var(--ink-muted)] mb-2">
                4. Dietary Purity Requirements
              </label>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setDietaryPref('pure_veg')}
                  className={`flex-1 p-3 rounded-xl border-2 text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                    dietaryPref === 'pure_veg'
                      ? 'bg-emerald-50 border-emerald-600 text-emerald-950 font-black'
                      : 'bg-white border-[var(--line-default)] text-[var(--ink)]'
                  }`}
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
                  <span>100% Pure Vegetarian</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDietaryPref('jain_available')}
                  className={`flex-1 p-3 rounded-xl border-2 text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                    dietaryPref === 'jain_available'
                      ? 'bg-amber-50 border-amber-600 text-amber-950 font-black'
                      : 'bg-white border-[var(--line-default)] text-[var(--ink)]'
                  }`}
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-600" />
                  <span>Jain / Swaminarayan Friendly</span>
                </button>
              </div>
            </div>
          </div>

          {/* Real-Time Estimation Ticket & 1-Click WhatsApp Booking (5 Cols) */}
          <div className="lg:col-span-5 paper-ticket p-6 sm:p-8 rounded-3xl border-2 border-[var(--line-default)] shadow-2xl space-y-6">
            <div className="border-b-2 border-dashed border-[var(--line-default)] pb-4 text-center">
              <span className="text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900">
                Live Cost & Grocery Projection
              </span>
              <h3 className="font-serif italic text-2xl font-bold text-[var(--ink)] mt-1">
                Estimated Catering Slip
              </h3>
              <p className="font-mono text-xs text-[var(--ink-muted)]">
                {headcount} Guests • {selectedEventStyle.toUpperCase()}
              </p>
            </div>

            {/* Price Breakdown */}
            <div className="space-y-3 font-mono text-xs">
              <div className="flex justify-between items-center py-1.5 border-b border-[color-mix(in_srgb,var(--line-default)_60%,transparent)]">
                <span className="text-[var(--ink-muted)]">Estimated Cost / Plate:</span>
                <span className="font-bold text-sm text-[var(--ink)]">₹{estimatedPlateRate}</span>
              </div>
              <div className="flex justify-between items-center py-1.5 border-b border-[color-mix(in_srgb,var(--line-default)_60%,transparent)]">
                <span className="text-[var(--ink-muted)]">Total Estimated Feast Budget:</span>
                <span className="font-bold text-base text-[var(--color-copper)]">
                  ₹{totalCateringBudget.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {/* Live Ingredient Transparency Preview */}
            <div className="bg-[var(--bg-sunken)] p-4 rounded-2xl border border-[var(--line-default)] space-y-2">
              <span className="text-[10px] font-black uppercase tracking-wider text-[var(--color-vacant)] block">
                🌿 Grocery Transparency Estimate (You Buy Direct)
              </span>
              <div className="grid grid-cols-3 gap-2 text-center font-mono">
                <div className="bg-white/80 p-2 rounded-xl">
                  <span className="block text-[9px] text-[var(--ink-muted)]">Paneer</span>
                  <span className="font-bold text-xs text-[var(--ink)]">~{approxPaneerKg} kg</span>
                </div>
                <div className="bg-white/80 p-2 rounded-xl">
                  <span className="block text-[9px] text-[var(--ink-muted)]">Desi Ghee</span>
                  <span className="font-bold text-xs text-[var(--ink)]">~{approxGheeKg} kg</span>
                </div>
                <div className="bg-white/80 p-2 rounded-xl">
                  <span className="block text-[9px] text-[var(--ink-muted)]">Basmati</span>
                  <span className="font-bold text-xs text-[var(--ink)]">~{approxBasmatiKg} kg</span>
                </div>
              </div>
              <p className="text-[10px] text-[var(--ink-muted)] italic leading-tight pt-1">
                *Exact quantities will be calculated and delivered to your WhatsApp via CHEF-OS.
              </p>
            </div>

            {/* Instant Form */}
            <form onSubmit={handleInquirySubmit} className="space-y-3">
              <div>
                <input
                  type="text"
                  required
                  placeholder="Your Name / Family Name"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  className="w-full bg-[var(--bg-raised)] border-2 border-[var(--line-default)] focus:border-[var(--color-copper)] rounded-xl px-3.5 py-2.5 text-xs font-bold text-[var(--ink)] outline-none"
                />
              </div>

              <div>
                <input
                  type="tel"
                  required
                  placeholder="WhatsApp Mobile Number (+91)"
                  value={clientPhone}
                  onChange={(e) => setClientPhone(e.target.value)}
                  className="w-full bg-[var(--bg-raised)] border-2 border-[var(--line-default)] focus:border-[var(--color-copper)] rounded-xl px-3.5 py-2.5 text-xs font-mono font-bold text-[var(--ink)] outline-none"
                />
              </div>

              <div>
                <input
                  type="text"
                  placeholder="Venue City / Destination (e.g. Jaipur, Udaipur, Delhi)"
                  value={venueCity}
                  onChange={(e) => setVenueCity(e.target.value)}
                  className="w-full bg-[var(--bg-raised)] border-2 border-[var(--line-default)] focus:border-[var(--color-copper)] rounded-xl px-3.5 py-2.5 text-xs font-bold text-[var(--ink)] outline-none"
                />
              </div>

              <Button3D
                type="submit"
                variant="vacant"
                className="w-full py-4 text-sm font-black"
              >
                <MessageSquare className="w-4 h-4 mr-1" />
                <span>Lock Inquiry & Send to Chef Anand 💬</span>
              </Button3D>

              {inquiryError && (
                <div role="alert" className="p-3 bg-red-50 border border-red-300 rounded-xl text-center text-xs text-red-900 font-bold">
                  {inquiryError}
                </div>
              )}

              {inquirySent && (
                <div className="p-3 bg-emerald-100 border border-emerald-400 rounded-xl text-center text-xs text-emerald-900 font-bold animate-scale-up">
                  ✓ Inquiry Received! Registered into CHEF-OS. We will message you on WhatsApp within 15 minutes!
                </div>
              )}
            </form>
          </div>
        </div>
      </section>

      {/* 5. SIGNATURE DISHES SHOWCASE */}
      <section className="space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs uppercase font-extrabold tracking-widest text-[var(--color-copper)]">
            Royal Culinary Repertoire
          </span>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[var(--ink)]">
            Dishes That Your Wedding Guests Will Remember
          </h2>
          <p className="text-sm text-[var(--ink-muted)]">
            Handcrafted with age-old techniques, slow dum cooking, and unadulterated spices.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {signatureDishes.map((dish, i) => (
            <div
              key={i}
              className="bg-[var(--paper)] p-6 rounded-3xl border-2 border-[var(--line-default)] shadow-sm hover:shadow-xl hover:border-[var(--color-copper)] transition-all flex flex-col justify-between space-y-4"
            >
              <div>
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="text-[10px] font-black uppercase tracking-wider text-[var(--color-copper)]">
                    {dish.category}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 font-bold text-[10px]">
                    {dish.tag}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-[var(--ink)] font-sans">
                  {dish.name}
                </h3>
                <p className="text-xs text-[var(--ink-muted)] mt-2 leading-relaxed">
                  {dish.desc}
                </p>
              </div>

              <div className="pt-3 border-t border-[var(--line-default)] flex items-center justify-between text-[11px] text-[var(--color-vacant)] font-semibold">
                <span className="flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 fill-current" /> 100% Guest Acclaim
                </span>
                <span className="text-stone-400 font-serif italic">Prepared Fresh On-Site</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. AUTHENTIC WEDDING TESTIMONIALS */}
      <section className="bg-[var(--paper)] p-8 sm:p-12 rounded-3xl border-2 border-[var(--line-default)] shadow-xl space-y-8">
        <div className="text-center max-w-xl mx-auto space-y-1">
          <span className="text-xs uppercase font-extrabold tracking-widest text-[var(--color-copper)]">
            Verified Wedding Host Reviews
          </span>
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[var(--ink)]">
            Words from Delighted Bride & Groom Families
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-[var(--bg-raised)] p-6 rounded-2xl border border-[var(--line-default)] space-y-3">
            <div className="flex text-amber-500">
              {'★★★★★'}
            </div>
            <p className="text-xs text-[var(--ink)] italic leading-relaxed">
              &quot;Chef Anand catered my daughter&apos;s 3-day wedding in Jaipur for 850 guests. The food was divine, but what truly blew our minds was the WhatsApp grocery transparency. We saved ₹1.4 Lakhs compared to other caterers who add hidden margins!&quot;
            </p>
            <div className="pt-2 border-t border-[color-mix(in_srgb,var(--line-default)_60%,transparent)] text-xs">
              <strong className="block text-[var(--ink)]">Shri B. K. Singhania</strong>
              <span className="text-[10px] text-[var(--ink-muted)]">Heritage Palace Wedding, Jaipur</span>
            </div>
          </div>

          <div className="bg-[var(--bg-raised)] p-6 rounded-2xl border border-[var(--line-default)] space-y-3">
            <div className="flex text-amber-500">
              {'★★★★★'}
            </div>
            <p className="text-xs text-[var(--ink)] italic leading-relaxed">
              &quot;We had 1,100 guests and 400 of them were strict Jain elders. The satvik paneer and jalebi counter was handled with extreme religious purity. Every single guest complimented the food. Not a single person was kept waiting.&quot;
            </p>
            <div className="pt-2 border-t border-[color-mix(in_srgb,var(--line-default)_60%,transparent)] text-xs">
              <strong className="block text-[var(--ink)]">Hasmukhbhai Shah</strong>
              <span className="text-[10px] text-[var(--ink-muted)]">Royal Wedding, Ahmedabad</span>
            </div>
          </div>

          <div className="bg-[var(--bg-raised)] p-6 rounded-2xl border border-[var(--line-default)] space-y-3">
            <div className="flex text-amber-500">
              {'★★★★★'}
            </div>
            <p className="text-xs text-[var(--ink)] italic leading-relaxed">
              &quot;The 48-hour highway route guidance gave us total peace of mind. Chef Anand&apos;s tandoors and crew were at the farmhouse at 5:00 AM sharp before the morning ceremonies started. Outstanding professionalism!&quot;
            </p>
            <div className="pt-2 border-t border-[color-mix(in_srgb,var(--line-default)_60%,transparent)] text-xs">
              <strong className="block text-[var(--ink)]">Col. R. S. Rathore</strong>
              <span className="text-[10px] text-[var(--ink-muted)]">Farmhouse Reception, Delhi NCR</span>
            </div>
          </div>
        </div>
      </section>

      {/* 7. BOTTOM BANNER: DIRECT CHEF INTAKE & SYSTEM SWITCHER */}
      <section className="bg-[var(--ink)] text-[var(--paper)] rounded-3xl p-8 sm:p-12 border-4 border-[var(--color-copper)] shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2 text-center md:text-left">
          <h3 className="text-2xl sm:text-3xl font-serif font-black text-white">
            Ready to Cook for Your Auspicious Event?
          </h3>
          <p className="text-xs sm:text-sm text-amber-100/80 max-w-xl">
            Book Chef Anand Maharaj directly or switch into the CHEF-OS Kitchen Console to manage schedules, menus, and AI logistics.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
          <Button3D
            variant="cream"
            sound="chime"
            onClick={() => setActiveTab('calendar')}
            className="w-full sm:w-auto px-6 py-3.5 text-xs"
          >
            <span>Open Chef Kitchen Console 🧑‍🍳</span>
          </Button3D>

          <Button3D
            variant="vacant"
            onClick={scrollToEstimator}
            className="w-full sm:w-auto px-6 py-3.5 text-xs"
          >
            <span>Book My Wedding Date 💍</span>
          </Button3D>
        </div>
      </section>
    </div>
  );
}
