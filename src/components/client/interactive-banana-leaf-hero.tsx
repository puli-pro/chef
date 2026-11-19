'use client';

import React, { useState } from 'react';
import { MASTER_DISHES } from '@/lib/mock-data';
import { Dish } from '@/types/catering';
import { soundEngine } from '@/lib/sound';
import { Button3D } from '@/components/ui/button-3d';
import confetti from 'canvas-confetti';
import {
  Sparkles,
  RotateCcw,
  MessageSquare,
  Flame,
  Check,
  ChevronRight,
  ShieldCheck,
  Award,
  Users,
  Plus,
  Minus,
  UtensilsCrossed,
  Layers,
} from 'lucide-react';

export type PlatterSurface = 'banana_leaf' | 'brass_thali' | 'silver_platter';

export function InteractiveBananaLeafHero() {
  // Selected dish IDs on the banana leaf
  // Default feast pre-loaded with signature dishes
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

  // Start Over: Clears leaf completely back to pristine surface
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

  // Calculate pricing
  const selectedDishes = MASTER_DISHES.filter((d) => selectedDishIds.includes(d.id));
  const baseRate = selectedDishes.reduce((sum, d) => sum + (d.ratePerGuest || 75), 0);
  const plateRate = Math.max(350, baseRate);
  const totalBanquetCost = plateRate * headcount;

  // Approximate groceries for transparency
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

    const dishList = selectedDishes.map((d) => `• ${d.name} (${d.vernacularName})`).join('\n');
    const message = `Namaste Chef Anand Maharaj! 🙏\n\nI want to book Royal Wedding Catering for:\n👥 *Headcount:* ${headcount} Guests\n🍽️ *Platter Choice:* ${
      platterSurface === 'banana_leaf'
        ? 'Fresh Banana Leaf (Vazhaillai)'
        : platterSurface === 'brass_thali'
        ? 'Royal Brass Thali'
        : 'Silver Platter'
    }\n💰 *Estimated Rate:* ₹${plateRate}/plate (Total: ₹${totalBanquetCost.toLocaleString('en-IN')})\n\n*Selected Feast Menu:*\n${dishList}\n\nPlease check muhurat date availability for our wedding banquet!`;

    const encoded = encodeURIComponent(message);
    window.open(`https://wa.me/919820154321?text=${encoded}`, '_blank');
  };

  const isDishPlated = (id: string) => selectedDishIds.includes(id);

  return (
    <section className="w-full space-y-6">
      {/* 1. HERO TITLE & HEADLINE */}
      <div className="text-center max-w-4xl mx-auto space-y-3 pt-2">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#faecd0] border border-[#d8be8d] text-[#784615] text-xs font-black uppercase tracking-widest shadow-xs">
          <Award className="w-4 h-4 text-[#c97a3e]" />
          <span>Master Chef Anand Maharaj • 25+ Years of Royal Catering</span>
        </div>

        <h1 className="text-3xl sm:text-5xl lg:text-6xl font-serif font-black tracking-tight text-[var(--ink)] leading-tight">
          Craft your royal wedding feast.
          <span className="block text-xl sm:text-3xl lg:text-4xl text-[var(--color-copper)] italic font-serif font-bold mt-1">
            Grand Wedding Feasts & Auspicious Banquets, Cooked Live with Royal Precision.
          </span>
        </h1>

        <p className="text-sm sm:text-base text-[var(--ink-muted)] max-w-3xl mx-auto font-sans leading-relaxed">
          Cooked live on site over fragrant firewood and pure brass cauldrons. Pour the pure Gir cow desi ghee,
          ladle 16-hour Bukhara dal, pile steaming saffron basmati, and customize your royal wedding leaf.
        </p>
      </div>

      {/* 2. THE 3-COLUMN INTERACTIVE HERO STAGE (Inspired by Roll Call benchmark) */}
      <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6 items-start pt-2">
        {/* LEFT COLUMN: LIVE PREP TOOLS & SPATULA */}
        <div className="lg:col-span-3 flex flex-col items-center lg:items-start gap-5">
          {/* Surface Material Switcher */}
          <div className="w-full bg-[#f4ecd9] p-2.5 rounded-2xl border-2 border-[#d6c7a8] shadow-xs space-y-2">
            <span className="text-[11px] font-black uppercase tracking-wider text-[var(--ink-muted)] block text-center lg:text-left">
              Platter Canvas
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setPlatterSurface('banana_leaf');
                }}
                className={`py-2 px-1 text-center rounded-xl text-xs font-bold transition-all ${
                  platterSurface === 'banana_leaf'
                    ? 'bg-[#1b4329] text-white shadow-sm scale-102'
                    : 'text-[var(--ink)] hover:bg-[#e8dcbf]'
                }`}
              >
                🌿 Banana Leaf
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setPlatterSurface('brass_thali');
                }}
                className={`py-2 px-1 text-center rounded-xl text-xs font-bold transition-all ${
                  platterSurface === 'brass_thali'
                    ? 'bg-[#c97a3e] text-white shadow-sm scale-102'
                    : 'text-[var(--ink)] hover:bg-[#e8dcbf]'
                }`}
              >
                ✨ Brass Thali
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setPlatterSurface('silver_platter');
                }}
                className={`py-2 px-1 text-center rounded-xl text-xs font-bold transition-all ${
                  platterSurface === 'silver_platter'
                    ? 'bg-stone-700 text-white shadow-sm scale-102'
                    : 'text-[var(--ink)] hover:bg-[#e8dcbf]'
                }`}
              >
                👑 Silver Plate
              </button>
            </div>
          </div>

          {/* Tool 1: Traditional Brass Desi Ghee Saucer with Spoon */}
          <div className="w-full bg-[var(--paper)] p-4 rounded-3xl border-2 border-[#dfd1b5] shadow-md relative group flex flex-col items-center text-center">
            {/* Animated pointer hint */}
            <div className="absolute -top-3 left-4 bg-amber-500 text-amber-950 font-black text-[10px] px-2.5 py-0.5 rounded-full uppercase shadow-xs tracking-wider animate-bounce">
              pour desi ghee ↘
            </div>

            <div
              onClick={handlePourGhee}
              role="button"
              tabIndex={0}
              className="w-28 h-28 relative cursor-pointer my-2 transition-transform duration-300 hover:scale-105 active:scale-95 select-none"
              title="Click to pour hot Gir Cow Desi Ghee over the leaf"
            >
              {/* Brass Saucer */}
              <div className="w-full h-full rounded-full bg-gradient-to-br from-amber-300 via-amber-500 to-amber-700 p-2 shadow-xl border-4 border-amber-600 flex items-center justify-center relative">
                {/* Molten Golden Ghee inside */}
                <div className="w-full h-full rounded-full bg-gradient-to-tr from-amber-400 via-yellow-300 to-amber-500 shadow-inner flex items-center justify-center relative overflow-hidden">
                  <div className="absolute inset-1 rounded-full border border-yellow-100/60" />
                  <span className="text-xl">🧈</span>
                  {/* Saffron Strands floating */}
                  <span className="absolute top-3 left-5 w-3 h-0.5 bg-red-600 rotate-45 rounded-full" />
                  <span className="absolute bottom-4 right-6 w-3 h-0.5 bg-red-600 -rotate-12 rounded-full" />
                </div>
              </div>

              {/* Wooden / Brass Ladle Dipping in */}
              <div
                className={`absolute -right-2 -top-2 w-12 h-20 transition-transform duration-300 pointer-events-none origin-bottom-right ${
                  gheePouring ? 'rotate-[-35deg] translate-x-2 -translate-y-2' : 'rotate-12 group-hover:rotate-6'
                }`}
              >
                <div className="w-3 h-16 bg-amber-900 rounded-full mx-auto shadow-md border border-amber-950" />
                <div className="w-8 h-8 rounded-full bg-amber-500 -mt-2 border-2 border-amber-700 shadow-sm" />
              </div>
            </div>

            <span className="text-xs font-bold text-[var(--ink)] block">100% Gir Cow A2 Desi Ghee</span>
            <span className="text-[11px] text-[var(--ink-muted)]">Tap bowl to drizzle hot ghee over dishes</span>
          </div>

          {/* Tool 2: Copper Handi with Saffron Rice */}
          <div className="w-full bg-[var(--paper)] p-4 rounded-3xl border-2 border-[#dfd1b5] shadow-md relative group flex flex-col items-center text-center">
            {/* Animated pointer hint */}
            <div className="absolute -top-3 right-4 bg-orange-500 text-white font-black text-[10px] px-2.5 py-0.5 rounded-full uppercase shadow-xs tracking-wider animate-bounce">
              ladle basmati rice ↓
            </div>

            <div
              onClick={handleLadleRice}
              role="button"
              tabIndex={0}
              className="w-28 h-28 relative cursor-pointer my-2 transition-transform duration-300 hover:scale-105 active:scale-95 select-none"
              title="Click to ladle steaming saffron basmati rice onto the leaf"
            >
              {/* Hammered Copper Handi */}
              <div className="w-full h-full rounded-full bg-gradient-to-br from-orange-400 via-amber-700 to-amber-900 p-2 shadow-xl border-4 border-amber-800 flex items-center justify-center relative">
                {/* Steaming Saffron Rice inside */}
                <div className="w-full h-full rounded-full bg-gradient-to-tr from-amber-200 via-amber-300 to-yellow-100 shadow-inner flex items-center justify-center relative overflow-hidden">
                  <span className="text-2xl">🍚</span>
                  {/* Steam particles */}
                  <div className="absolute -top-1 font-mono text-xs opacity-75 animate-steam">☁</div>
                </div>
              </div>

              {/* Rice Shovel / Spoon */}
              <div className="absolute -left-2 top-0 w-8 h-16 rotate-[-25deg] pointer-events-none group-hover:rotate-[-15deg] transition-transform">
                <div className="w-2.5 h-12 bg-amber-800 rounded-full mx-auto shadow-xs" />
                <div className="w-6 h-6 rounded-b-xl bg-amber-500 -mt-1 border border-amber-700" />
              </div>
            </div>

            <span className="text-xs font-bold text-[var(--ink)] block">Awadhi Dum Basmati Handi</span>
            <span className="text-[11px] text-[var(--ink-muted)]">Tap to ladle fragrant saffron rice mound</span>
          </div>
        </div>

        {/* CENTER COLUMN: ARTISANAL CUTTING BOARD & BANANA LEAF (DIRECT FOOD PLACEMENT - NO BOWLS!) */}
        <div className="lg:col-span-6 flex flex-col items-center">
          {/* Fullness Indicator Bar */}
          <div className="w-full max-w-lg flex items-center justify-between px-3 py-1.5 mb-2 bg-[#f4ecd9] rounded-xl border border-[#dfd1b5] text-xs">
            <span className="font-bold text-[var(--ink)] flex items-center gap-1.5">
              <span>🌿 Platter Balance:</span>
              <span className="font-mono text-[var(--color-copper)]">{selectedDishIds.length} / 10 Delicacies</span>
            </span>
            <span className="text-[11px] font-semibold text-[var(--ink-muted)]">
              {selectedDishIds.length >= 6 ? '✨ Auspicious Grand Feast' : 'Tap bottom dock to add dishes'}
            </span>
          </div>

          {/* Circular Teak Wood Cutting Board (.board) */}
          <div
            className={`w-full max-w-[540px] aspect-square rounded-full p-6 sm:p-8 relative transition-all duration-500 select-none ${
              isLeafWrapped ? 'leaf-folded' : ''
            }`}
            style={{
              background: 'radial-gradient(circle at 45% 40%, #7d441e 0%, #572d12 60%, #361908 100%)',
              boxShadow:
                'inset 0 4px 10px rgba(255,255,255,0.2), inset 0 -8px 20px rgba(0,0,0,0.6), 0 24px 38px rgba(29, 42, 31, 0.45)',
              border: '10px solid #4a240e',
            }}
          >
            {/* Board Woodgrain Details */}
            <div className="absolute inset-2 rounded-full border border-amber-900/40 pointer-events-none" />
            <div className="absolute inset-4 rounded-full border border-amber-950/30 pointer-events-none" />

            {/* THE BANANA LEAF OR ALTERNATIVE SURFACE (Fills the wooden board) */}
            <div
              className={`w-full h-full relative overflow-hidden transition-all duration-500 shadow-2xl flex items-center justify-center ${
                platterSurface === 'banana_leaf'
                  ? 'rounded-[46px] border-4 border-[#2b5936]'
                  : platterSurface === 'brass_thali'
                  ? 'rounded-full border-8 border-amber-600'
                  : 'rounded-full border-8 border-stone-300'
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
                  className="absolute inset-0 w-full h-full pointer-events-none opacity-45"
                  viewBox="0 0 500 500"
                  fill="none"
                >
                  {/* Central Stem Rib */}
                  <path
                    d="M 50 250 Q 250 246 450 250"
                    stroke="#a7f3d0"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                  {/* Lateral Angled Ribs */}
                  {Array.from({ length: 16 }).map((_, i) => {
                    const x = 70 + i * 24;
                    return (
                      <g key={`leaf-rib-${i}`} stroke="#86efac" strokeWidth="1.6" opacity="0.6">
                        <path d={`M ${x} 250 Q ${x + 20} 150 ${x + 8} 50`} />
                        <path d={`M ${x} 250 Q ${x + 20} 350 ${x + 8} 450`} />
                      </g>
                    );
                  })}
                  {/* Traditional Salt Pinch Marker at Top-Left */}
                  <circle cx="90" cy="110" r="6" fill="#ffffff" opacity="0.8" />
                  <text x="82" y="96" fill="#dcfce7" fontSize="10" fontWeight="bold">
                    Salt
                  </text>
                </svg>
              )}

              {/* Empty Leaf State Prompt */}
              {selectedDishIds.length === 0 && (
                <div className="text-center p-6 bg-black/20 rounded-2xl backdrop-blur-xs max-w-xs z-10 border border-white/20 animate-pulse">
                  <span className="text-3xl block mb-1">🌿</span>
                  <span className="text-sm font-bold text-emerald-100 block">Fresh Clean Leaf</span>
                  <span className="text-xs text-emerald-200/80">
                    Click dishes from the tray below to start plating your wedding feast!
                  </span>
                </div>
              )}

              {/* ------------------------------------------------------------- */}
              {/* DIRECT-ON-LEAF FOOD RENDERING (ABSOLUTELY NO BOWLS/KATORIS!) */}
              {/* ------------------------------------------------------------- */}

              {/* 1. SAFFRON DUM BIRYANI (Mound directly in center of leaf) */}
              {isDishPlated('dish-biryani') && (
                <div
                  onClick={() => toggleDish('dish-biryani')}
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 cursor-pointer group animate-drop-food"
                  title="Hyderabadi Saffron Dum Basmati • Click to remove"
                >
                  <div className="relative w-36 h-36 sm:w-44 sm:h-44 rounded-full flex items-center justify-center">
                    {/* Steaming golden basmati rice grains texture */}
                    <div
                      className="w-full h-full rounded-full shadow-2xl relative overflow-hidden"
                      style={{
                        background:
                          'radial-gradient(circle at 45% 45%, #fde047 0%, #eab308 55%, #ca8a04 100%)',
                        boxShadow: '0 10px 20px rgba(0,0,0,0.45)',
                      }}
                    >
                      {/* Individual rice grain specs & textures */}
                      <div className="absolute inset-0 opacity-40 bg-[radial-gradient(#78350f_1px,transparent_1px)] [background-size:6px_6px]" />

                      {/* Fried Onions (Birista) scattered */}
                      <span className="absolute top-8 left-10 w-6 h-1 bg-[#451a03] rounded-full rotate-25 shadow-xs" />
                      <span className="absolute top-14 right-10 w-7 h-1.5 bg-[#451a03] rounded-full -rotate-40 shadow-xs" />
                      <span className="absolute bottom-10 left-12 w-5 h-1 bg-[#451a03] rounded-full rotate-12 shadow-xs" />

                      {/* Roasted Cashews & Cardamom */}
                      <span className="absolute top-12 left-1/2 -translate-x-1/2 w-4 h-3 bg-amber-100 rounded-full border border-amber-300 shadow-xs" />
                      <span className="absolute bottom-12 right-12 w-3.5 h-2.5 bg-amber-100 rounded-full border border-amber-300 shadow-xs" />

                      {/* Fresh mint & coriander leaf */}
                      <span className="absolute top-9 left-1/2 w-4 h-4 bg-emerald-600 rounded-tr-xl rounded-bl-xl shadow-xs" />
                      <span className="absolute bottom-9 left-14 w-3 h-3 bg-emerald-600 rounded-tr-lg rounded-bl-lg shadow-xs" />

                      {/* Rising steam animation */}
                      <div className="absolute -top-2 left-1/2 -translate-x-1/2 font-mono text-sm opacity-80 animate-steam text-amber-100">
                        ☁
                      </div>
                      <div className="absolute top-2 left-1/3 font-mono text-xs opacity-75 animate-steam-delayed text-amber-100">
                        ☁
                      </div>
                    </div>

                    {/* Badge on Hover */}
                    <span className="absolute -bottom-2 bg-amber-950/90 text-amber-200 text-[10px] font-bold px-2 py-0.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-md">
                      Saffron Dum Biryani ✕
                    </span>
                  </div>
                </div>
              )}

              {/* 2. BUKHARA DAL MAKHANI (Velvety dark lentil puddle with melting butter - NO BOWL!) */}
              {isDishPlated('dish-dal-makhani') && (
                <div
                  onClick={() => toggleDish('dish-dal-makhani')}
                  className="absolute top-[18%] left-1/2 -translate-x-1/2 z-25 cursor-pointer group animate-drop-food"
                  title="Bukhara Dal Makhani • Cooked 16h • Click to remove"
                >
                  <div className="relative w-28 h-24 sm:w-32 sm:h-28 rounded-[40%_60%_70%_30%] flex items-center justify-center">
                    {/* Dark Velvety Dal Pool directly on the leaf */}
                    <div
                      className="w-full h-full rounded-[45%_55%_65%_35%] shadow-xl relative overflow-hidden flex items-center justify-center"
                      style={{
                        background:
                          'radial-gradient(circle at 45% 40%, #522510 0%, #301407 65%, #190a03 100%)',
                        boxShadow: '0 8px 18px rgba(0,0,0,0.5)',
                      }}
                    >
                      {/* Cream Swirl ribbon */}
                      <div className="absolute inset-2 border-2 border-amber-100/40 rounded-full opacity-70" />

                      {/* Melting White Butter (Makhan) Dollop */}
                      <div className="w-7 h-7 rounded-full bg-gradient-to-br from-white via-amber-50 to-amber-100 shadow-md border border-amber-200 animate-butter-melt flex items-center justify-center">
                        <span className="w-3 h-3 rounded-full bg-amber-200/50" />
                      </div>

                      {/* Steam wisp */}
                      <div className="absolute -top-1 right-3 font-mono text-[10px] opacity-75 animate-steam text-amber-200">
                        ☁
                      </div>
                    </div>

                    <span className="absolute -bottom-2 bg-stone-900/90 text-amber-200 text-[10px] font-bold px-2 py-0.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-md">
                      Bukhara Dal ✕
                    </span>
                  </div>
                </div>
              )}

              {/* 3. SHAHI MALAI PANEER (Golden cashew gravy with paneer cubes - NO BOWL!) */}
              {isDishPlated('dish-shahi-paneer') && (
                <div
                  onClick={() => toggleDish('dish-shahi-paneer')}
                  className="absolute top-[24%] right-[10%] z-25 cursor-pointer group animate-drop-food"
                  title="Shahi Malai Paneer • Cashew Gravy • Click to remove"
                >
                  <div className="relative w-28 h-24 sm:w-32 sm:h-26 flex items-center justify-center">
                    {/* Rich Orange Makhani Gravy puddle directly on leaf */}
                    <div
                      className="w-full h-full rounded-[50%_40%_60%_45%] shadow-xl relative overflow-hidden p-2 flex items-center justify-center"
                      style={{
                        background:
                          'radial-gradient(circle at 40% 35%, #ea580c 0%, #c2410c 60%, #7c2d12 100%)',
                        boxShadow: '0 8px 16px rgba(0,0,0,0.45)',
                      }}
                    >
                      {/* Soft white Paneer Cubes resting in gravy */}
                      <div className="relative flex items-center gap-1.5 flex-wrap justify-center">
                        <span className="w-5 h-5 bg-white rounded-xs shadow-md border-t-2 border-amber-300 transform -rotate-6" />
                        <span className="w-4.5 h-4.5 bg-white rounded-xs shadow-md border-t-2 border-amber-300 transform rotate-12" />
                        <span className="w-4 h-4 bg-white rounded-xs shadow-md border-t-2 border-amber-300 transform -rotate-15" />
                      </div>

                      {/* Cream drizzle swirl */}
                      <span className="absolute inset-x-2 top-2 h-1 bg-white/60 rounded-full blur-[0.5px]" />
                    </div>

                    <span className="absolute -bottom-2 bg-stone-900/90 text-amber-200 text-[10px] font-bold px-2 py-0.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-md">
                      Shahi Paneer ✕
                    </span>
                  </div>
                </div>
              )}

              {/* 4. TANDOORI BUTTER NAAN (Folded charred flatbread on the leaf) */}
              {isDishPlated('dish-butter-naan') && (
                <div
                  onClick={() => toggleDish('dish-butter-naan')}
                  className="absolute bottom-[16%] right-[8%] z-30 cursor-pointer group animate-drop-food"
                  title="Tandoori Butter Naan • Clay Oven Baked • Click to remove"
                >
                  <div className="relative w-28 h-24 sm:w-34 sm:h-28 flex items-center justify-center">
                    {/* Charred blistered teardrop flatbread */}
                    <div
                      className="w-full h-full rounded-[30%_70%_50%_50%] shadow-2xl relative overflow-hidden border-2 border-amber-400/50"
                      style={{
                        background:
                          'linear-gradient(135deg, #fef3c7 0%, #fde68a 50%, #d97706 100%)',
                        boxShadow: '0 10px 22px rgba(0,0,0,0.45)',
                      }}
                    >
                      {/* Charred tandoori blister marks */}
                      <span className="absolute top-4 left-6 w-3 h-2 bg-[#451a03] rounded-full opacity-80" />
                      <span className="absolute bottom-5 right-6 w-4 h-2.5 bg-[#451a03] rounded-full opacity-85" />
                      <span className="absolute top-8 right-8 w-2 h-2 bg-[#451a03] rounded-full opacity-70" />

                      {/* Melted Desi Ghee sheen */}
                      <div className="absolute inset-0 bg-gradient-to-tr from-yellow-300/30 to-transparent" />

                      {/* Chopped cilantro speckles */}
                      <span className="absolute top-5 right-5 w-1.5 h-1.5 bg-emerald-700 rounded-full" />
                      <span className="absolute bottom-4 left-8 w-1.5 h-1.5 bg-emerald-700 rounded-full" />
                    </div>

                    <span className="absolute -bottom-2 bg-stone-900/90 text-amber-200 text-[10px] font-bold px-2 py-0.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-md">
                      Butter Naan ✕
                    </span>
                  </div>
                </div>
              )}

              {/* 5. AMRITSARI PANEER TIKKA (Skewered charred red cubes on leaf) */}
              {isDishPlated('dish-paneer-tikka') && (
                <div
                  onClick={() => toggleDish('dish-paneer-tikka')}
                  className="absolute top-[22%] left-[12%] z-25 cursor-pointer group animate-drop-food"
                  title="Amritsari Paneer Tikka • Charred Tandoor • Click to remove"
                >
                  <div className="relative w-28 h-22 sm:w-30 sm:h-24 flex items-center justify-center">
                    {/* Charred Tandoor Paneer Skewer directly on leaf */}
                    <div className="flex items-center gap-1 bg-amber-950/40 p-1.5 rounded-2xl shadow-lg border border-amber-900/30">
                      {/* Cube 1 */}
                      <div className="w-6 h-6 rounded-xs bg-red-600 border border-red-800 shadow-md relative overflow-hidden flex items-center justify-center">
                        <span className="absolute inset-0 bg-[linear-gradient(45deg,#b91c1c_25%,#7f1d1d_75%)]" />
                        <span className="w-2.5 h-1 bg-black/60 rounded-full z-10" />
                      </div>
                      {/* Green Pepper Ring */}
                      <div className="w-5 h-5 rounded-xs bg-emerald-600 border border-emerald-800 shadow-xs" />
                      {/* Cube 2 */}
                      <div className="w-6 h-6 rounded-xs bg-red-600 border border-red-800 shadow-md relative overflow-hidden flex items-center justify-center">
                        <span className="absolute inset-0 bg-[linear-gradient(45deg,#b91c1c_25%,#7f1d1d_75%)]" />
                        <span className="w-2.5 h-1 bg-black/60 rounded-full z-10" />
                      </div>
                      {/* Onion Petal */}
                      <div className="w-4 h-5 rounded-full bg-pink-300 border border-pink-400" />
                    </div>

                    <span className="absolute -bottom-2 bg-stone-900/90 text-amber-200 text-[10px] font-bold px-2 py-0.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-md">
                      Paneer Tikka ✕
                    </span>
                  </div>
                </div>
              )}

              {/* 6. ANGOORI GULAB JAMUN (Sweet corner with saffron syrup puddle) */}
              {isDishPlated('dish-gulab-jamun') && (
                <div
                  onClick={() => toggleDish('dish-gulab-jamun')}
                  className="absolute bottom-[18%] left-[10%] z-25 cursor-pointer group animate-drop-food"
                  title="Angoori Gulab Jamun • Saffron Rose Syrup • Click to remove"
                >
                  <div className="relative w-24 h-22 sm:w-28 sm:h-24 flex items-center justify-center">
                    {/* Clear Sugar-Syrup puddle */}
                    <div className="w-full h-full rounded-full bg-amber-500/25 p-2 flex items-center justify-center gap-1.5 shadow-md border border-amber-400/30">
                      {/* Dumpling 1 */}
                      <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#78350f] via-[#451a03] to-[#290e02] shadow-xl border border-amber-900 relative flex items-center justify-center">
                        <span className="w-2 h-1 bg-white/40 rounded-full absolute top-1 left-2" />
                      </div>
                      {/* Dumpling 2 */}
                      <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#78350f] via-[#451a03] to-[#290e02] shadow-xl border border-amber-900 relative flex items-center justify-center">
                        <span className="w-2 h-1 bg-white/40 rounded-full absolute top-1 left-2" />
                        {/* Pistachio speckle */}
                        <span className="w-1.5 h-0.5 bg-emerald-400 rounded-full absolute bottom-1 right-2" />
                      </div>
                    </div>

                    <span className="absolute -bottom-2 bg-stone-900/90 text-amber-200 text-[10px] font-bold px-2 py-0.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-md">
                      Gulab Jamun ✕
                    </span>
                  </div>
                </div>
              )}

              {/* 7. CRISPY ROASTED PAPAD (Tilted disc on the right edge) */}
              {isDishPlated('dish-papad') && (
                <div
                  onClick={() => toggleDish('dish-papad')}
                  className="absolute top-[48%] right-[6%] -translate-y-1/2 z-22 cursor-pointer group animate-drop-food"
                  title="Roasted Urad Papad • Click to remove"
                >
                  <div className="relative w-24 h-24 sm:w-28 sm:h-28 flex items-center justify-center">
                    <div
                      className="w-full h-full rounded-full shadow-lg relative border border-yellow-500/50 transform rotate-15"
                      style={{
                        background:
                          'radial-gradient(circle at 45% 45%, #fef08a 0%, #facc15 65%, #ca8a04 100%)',
                      }}
                    >
                      {/* Burnt lentil bubbles */}
                      <span className="absolute top-3 left-6 w-1.5 h-1.5 bg-amber-950 rounded-full" />
                      <span className="absolute bottom-6 right-5 w-2 h-1 bg-amber-950 rounded-full" />
                      <span className="absolute top-10 right-8 w-1 h-1 bg-amber-950 rounded-full" />
                    </div>

                    <span className="absolute -bottom-2 bg-stone-900/90 text-amber-200 text-[10px] font-bold px-2 py-0.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-md">
                      Crispy Papad ✕
                    </span>
                  </div>
                </div>
              )}

              {/* 8. CHUTNEYS & SALT PINCH (Traditional top-left corner) */}
              {isDishPlated('dish-chutneys') && (
                <div
                  onClick={() => toggleDish('dish-chutneys')}
                  className="absolute top-[12%] left-[16%] z-25 cursor-pointer group animate-drop-food"
                  title="Mint Chutney, Mango Chunda & Lemon Wedge • Click to remove"
                >
                  <div className="flex items-center gap-1.5">
                    {/* Emerald Mint Chutney dollop */}
                    <div className="w-6 h-6 rounded-full bg-emerald-600 shadow-md border border-emerald-400 flex items-center justify-center" />
                    {/* Amber Mango Chunda dollop */}
                    <div className="w-6 h-6 rounded-full bg-amber-500 shadow-md border border-amber-300 flex items-center justify-center" />
                    {/* Lemon Wedge */}
                    <div className="w-5 h-3 rounded-t-full bg-yellow-400 border border-yellow-600 shadow-xs rotate-[-30deg]" />
                  </div>

                  <span className="absolute -bottom-4 bg-stone-900/90 text-amber-200 text-[10px] font-bold px-2 py-0.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-md">
                    Chutneys ✕
                  </span>
                </div>
              )}

              {/* 9. KERALA BANANA CHIPS (Bottom center) */}
              {isDishPlated('dish-banana-chips') && (
                <div
                  onClick={() => toggleDish('dish-banana-chips')}
                  className="absolute bottom-[10%] left-1/2 -translate-x-1/2 z-22 cursor-pointer group animate-drop-food"
                  title="Crispy Coconut Banana Wafers • Click to remove"
                >
                  <div className="flex items-center -space-x-2">
                    <span className="w-6 h-6 rounded-full bg-yellow-300 border border-yellow-500 shadow-sm block" />
                    <span className="w-6 h-6 rounded-full bg-yellow-400 border border-yellow-500 shadow-sm block" />
                    <span className="w-6 h-6 rounded-full bg-yellow-300 border border-yellow-500 shadow-sm block" />
                  </div>
                </div>
              )}

              {/* 10. GIR COW DESI GHEE DRIZZLE (Golden streams running over rice & dal) */}
              {isDishPlated('dish-desi-ghee') && (
                <svg
                  className="absolute inset-0 w-full h-full pointer-events-none z-35 animate-ghee-flow"
                  viewBox="0 0 500 500"
                  fill="none"
                >
                  <path
                    d="M 230 180 Q 250 250 240 290 Q 235 320 255 350"
                    stroke="#fde047"
                    strokeWidth="4"
                    strokeLinecap="round"
                    filter="drop-shadow(0 2px 4px rgba(234, 179, 8, 0.7))"
                  />
                  <path
                    d="M 270 200 Q 280 240 265 280"
                    stroke="#facc15"
                    strokeWidth="3"
                    strokeLinecap="round"
                    opacity="0.9"
                  />
                </svg>
              )}
            </div>
          </div>

          {/* Interactive Stage Controls under the Board */}
          <div className="flex items-center gap-3 mt-4">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setIsLeafWrapped(!isLeafWrapped);
              }}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-[#efe5ce] hover:bg-[#e4d7bf] border border-[#d6c7a8] text-[var(--ink)] flex items-center gap-1.5 shadow-xs transition-all"
            >
              <Layers className="w-3.5 h-3.5 text-[var(--color-copper)]" />
              <span>{isLeafWrapped ? 'Unroll Leaf ↺' : 'Fold & Wrap Leaf 🌿'}</span>
            </button>

            <button
              type="button"
              onClick={handleStartOver}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-[#fffdf6] hover:bg-stone-100 border border-[#d6c7a8] text-[var(--ink)] flex items-center gap-1.5 shadow-xs transition-all"
            >
              <RotateCcw className="w-3.5 h-3.5 text-stone-500" />
              <span>Start over ↺</span>
            </button>
          </div>
        </div>

        {/* RIGHT COLUMN: TILTED KITCHEN ORDER TICKET (KOT RECEIPT) */}
        <div className="lg:col-span-3 flex flex-col items-center lg:items-end">
          <div className="w-full max-w-sm paper-ticket p-6 rounded-2xl border-2 border-[#dfd1b5] shadow-2xl space-y-4 transform lg:rotate-1 hover:rotate-0 transition-transform duration-300">
            {/* Ticket Header */}
            <div className="border-b-2 border-dashed border-[#dfd1b5] pb-3 text-center space-y-0.5">
              <span className="font-serif italic font-extrabold text-xl text-[var(--ink)] tracking-wider">
                CHEF-OS
              </span>
              <span className="text-[10px] font-mono font-bold tracking-widest text-[var(--ink-muted)] block uppercase">
                ORDER N° 108 • LIVE CATERING TICKET
              </span>
              <span className="text-[10px] font-mono text-[var(--color-copper)] font-semibold block">
                DEC 2026 / 2027 WEDDING MUHURAT
              </span>
            </div>

            {/* Interactive Headcount Stepper */}
            <div className="bg-[#f7f2e5] p-3 rounded-xl border border-[#e4d7bf] space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-[var(--ink)]">
                <span className="flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-[var(--color-copper)]" />
                  <span>Guest Headcount:</span>
                </span>
                <span className="font-mono text-sm text-[var(--color-vacant)] font-black">
                  {headcount} Guests
                </span>
              </div>

              {/* Stepper Buttons */}
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setHeadcount((c) => Math.max(100, c - 50));
                  }}
                  className="w-8 h-8 rounded-lg bg-white border border-[#d6c7a8] font-bold text-sm text-[var(--ink)] hover:bg-stone-50 flex items-center justify-center shadow-xs"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>

                {/* Quick Presets */}
                <div className="flex items-center gap-1">
                  {[300, 500, 800, 1200].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setHeadcount(preset);
                      }}
                      className={`px-2 py-1 rounded-md text-[10px] font-bold transition-all ${
                        headcount === preset
                          ? 'bg-[var(--color-copper)] text-white shadow-xs'
                          : 'bg-white text-[var(--ink-muted)] border border-[#dfd1b5]'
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
                  className="w-8 h-8 rounded-lg bg-white border border-[#d6c7a8] font-bold text-sm text-[var(--ink)] hover:bg-stone-50 flex items-center justify-center shadow-xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Plated Dishes List */}
            <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1 text-xs font-mono">
              <div className="flex justify-between items-center text-[10px] font-bold text-[var(--ink-muted)] uppercase border-b border-[#eee2c8] pb-1">
                <span>Plated Dish</span>
                <span>Rate/Pax</span>
              </div>

              {selectedDishes.length === 0 ? (
                <div className="py-4 text-center text-xs font-sans text-stone-400 italic">
                  Clean leaf on griddle. Tap dishes below to plate your royal feast.
                </div>
              ) : (
                selectedDishes.map((dish) => (
                  <div key={dish.id} className="flex justify-between items-center text-stone-800 py-0.5">
                    <span className="truncate pr-2 font-sans font-medium text-xs">
                      {dish.name}
                    </span>
                    <span className="font-bold text-[var(--ink)]">₹{dish.ratePerGuest || 75}</span>
                  </div>
                ))
              )}
            </div>

            {/* Chef's Guarantee Note */}
            <div className="bg-[#faecd0] p-2.5 rounded-xl border border-[#e2cba0] text-[11px] space-y-1 font-sans">
              <div className="font-black text-[#854d0e] uppercase tracking-wider text-[10px]">
                Chef Anand&apos;s Guarantee:
              </div>
              <p className="text-stone-700 leading-tight">
                100% Gir Cow Desi Ghee & firewood cauldrons. Guaranteed zero food shortage for all barat guests.
              </p>
            </div>

            {/* Total Pricing Section */}
            <div className="border-t-2 border-dashed border-[#dfd1b5] pt-3 space-y-1">
              <div className="flex justify-between items-center text-xs">
                <span className="text-[var(--ink-muted)] font-bold">Estimated Rate:</span>
                <span className="font-mono font-bold text-sm text-[var(--ink)]">
                  ₹{plateRate} <span className="text-[10px] font-sans font-normal text-stone-500">/ plate</span>
                </span>
              </div>
              <div className="flex justify-between items-baseline">
                <span className="text-sm font-black text-[var(--ink)]">TOTAL CATERING:</span>
                <span className="font-mono text-2xl font-black text-[var(--color-booked)]">
                  ₹{totalBanquetCost.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="text-[10px] text-stone-500 text-right">
                Approx Raw: {approxPaneerKg}kg Paneer • {approxGheeKg}kg Ghee • {approxBasmatiKg}kg Rice
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2 pt-1">
              <Button3D
                variant="booked"
                onClick={handleWhatsAppBooking}
                className="w-full py-3.5 text-sm"
              >
                <MessageSquare className="w-4 h-4 mr-1 text-white" />
                <span>Lock Feast via WhatsApp 💬</span>
              </Button3D>

              <button
                type="button"
                onClick={handleStartOver}
                className="w-full py-2.5 rounded-xl text-xs font-bold bg-[#fffdf6] hover:bg-stone-50 border border-[#d6c7a8] text-[var(--ink)] shadow-xs transition-all flex items-center justify-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5 text-stone-500" />
                <span>Start over ↺</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 3. BOTTOM FLOATING INGREDIENT DOCK / SHELF (Inspired by Roll Call bottom bar) */}
      <div className="w-full bg-[#fcf8ef] p-4 rounded-3xl border-2 border-[#dfd1b5] shadow-lg space-y-3">
        <div className="flex items-center justify-between px-2">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[var(--color-copper)]" />
            <span className="text-xs font-black uppercase tracking-widest text-[var(--ink)]">
              Royal Wedding Delicacies Dock
            </span>
            <span className="text-[11px] text-[var(--ink-muted)] hidden sm:inline">
              (Click to add directly onto the leaf • No bowls!)
            </span>
          </div>

          <span className="text-[11px] font-mono font-bold text-[var(--color-copper)]">
            {selectedDishIds.length} Plated
          </span>
        </div>

        {/* Scrollable / Responsive Horizontal Tray of Dishes */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-10 gap-2.5">
          {MASTER_DISHES.map((dish) => {
            const isSelected = selectedDishIds.includes(dish.id);

            return (
              <div
                key={dish.id}
                onClick={() => toggleDish(dish.id)}
                className={`p-2.5 rounded-2xl border-2 cursor-pointer transition-all duration-200 select-none flex flex-col items-center text-center justify-between relative group ${
                  isSelected
                    ? 'bg-[#edf7ee] border-[var(--color-vacant)] shadow-md -translate-y-1 ring-2 ring-[var(--color-vacant)]/40'
                    : 'bg-[var(--paper)] border-[#dfd1b5] hover:border-[var(--color-copper)] hover:shadow-xs'
                }`}
              >
                {/* Active check pill */}
                {isSelected && (
                  <span className="absolute -top-2 -right-1 bg-[var(--color-vacant)] text-white text-[9px] font-black w-4 h-4 rounded-full flex items-center justify-center shadow-xs">
                    ✓
                  </span>
                )}

                {/* Dish Graphic Preview */}
                <div className="w-12 h-12 rounded-xl flex items-center justify-center my-1 transition-transform group-hover:scale-110">
                  {dish.id === 'dish-biryani' && <span className="text-2xl">🍚</span>}
                  {dish.id === 'dish-dal-makhani' && <span className="text-2xl">🫕</span>}
                  {dish.id === 'dish-shahi-paneer' && <span className="text-2xl">🧀</span>}
                  {dish.id === 'dish-butter-naan' && <span className="text-2xl">🫓</span>}
                  {dish.id === 'dish-paneer-tikka' && <span className="text-2xl">🍢</span>}
                  {dish.id === 'dish-gulab-jamun' && <span className="text-2xl">🍮</span>}
                  {dish.id === 'dish-papad' && <span className="text-2xl">🥟</span>}
                  {dish.id === 'dish-chutneys' && <span className="text-2xl">🌿</span>}
                  {dish.id === 'dish-banana-chips' && <span className="text-2xl">🍌</span>}
                  {dish.id === 'dish-desi-ghee' && <span className="text-2xl">🧈</span>}
                </div>

                {/* Dish Name & Vernacular */}
                <div className="space-y-0.5 w-full">
                  <span className="text-xs font-bold text-[var(--ink)] block truncate leading-tight">
                    {dish.name}
                  </span>
                  <span className="text-[10px] text-[var(--ink-muted)] block truncate">
                    {dish.vernacularName}
                  </span>
                </div>

                {/* Price Tag */}
                <span
                  className={`mt-1.5 text-[11px] font-mono font-bold px-2 py-0.5 rounded-full ${
                    isSelected
                      ? 'bg-emerald-200 text-emerald-950 font-black'
                      : 'bg-[#f0e4cc] text-[var(--ink)]'
                  }`}
                >
                  +₹{dish.ratePerGuest || 75}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}