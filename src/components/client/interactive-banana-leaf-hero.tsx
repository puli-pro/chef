'use client';

import React, { useState } from 'react';
import { MASTER_DISHES } from '@/lib/mock-data';
import { Dish } from '@/types/catering';
import { soundEngine } from '@/lib/sound';
import { Button3D } from '@/components/ui/button-3d';
import { FoodShelfIcon, PlatedFoodGraphic } from '@/components/client/realistic-food-graphics';
import confetti from 'canvas-confetti';
import {
  Sparkles,
  RotateCcw,
  MessageSquare,
  Users,
  Plus,
  Minus,
  Check,
  Award,
} from 'lucide-react';

export type PlatterSurface = 'banana_leaf' | 'brass_thali' | 'silver_platter';

export function InteractiveBananaLeafHero() {
  // Dishes currently plated on the leaf
  const [selectedDishIds, setSelectedDishIds] = useState<string[]>([
    'dish-biryani',
    'dish-dal-makhani',
    'dish-shahi-paneer',
    'dish-butter-naan',
    'dish-paneer-tikka',
    'dish-gulab-jamun',
    'dish-chutneys',
    'dish-desi-ghee',
  ]);

  const [platterSurface, setPlatterSurface] = useState<PlatterSurface>('banana_leaf');
  const [headcount, setHeadcount] = useState<number>(500);
  const [isLeafWrapped, setIsLeafWrapped] = useState<boolean>(false);
  const [gheePouring, setGheePouring] = useState<boolean>(false);

  // Toggle dish on/off the leaf
  const toggleDish = (dishId: string) => {
    if (selectedDishIds.includes(dishId)) {
      soundEngine.playClick();
      setSelectedDishIds((prev) => prev.filter((id) => id !== dishId));
    } else {
      soundEngine.playThud();
      setSelectedDishIds((prev) => [...prev, dishId]);
      if (dishId === 'dish-desi-ghee') {
        soundEngine.playSizzle();
      }
    }
  };

  // Start Over: Clears leaf completely back to fresh clean leaf
  const handleStartOver = () => {
    soundEngine.playClick();
    setSelectedDishIds([]);
    setIsLeafWrapped(false);
  };

  // Pour Ghee animation & sound
  const handlePourGhee = () => {
    soundEngine.playSizzle();
    setGheePouring(true);
    if (!selectedDishIds.includes('dish-desi-ghee')) {
      setSelectedDishIds((prev) => [...prev, 'dish-desi-ghee']);
    }
    setTimeout(() => {
      setGheePouring(false);
    }, 1200);
  };

  // Ladle Rice
  const handleLadleRice = () => {
    if (!selectedDishIds.includes('dish-biryani')) {
      soundEngine.playThud();
      setSelectedDishIds((prev) => [...prev, 'dish-biryani']);
    }
  };

  // Pricing calculations
  const selectedDishes = MASTER_DISHES.filter((d) => selectedDishIds.includes(d.id));
  const baseRate = selectedDishes.reduce((sum, d) => sum + (d.ratePerGuest || 75), 0);
  const plateRate = Math.max(350, baseRate);
  const totalBanquetCost = plateRate * headcount;

  // Approximate raw grocery weights for host transparency
  const approxPaneerKg = Math.round(headcount * 0.12);
  const approxGheeKg = Math.round(headcount * 0.035);
  const approxBasmatiKg = Math.round(headcount * 0.14);

  // WhatsApp Pre-fill Dispatch
  const handleWhatsAppBooking = () => {
    soundEngine.playBrassChime();
    try {
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.6 },
      });
    } catch {}

    const dishList = selectedDishes.map((d) => `• ${d.name}`).join('\n');
    const message = `Namaste Chef Anand Maharaj! 🙏\n\nI want to book Royal Wedding Catering for:\n👥 *Headcount:* ${headcount} Guests\n🍽️ *Platter Choice:* ${
      platterSurface === 'banana_leaf'
        ? 'Fresh Banana Leaf (Vazhaillai)'
        : platterSurface === 'brass_thali'
        ? 'Royal Brass Thali'
        : 'Silver Platter'
    }\n💰 *Estimated Rate:* ₹${plateRate}/plate (Total: ₹${totalBanquetCost.toLocaleString('en-IN')})\n\n*Selected Feast Menu:*\n${dishList}\n\nPlease check auspicious muhurat dates for our wedding banquet!`;

    const encoded = encodeURIComponent(message);
    window.open(`https://wa.me/919820154321?text=${encoded}`, '_blank');
  };

  const isDishPlated = (id: string) => selectedDishIds.includes(id);

  // Short clean names for the bottom shelf, exactly matching Roll Call style
  const getShortName = (dish: Dish) => {
    if (dish.id === 'dish-biryani') return 'Biryani';
    if (dish.id === 'dish-dal-makhani') return 'Dal Makhani';
    if (dish.id === 'dish-shahi-paneer') return 'Paneer';
    if (dish.id === 'dish-butter-naan') return 'Butter Naan';
    if (dish.id === 'dish-paneer-tikka') return 'Tikka';
    if (dish.id === 'dish-gulab-jamun') return 'Gulab Jamun';
    if (dish.id === 'dish-papad') return 'Papad';
    if (dish.id === 'dish-chutneys') return 'Chutneys';
    if (dish.id === 'dish-banana-chips') return 'Banana Chips';
    if (dish.id === 'dish-desi-ghee') return 'Desi Ghee';
    return dish.name;
  };

  return (
    <section className="w-full space-y-4 max-w-[1440px] mx-auto select-none">
      {/* 1. HERO TITLE & HEADLINE (Clean Clash Display + Instrument Serif italic) */}
      <div className="text-center max-w-4xl mx-auto space-y-1.5 pt-1">
        <h1 className="font-clash text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[var(--ink)] leading-none">
          Craft your <em className="font-serif italic font-normal text-[var(--color-booked)] text-[1.12em]">perfect</em> wedding feast.
        </h1>

        <div className="text-xs sm:text-sm font-clash font-semibold text-[var(--color-copper)] uppercase tracking-wider">
          Grand Wedding Feasts & Auspicious Banquets, Cooked Live with Royal Precision.
        </div>

        <p className="text-xs sm:text-sm text-[var(--ink-muted)] max-w-2xl mx-auto font-sans leading-relaxed">
          Cooked live on site. Pour pure Gir cow desi ghee, ladle 16-hour Bukhara dal, pile fragrant saffron rice and tandoori breads, and lock your auspicious date.
        </p>
      </div>

      {/* 2. THE 3-COLUMN INTERACTIVE HERO STAGE (Visible at a complete glance) */}
      <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-4 xl:gap-6 items-center pt-1">
        {/* LEFT COLUMN: INTERACTIVE PREP TOOLS */}
        <div className="lg:col-span-3 flex flex-row lg:flex-col items-center justify-center gap-3">
          {/* Surface Canvas Selector */}
          <div className="w-full bg-[color-mix(in_srgb,var(--bg-sunken)_90%,transparent)] backdrop-blur-xs p-2 rounded-2xl border border-[var(--line-strong)] shadow-xs">
            <span className="text-[10px] font-clash font-bold uppercase tracking-wider text-[var(--ink-muted)] block text-center mb-1">
              Platter Canvas
            </span>
            <div className="grid grid-cols-3 gap-1">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setPlatterSurface('banana_leaf');
                }}
                className={`py-1.5 px-1 text-center rounded-xl text-[11px] font-clash font-semibold transition-all ${
                  platterSurface === 'banana_leaf'
                    ? 'bg-[var(--status-vacant-ink)] text-white shadow-xs'
                    : 'text-[var(--ink)] hover:bg-[var(--line-subtle)]'
                }`}
              >
                🌿 Leaf
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setPlatterSurface('brass_thali');
                }}
                className={`py-1.5 px-1 text-center rounded-xl text-[11px] font-clash font-semibold transition-all ${
                  platterSurface === 'brass_thali'
                    ? 'bg-[var(--color-copper)] text-white shadow-xs'
                    : 'text-[var(--ink)] hover:bg-[var(--line-subtle)]'
                }`}
              >
                ✨ Brass
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setPlatterSurface('silver_platter');
                }}
                className={`py-1.5 px-1 text-center rounded-xl text-[11px] font-clash font-semibold transition-all ${
                  platterSurface === 'silver_platter'
                    ? 'bg-stone-700 text-white shadow-xs'
                    : 'text-[var(--ink)] hover:bg-[var(--line-subtle)]'
                }`}
              >
                👑 Silver
              </button>
            </div>
          </div>

          {/* Tool 1: Brass Ghee Saucer with Spoon */}
          <div className="w-full bg-[color-mix(in_srgb,var(--bg-surface)_90%,transparent)] backdrop-blur-xs p-3 rounded-2xl border border-[var(--line-default)] shadow-xs relative flex flex-col items-center text-center">
            <span className="absolute -top-2 left-3 bg-amber-500 text-amber-950 font-serif italic text-xs px-2 py-0.2 rounded-full shadow-xs">
              pour ghee ↘
            </span>

            <div
              onClick={handlePourGhee}
              role="button"
              tabIndex={0}
              className="w-20 h-20 sm:w-22 sm:h-22 relative cursor-pointer my-1 transition-transform duration-200 hover:scale-105 active:scale-95"
              title="Click to pour hot A2 Gir Cow Desi Ghee over the leaf"
            >
              <div className="w-full h-full rounded-full bg-gradient-to-br from-amber-300 via-amber-500 to-amber-700 p-1.5 shadow-md border-2 border-amber-600 flex items-center justify-center">
                <div className="w-full h-full rounded-full bg-gradient-to-tr from-amber-400 via-yellow-300 to-amber-500 shadow-inner flex items-center justify-center relative overflow-hidden">
                  <div className="w-8 h-8">
                    <FoodShelfIcon id="dish-desi-ghee" size={32} />
                  </div>
                </div>
              </div>

              {/* Spoon */}
              <div
                className={`absolute -right-1 -top-1 w-8 h-14 transition-transform duration-300 pointer-events-none origin-bottom-right ${
                  gheePouring ? 'rotate-[-35deg]' : 'rotate-12'
                }`}
              >
                <div className="w-2 h-10 bg-amber-900 rounded-full mx-auto shadow-xs" />
                <div className="w-6 h-6 rounded-full bg-amber-500 -mt-1 border border-amber-700" />
              </div>
            </div>

            <b className="font-clash text-xs text-[var(--ink)] block">Gir Cow Desi Ghee</b>
            <span className="text-[10px] text-[var(--ink-muted)]">Tap to pour golden drizzle</span>
          </div>

          {/* Tool 2: Copper Handi with Saffron Rice */}
          <div className="w-full bg-[color-mix(in_srgb,var(--bg-surface)_90%,transparent)] backdrop-blur-xs p-3 rounded-2xl border border-[var(--line-default)] shadow-xs relative flex flex-col items-center text-center">
            <span className="absolute -top-2 right-3 bg-orange-600 text-white font-serif italic text-xs px-2 py-0.2 rounded-full shadow-xs">
              ladle rice ↓
            </span>

            <div
              onClick={handleLadleRice}
              role="button"
              tabIndex={0}
              className="w-20 h-20 sm:w-22 sm:h-22 relative cursor-pointer my-1 transition-transform duration-200 hover:scale-105 active:scale-95"
              title="Click to ladle steaming saffron basmati rice onto the leaf"
            >
              <div className="w-full h-full rounded-full bg-gradient-to-br from-orange-400 via-amber-700 to-amber-900 p-1.5 shadow-md border-2 border-amber-800 flex items-center justify-center">
                <div className="w-full h-full rounded-full bg-gradient-to-tr from-amber-200 via-amber-300 to-yellow-100 shadow-inner flex items-center justify-center relative overflow-hidden">
                  <div className="w-10 h-10">
                    <FoodShelfIcon id="dish-biryani" size={40} />
                  </div>
                </div>
              </div>
            </div>

            <b className="font-clash text-xs text-[var(--ink)] block">Saffron Dum Handi</b>
            <span className="text-[10px] text-[var(--ink-muted)]">Tap to heap basmati rice</span>
          </div>
        </div>

        {/* CENTER COLUMN: ARTISANAL CUTTING BOARD WITH BANANA LEAF (DIRECT FOOD - NO BOWLS!) */}
        <div className="lg:col-span-6 flex flex-col items-center justify-center">
          {/* Teak Wood Cutting Board (.board) */}
          <div
            className={`w-full max-w-[460px] aspect-square rounded-full p-5 sm:p-7 relative transition-all duration-500 select-none ${
              isLeafWrapped ? 'leaf-folded' : ''
            }`}
            style={{
              background: 'radial-gradient(circle at 45% 40%, #7d441e 0%, #572d12 60%, #361908 100%)',
              boxShadow:
                'inset 0 4px 10px rgba(255,255,255,0.2), inset 0 -8px 20px rgba(0,0,0,0.6), 0 20px 32px rgba(29, 42, 31, 0.35)',
              border: '8px solid #4a240e',
            }}
          >
            {/* Board Woodgrain Ring Details */}
            <div className="absolute inset-2 rounded-full border border-amber-900/40 pointer-events-none" />
            <div className="absolute inset-4 rounded-full border border-amber-950/30 pointer-events-none" />

            {/* THE BANANA LEAF CANVAS (Fills the wooden cutting board) */}
            <div
              className={`w-full h-full relative overflow-hidden transition-all duration-500 shadow-2xl flex items-center justify-center ${
                platterSurface === 'banana_leaf'
                  ? 'rounded-[40px] border-2 border-[var(--status-vacant-ink)]'
                  : platterSurface === 'brass_thali'
                  ? 'rounded-full border-6 border-amber-600'
                  : 'rounded-full border-6 border-stone-300'
              }`}
              style={{
                background:
                  platterSurface === 'banana_leaf'
                    ? 'radial-gradient(circle at 50% 50%, #296839 0%, #1e522c 55%, #153c1f 100%)'
                    : platterSurface === 'brass_thali'
                    ? 'radial-gradient(circle at 40% 40%, #f6d365 0%, #d4982c 60%, #8c5a14 100%)'
                    : 'radial-gradient(circle at 40% 40%, #ffffff 0%, #cbd5e1 60%, #64748b 100%)',
              }}
            >
              {/* Banana Leaf Organic Anatomy: Natural Veins & Central Spine */}
              {platterSurface === 'banana_leaf' && (
                <svg
                  className="absolute inset-0 w-full h-full pointer-events-none opacity-40"
                  viewBox="0 0 500 500"
                  fill="none"
                >
                  <path d="M 50 250 Q 250 246 450 250" stroke="#a7f3d0" strokeWidth="3" strokeLinecap="round" />
                  {Array.from({ length: 16 }).map((_, i) => {
                    const x = 70 + i * 24;
                    return (
                      <g key={`leaf-rib-${i}`} stroke="#86efac" strokeWidth="1.4" opacity="0.6">
                        <path d={`M ${x} 250 Q ${x + 20} 150 ${x + 8} 50`} />
                        <path d={`M ${x} 250 Q ${x + 20} 350 ${x + 8} 450`} />
                      </g>
                    );
                  })}
                  <circle cx="85" cy="110" r="5" fill="#ffffff" opacity="0.8" />
                  <text x="78" y="98" fill="#dcfce7" fontSize="10" fontFamily="sans-serif" fontWeight="bold">
                    Salt
                  </text>
                </svg>
              )}

              {/* Clean Empty Leaf Message */}
              {selectedDishIds.length === 0 && (
                <div className="text-center p-5 bg-black/25 rounded-2xl backdrop-blur-xs max-w-xs z-10 border border-white/20 animate-pulse">
                  <span className="text-2xl block mb-1">🌿</span>
                  <span className="font-clash text-sm font-bold text-emerald-100 block">Fresh Clean Leaf</span>
                  <span className="text-xs text-emerald-200/80 font-sans">
                    Tap dishes in the dock below to plate your royal feast!
                  </span>
                </div>
              )}

              {/* ------------------------------------------------------------- */}
              {/* PLATED FOOD DELICACIES DIRECTLY ON THE LEAF (NO BOWLS!) */}
              {/* ------------------------------------------------------------- */}

              {/* 1. Saffron Dum Biryani (Center Mound) */}
              {isDishPlated('dish-biryani') && (
                <div
                  onClick={() => toggleDish('dish-biryani')}
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 cursor-pointer group"
                  title="Hyderabadi Saffron Dum Basmati • Click to remove"
                >
                  <PlatedFoodGraphic id="dish-biryani" />
                </div>
              )}

              {/* 2. Bukhara Dal Makhani (Top Center - Velvety Pool with Melting Butter, NO BOWL) */}
              {isDishPlated('dish-dal-makhani') && (
                <div
                  onClick={() => toggleDish('dish-dal-makhani')}
                  className="absolute top-[14%] left-1/2 -translate-x-1/2 z-25 cursor-pointer group"
                  title="Bukhara Dal Makhani • Click to remove"
                >
                  <PlatedFoodGraphic id="dish-dal-makhani" />
                </div>
              )}

              {/* 3. Shahi Malai Paneer (Top Right - Saffron Cashew Gravy Puddle, NO BOWL) */}
              {isDishPlated('dish-shahi-paneer') && (
                <div
                  onClick={() => toggleDish('dish-shahi-paneer')}
                  className="absolute top-[20%] right-[6%] z-25 cursor-pointer group"
                  title="Shahi Malai Paneer • Click to remove"
                >
                  <PlatedFoodGraphic id="dish-shahi-paneer" />
                </div>
              )}

              {/* 4. Tandoori Butter Naan (Bottom Right - Folded Charred Flatbread) */}
              {isDishPlated('dish-butter-naan') && (
                <div
                  onClick={() => toggleDish('dish-butter-naan')}
                  className="absolute bottom-[12%] right-[6%] z-30 cursor-pointer group"
                  title="Tandoori Butter Naan • Click to remove"
                >
                  <PlatedFoodGraphic id="dish-butter-naan" />
                </div>
              )}

              {/* 5. Amritsari Paneer Tikka (Top Left - Charred Skewers directly on leaf) */}
              {isDishPlated('dish-paneer-tikka') && (
                <div
                  onClick={() => toggleDish('dish-paneer-tikka')}
                  className="absolute top-[20%] left-[8%] z-25 cursor-pointer group"
                  title="Amritsari Paneer Tikka • Click to remove"
                >
                  <PlatedFoodGraphic id="dish-paneer-tikka" />
                </div>
              )}

              {/* 6. Angoori Mawa Gulab Jamun (Bottom Left - Sweet Corner in Syrup) */}
              {isDishPlated('dish-gulab-jamun') && (
                <div
                  onClick={() => toggleDish('dish-gulab-jamun')}
                  className="absolute bottom-[14%] left-[8%] z-25 cursor-pointer group"
                  title="Angoori Gulab Jamun • Click to remove"
                >
                  <PlatedFoodGraphic id="dish-gulab-jamun" />
                </div>
              )}

              {/* 7. Crispy Roasted Papad (Right Edge) */}
              {isDishPlated('dish-papad') && (
                <div
                  onClick={() => toggleDish('dish-papad')}
                  className="absolute top-[48%] right-[4%] -translate-y-1/2 z-22 cursor-pointer group"
                  title="Crispy Roasted Urad Papad • Click to remove"
                >
                  <PlatedFoodGraphic id="dish-papad" />
                </div>
              )}

              {/* 8. Mint Chutney, Mango Chunda & Lemon (Top-Left Apex) */}
              {isDishPlated('dish-chutneys') && (
                <div
                  onClick={() => toggleDish('dish-chutneys')}
                  className="absolute top-[10%] left-[12%] z-25 cursor-pointer group"
                  title="Chutneys & Lemon • Click to remove"
                >
                  <PlatedFoodGraphic id="dish-chutneys" />
                </div>
              )}

              {/* 9. Kerala Banana Chips (Bottom Center) */}
              {isDishPlated('dish-banana-chips') && (
                <div
                  onClick={() => toggleDish('dish-banana-chips')}
                  className="absolute bottom-[8%] left-1/2 -translate-x-1/2 z-22 cursor-pointer group"
                  title="Crispy Coconut Banana Wafers • Click to remove"
                >
                  <PlatedFoodGraphic id="dish-banana-chips" />
                </div>
              )}

              {/* 10. Gir Cow Desi Ghee Drizzle (Shimmering Golden Streams) */}
              {isDishPlated('dish-desi-ghee') && (
                <PlatedFoodGraphic id="dish-desi-ghee" />
              )}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: TILTED KITCHEN ORDER TICKET (KOT RECEIPT) */}
        <div className="lg:col-span-3 flex flex-col items-center lg:items-end">
          <div className="w-full max-w-xs paper-ticket p-5 rounded-2xl border border-[var(--line-default)] shadow-xl space-y-3.5 transform lg:rotate-1 hover:rotate-0 transition-transform duration-300">
            {/* Ticket Header */}
            <div className="border-b-2 border-dashed border-[var(--line-default)] pb-2 text-center space-y-0.5">
              <h3 className="font-clash text-lg font-bold text-[var(--ink)] tracking-tight">
                Roll<em>Call</em> <span className="font-serif italic font-normal text-[var(--color-booked)]">Catering</span>
              </h3>
              <p className="text-[11px] font-sans font-medium text-[var(--ink-muted)]">
                Order Nº 108 · pick-up & banquet
              </p>
            </div>

            {/* Headcount Stepper */}
            <div className="bg-[var(--bg-sunken)] p-2.5 rounded-xl border border-[var(--line-subtle)] space-y-1.5">
              <div className="flex items-center justify-between text-xs font-clash font-bold text-[var(--ink)]">
                <span className="flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-[var(--color-copper)]" />
                  <span>Headcount:</span>
                </span>
                <span className="font-mono text-sm text-[var(--color-vacant)] font-black">
                  {headcount} Guests
                </span>
              </div>

              <div className="flex items-center justify-between gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setHeadcount((c) => Math.max(100, c - 50));
                  }}
                  className="w-7 h-7 rounded-lg bg-white border border-[var(--line-strong)] font-bold text-xs text-[var(--ink)] hover:bg-stone-50 flex items-center justify-center shadow-xs"
                >
                  <Minus className="w-3 h-3" />
                </button>

                <div className="flex items-center gap-1">
                  {[300, 500, 800, 1200].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setHeadcount(preset);
                      }}
                      className={`px-2 py-0.5 rounded-md text-[10px] font-clash font-bold transition-all ${
                        headcount === preset
                          ? 'bg-[var(--color-copper)] text-white shadow-xs'
                          : 'bg-white text-[var(--ink-muted)] border border-[var(--line-default)]'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setHeadcount((c) => c + 50);
                  }}
                  className="w-7 h-7 rounded-lg bg-white border border-[var(--line-strong)] font-bold text-xs text-[var(--ink)] hover:bg-stone-50 flex items-center justify-center shadow-xs"
                >
                  <Plus className="w-3 h-3" />
                </button>
              </div>
            </div>

            {/* Plated Dishes List */}
            <div className="space-y-1 max-h-36 overflow-y-auto pr-1 text-xs">
              {selectedDishes.length === 0 ? (
                <div className="py-3 text-center text-xs font-sans text-stone-400 italic">
                  Leaf is empty. Pick your dishes below.
                </div>
              ) : (
                selectedDishes.map((dish) => (
                  <div key={dish.id} className="flex justify-between items-center text-stone-800 py-0.5 border-b border-[color-mix(in_srgb,var(--bg-sunken)_60%,transparent)]">
                    <span className="truncate pr-2 font-clash font-medium text-xs">
                      {getShortName(dish)}
                    </span>
                    <span className="font-mono font-bold text-[var(--ink)]">₹{dish.ratePerGuest || 75}</span>
                  </div>
                ))
              )}
            </div>

            {/* Chef's Note Card */}
            <div className="bg-[var(--bg-sunken)] p-2 rounded-xl border border-[var(--line-strong)] text-[11px] space-y-0.5">
              <span className="text-[10px] font-clash font-bold uppercase tracking-wider text-[#854d0e] block">
                Chef&apos;s note
              </span>
              <h4 className="font-clash font-bold text-xs text-[var(--ink)]">
                {selectedDishIds.length >= 6 ? 'Royal banquet feast ready' : 'Warming up…'}
              </h4>
              <p className="text-[11px] text-stone-700 font-sans leading-tight">
                {selectedDishIds.length >= 6
                  ? 'All cooked in 100% Gir cow desi ghee & live woodfires.'
                  : 'Your fresh banana leaf is on the cutting board.'}
              </p>
            </div>

            {/* Total Section */}
            <div className="border-t-2 border-dashed border-[var(--line-default)] pt-2 space-y-1">
              <div className="flex justify-between items-baseline">
                <span className="font-clash text-xs font-bold text-[var(--ink-muted)]">Total</span>
                <b className="font-clash text-2xl font-bold text-[var(--ink)] tracking-tight">
                  ₹{totalBanquetCost.toLocaleString('en-IN')}
                </b>
              </div>
              <div className="text-[10px] text-stone-500 text-right font-mono">
                ₹{plateRate}/plate · {approxPaneerKg}kg Paneer · {approxGheeKg}kg Ghee
              </div>
            </div>

            {/* Action Buttons (Checkout / Start over) */}
            <div className="flex items-center gap-2 pt-1">
              <Button3D
                variant="booked"
                onClick={handleWhatsAppBooking}
                className="flex-1 py-3 text-xs font-clash"
              >
                <MessageSquare className="w-3.5 h-3.5 mr-1" />
                <span>Checkout ↗</span>
              </Button3D>

              <button
                type="button"
                onClick={handleStartOver}
                className="px-3 py-3 rounded-xl text-xs font-clash font-bold bg-[var(--bg-surface)] hover:bg-stone-50 border border-[var(--line-strong)] text-[var(--ink)] shadow-xs transition-all flex items-center justify-center gap-1"
                title="Start over: Clears all dishes from the leaf"
              >
                <RotateCcw className="w-3 h-3 text-stone-500" />
                <span>Start over</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 3. BOTTOM FLOATING INGREDIENT SHELF (.shelf) - Exactly matching Roll Call benchmark */}
      <div className="relative pt-2">
        {/* Floating Instruction Tag */}
        <span className="absolute right-6 -top-1 font-serif italic text-sm text-[var(--color-booked)] pointer-events-none transform -rotate-2">
          drag a filling onto the leaf ↓
        </span>

        {/* The White Translucent Floating Shelf */}
        <div
          className="w-full max-w-[1200px] mx-auto p-3 sm:p-4 rounded-3xl grid grid-cols-5 sm:grid-cols-5 lg:grid-cols-10 gap-2 items-center justify-center"
          style={{
            background: 'rgba(255, 253, 246, 0.92)',
            backdropFilter: 'blur(12px)',
            boxShadow: '0 10px 26px rgba(29, 42, 31, 0.12), inset 0 0 0 1px #ffffff',
          }}
        >
          {MASTER_DISHES.map((dish) => {
            const isSelected = selectedDishIds.includes(dish.id);

            return (
              <div
                key={dish.id}
                onClick={() => toggleDish(dish.id)}
                className={`group relative flex flex-col items-center gap-1 p-2 rounded-2xl cursor-pointer select-none transition-all duration-200 ${
                  isSelected ? 'bg-white shadow-xs' : 'hover:bg-white/80 hover:-translate-y-1'
                }`}
              >
                {/* Active Indicator Dot on top right */}
                {isSelected && (
                  <span className="absolute top-1.5 right-2 w-2 h-2 rounded-full bg-[var(--color-booked)] shadow-xs" />
                )}

                {/* Pure Food Cutout (No bowl, no background frame, transparent SVG) */}
                <div className="w-14 h-14 flex items-center justify-center transition-transform group-hover:scale-110">
                  <FoodShelfIcon id={dish.id} size={56} />
                </div>

                {/* Clean Food Name in Clash Display */}
                <b className="font-clash text-xs font-semibold text-[var(--ink)] tracking-tight text-center leading-tight whitespace-nowrap">
                  {getShortName(dish)}
                </b>

                {/* Price in clean muted/red font */}
                <small
                  className={`text-[11px] font-bold ${
                    isSelected ? 'text-[var(--color-booked)]' : 'text-[var(--ink-muted)]'
                  }`}
                >
                  ₹{dish.ratePerGuest || 75}
                </small>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}