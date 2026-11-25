'use client';

import React, { useState } from 'react';
import { Dish } from '@/types/catering';
import { MASTER_DISHES } from '@/lib/mock-data';
import { soundEngine } from '@/lib/sound';
import { Sparkles, Trash2, Utensils, Check, RotateCw, Flame } from 'lucide-react';

export type PlatterType = 'banana_leaf' | 'brass_thali' | 'silver_platter';

interface BananaLeafPlatterProps {
  selectedDishIds: string[];
  onToggleDish: (dishId: string) => void;
  onClearAll?: () => void;
  sessionName?: string;
  expectedGuests?: number;
}

export function BananaLeafPlatter({
  selectedDishIds,
  onToggleDish,
  onClearAll,
  sessionName = 'Wedding Feast',
  expectedGuests = 500,
}: BananaLeafPlatterProps) {
  const [platterType, setPlatterType] = useState<PlatterType>('banana_leaf');

  const selectedDishes = MASTER_DISHES.filter((d) => selectedDishIds.includes(d.id));
  const fullnessPercent = Math.min(100, Math.round((selectedDishes.length / 6) * 100));

  // Position coordinates inside the banana leaf or circular thali
  // percentages for responsive positioning
  const getCoordinates = (placement: Dish['leafPlacement'], type: PlatterType) => {
    if (type === 'banana_leaf') {
      switch (placement) {
        case 'top_left':
          return { left: '16%', top: '22%' };
        case 'top_center':
          return { left: '42%', top: '20%' };
        case 'top_right':
          return { left: '72%', top: '22%' };
        case 'center':
          return { left: '48%', top: '56%' };
        case 'bottom_left':
          return { left: '22%', top: '68%' };
        case 'bottom_right':
          return { left: '75%', top: '65%' };
        default:
          return { left: '50%', top: '50%' };
      }
    } else {
      // Circular Thali Layout
      switch (placement) {
        case 'top_left':
          return { left: '26%', top: '22%' };
        case 'top_center':
          return { left: '50%', top: '16%' };
        case 'top_right':
          return { left: '74%', top: '22%' };
        case 'center':
          return { left: '50%', top: '52%' };
        case 'bottom_left':
          return { left: '24%', top: '60%' };
        case 'bottom_right':
          return { left: '76%', top: '60%' };
        default:
          return { left: '50%', top: '50%' };
      }
    }
  };

  return (
    <div className="w-full flex flex-col items-center select-none">
      {/* Platter Type Switcher Tabs & Fullness Gauge */}
      <div className="w-full flex flex-wrap items-center justify-between gap-3 mb-4 px-2">
        {/* Style Selector */}
        <div className="flex items-center gap-1.5 bg-[var(--line-subtle)] p-1.5 rounded-2xl border border-[var(--line-strong)] shadow-inner">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setPlatterType('banana_leaf');
            }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              platterType === 'banana_leaf'
                ? 'bg-[var(--status-vacant-ink)] text-white shadow-sm'
                : 'text-[var(--ink-soft)] hover:bg-black/5'
            }`}
          >
            <span>🌿 South Banana Leaf</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setPlatterType('brass_thali');
            }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              platterType === 'brass_thali'
                ? 'bg-[#925419] text-white shadow-sm'
                : 'text-[var(--ink-soft)] hover:bg-black/5'
            }`}
          >
            <span>👑 Royal Brass Thali</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setPlatterType('silver_platter');
            }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              platterType === 'silver_platter'
                ? 'bg-[#475569] text-white shadow-sm'
                : 'text-[var(--ink-soft)] hover:bg-black/5'
            }`}
          >
            <span>✨ Silver Platter</span>
          </button>
        </div>

        {/* Clear & Feast Gauge */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-xs font-mono font-bold">
            <span className="text-[var(--ink-muted)]">Plated Courses:</span>
            <span className="px-2 py-0.5 rounded-lg bg-[var(--color-copper)] text-white text-xs">
              {selectedDishes.length} of 6
            </span>
          </div>

          {selectedDishes.length > 0 && onClearAll && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onClearAll();
              }}
              className="text-[11px] font-bold text-red-700 hover:text-red-900 flex items-center gap-1 bg-red-50 hover:bg-red-100 px-2.5 py-1 rounded-lg border border-red-200 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear Leaf</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Interactive Board / Leaf Container */}
      <div className="w-full relative flex items-center justify-center py-4 overflow-hidden">
        {/* BANANA LEAF CANVAS */}
        {platterType === 'banana_leaf' && (
          <div className="relative w-full max-w-[850px] aspect-[16/9] min-h-[380px] sm:min-h-[460px] md:min-h-[500px] flex items-center justify-center transition-all duration-300">
            {/* Organic Banana Leaf SVG Illustration */}
            <svg
              viewBox="0 0 900 520"
              className="w-full h-full drop-shadow-2xl"
              style={{ filter: 'drop-shadow(0 20px 30px rgba(15, 45, 20, 0.35))' }}
            >
              <defs>
                {/* Lush Tropical Leaf Gradient */}
                <linearGradient id="leafGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#1e582e" />
                  <stop offset="35%" stopColor="#2c7a40" />
                  <stop offset="70%" stopColor="#226433" />
                  <stop offset="100%" stopColor="#174422" />
                </linearGradient>

                {/* Soft Leaf Sheen */}
                <linearGradient id="leafSheen" x1="0%" y1="50%" x2="100%" y2="50%">
                  <stop offset="0%" stopColor="rgba(255,255,255,0.08)" />
                  <stop offset="50%" stopColor="rgba(255,255,255,0.18)" />
                  <stop offset="100%" stopColor="rgba(0,0,0,0.15)" />
                </linearGradient>
              </defs>

              {/* Natural Oval Banana Leaf Shape with organic wavy contour */}
              <path
                d="M 60 260 C 90 90, 320 30, 820 180 C 865 240, 860 290, 810 340 C 480 490, 110 470, 60 260 Z"
                fill="url(#leafGrad)"
                stroke="#15401f"
                strokeWidth="4"
              />

              {/* Shading overlay */}
              <path
                d="M 60 260 C 90 90, 320 30, 820 180 C 865 240, 860 290, 810 340 C 480 490, 110 470, 60 260 Z"
                fill="url(#leafSheen)"
              />

              {/* Central Midrib / Leaf Spine */}
              <path
                d="M 60 260 Q 450 255 830 250"
                stroke="#68a85c"
                strokeWidth="7"
                strokeLinecap="round"
                fill="none"
                opacity="0.85"
              />
              <path
                d="M 60 260 Q 450 255 830 250"
                stroke="#bbf7d0"
                strokeWidth="2.5"
                strokeLinecap="round"
                fill="none"
                opacity="0.7"
              />

              {/* Lateral Leaf Veins (Natural angled ribs) */}
              {Array.from({ length: 22 }).map((_, i) => {
                const x = 120 + i * 32;
                return (
                  <g key={`vein-${i}`} opacity="0.4" stroke="#86efac" strokeWidth="1.5" fill="none">
                    {/* Top half ribs */}
                    <path d={`M ${x} 255 Q ${x + 25} 170 ${x + 10} 70`} />
                    {/* Bottom half ribs */}
                    <path d={`M ${x} 255 Q ${x + 25} 350 ${x + 15} 440`} />
                  </g>
                );
              })}

              {/* Traditional Salt & Garnish mark on leaf top-left */}
              <circle cx="120" cy="190" r="8" fill="white" opacity="0.85" />
              <text x="110" y="172" fill="#dcfce7" fontSize="11" fontFamily="sans-serif" fontWeight="bold">
                Salt
              </text>
            </svg>

            {/* PLACED DISH TOKENS ON BANANA LEAF */}
            {MASTER_DISHES.map((dish) => {
              const isSelected = selectedDishIds.includes(dish.id);
              const pos = getCoordinates(dish.leafPlacement, 'banana_leaf');

              return (
                <div
                  key={dish.id}
                  style={{
                    position: 'absolute',
                    left: pos.left,
                    top: pos.top,
                    transform: 'translate(-50%, -50%)',
                  }}
                  onClick={() => onToggleDish(dish.id)}
                  className={`group transition-all duration-300 cursor-pointer ${
                    isSelected ? 'scale-100 z-20' : 'scale-90 opacity-40 hover:opacity-75 z-10'
                  }`}
                >
                  {isSelected ? (
                    /* Plated Dish Element DIRECTLY ON THE LEAF (NO BOWLS!) */
                    <div className="relative flex flex-col items-center animate-drop-food">
                      {dish.dishGraphic?.type === 'heap' && (
                        /* Saffron Basmati Rice Mound */
                        <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-full flex items-center justify-center shadow-2xl">
                          <div
                            className="w-full h-full rounded-full shadow-lg relative overflow-hidden"
                            style={{
                              background: 'radial-gradient(circle at 45% 45%, #fde047 0%, #eab308 55%, #ca8a04 100%)',
                            }}
                          >
                            <span className="absolute top-4 left-6 w-4 h-1 bg-[#451a03] rounded-full rotate-25" />
                            <span className="absolute bottom-6 right-6 w-5 h-1 bg-[#451a03] rounded-full -rotate-30" />
                            <span className="absolute top-6 right-6 w-3 h-2 bg-amber-100 rounded-full border border-amber-300" />
                            <div className="absolute -top-1 left-1/2 -translate-x-1/2 font-mono text-xs opacity-75 animate-steam">☁</div>
                          </div>
                        </div>
                      )}

                      {dish.id === 'dish-dal-makhani' && (
                        /* Bukhara Dal Makhani Ladled Pool with Melting Butter - NO BOWL! */
                        <div className="relative w-20 h-18 sm:w-24 sm:h-20 rounded-[45%_55%_65%_35%] shadow-xl flex items-center justify-center"
                          style={{
                            background: 'radial-gradient(circle at 45% 40%, #522510 0%, #301407 65%, #190a03 100%)',
                          }}
                        >
                          <div className="w-6 h-6 rounded-full bg-gradient-to-br from-white via-amber-50 to-amber-100 shadow-md border border-amber-200 animate-butter-melt" />
                        </div>
                      )}

                      {dish.id === 'dish-shahi-paneer' && (
                        /* Shahi Paneer Gravy Puddle with Cubes - NO BOWL! */
                        <div className="relative w-20 h-18 sm:w-24 sm:h-20 rounded-[50%_40%_60%_45%] shadow-xl p-1.5 flex items-center justify-center"
                          style={{
                            background: 'radial-gradient(circle at 40% 35%, #ea580c 0%, #c2410c 60%, #7c2d12 100%)',
                          }}
                        >
                          <div className="flex items-center gap-1">
                            <span className="w-4 h-4 bg-white rounded-xs shadow-md border-t border-amber-300 -rotate-6" />
                            <span className="w-4 h-4 bg-white rounded-xs shadow-md border-t border-amber-300 rotate-12" />
                          </div>
                        </div>
                      )}

                      {dish.dishGraphic?.type === 'bread' && (
                        /* Butter Naan flatbread directly on leaf */
                        <div className="relative w-20 h-18 sm:w-26 sm:h-22 rounded-[30%_70%_50%_50%] shadow-xl border border-amber-400/40"
                          style={{
                            background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 50%, #d97706 100%)',
                          }}
                        >
                          <span className="absolute top-3 left-4 w-2.5 h-1.5 bg-[#451a03] rounded-full opacity-80" />
                          <span className="absolute bottom-4 right-5 w-3 h-2 bg-[#451a03] rounded-full opacity-80" />
                        </div>
                      )}

                      {dish.dishGraphic?.type === 'sweet' && (
                        /* Gulab Jamun sweet dumplings in syrup pool */
                        <div className="relative w-18 h-16 sm:w-22 sm:h-18 rounded-full bg-amber-500/20 p-1.5 flex items-center justify-center gap-1 border border-amber-400/30">
                          <div className="w-5 h-5 rounded-full bg-gradient-to-br from-[#78350f] via-[#451a03] to-[#290e02] shadow-md border border-amber-900" />
                          <div className="w-5 h-5 rounded-full bg-gradient-to-br from-[#78350f] via-[#451a03] to-[#290e02] shadow-md border border-amber-900" />
                        </div>
                      )}

                      {dish.id === 'dish-paneer-tikka' && (
                        /* Amritsari Paneer Tikka cubes */
                        <div className="flex items-center gap-1 bg-amber-950/40 p-1 rounded-xl shadow-md border border-amber-900/30">
                          <div className="w-5 h-5 rounded-xs bg-red-600 shadow-sm" />
                          <div className="w-4 h-4 rounded-xs bg-emerald-600 shadow-xs" />
                          <div className="w-5 h-5 rounded-xs bg-red-600 shadow-sm" />
                        </div>
                      )}

                      {dish.dishGraphic?.type === 'crisp' && (
                        /* Papad or chips */
                        <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full shadow-md border border-yellow-500/50"
                          style={{
                            background: 'radial-gradient(circle at 45% 45%, #fef08a 0%, #facc15 65%, #ca8a04 100%)',
                          }}
                        />
                      )}

                      {dish.dishGraphic?.type === 'chutney' && (
                        /* Chutney dollops */
                        <div className="flex items-center gap-1">
                          <div className="w-5 h-5 rounded-full bg-emerald-600 shadow-sm" />
                          <div className="w-5 h-5 rounded-full bg-amber-500 shadow-sm" />
                        </div>
                      )}

                      {dish.dishGraphic?.type === 'drizzle' && (
                        <div className="text-xl">🧈</div>
                      )}

                      {/* Floating Dish Badge Tag */}
                      <div className="mt-1 bg-[#0a1f10]/90 text-white border border-[#4ade80] px-2 py-0.5 rounded-full text-[9px] sm:text-[11px] font-bold shadow-md whitespace-nowrap flex items-center gap-1">
                        <Check className="w-2.5 h-2.5 text-[#4ade80]" />
                        <span>{dish.name}</span>
                      </div>
                    </div>
                  ) : (
                    /* Ghost Placeholder (inviting user to tap and drop dish here) */
                    <div className="flex flex-col items-center">
                      <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full border-2 border-dashed border-white/60 bg-black/15 flex items-center justify-center text-white/80 hover:bg-black/30 transition-all">
                        <span className="text-xs font-bold">+</span>
                      </div>
                      <span className="text-[10px] text-white/80 font-bold mt-1 bg-black/40 px-1.5 py-0.2 rounded-md whitespace-nowrap">
                        {dish.name}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* ROYAL BRASS KANSA THALI CANVAS */}
        {platterType === 'brass_thali' && (
          <div className="relative w-full max-w-[550px] aspect-square flex items-center justify-center transition-all duration-300">
            {/* Circular Brass Thali SVG */}
            <svg viewBox="0 0 500 500" className="w-full h-full drop-shadow-2xl">
              <defs>
                <radialGradient id="brassGrad" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#d99a38" />
                  <stop offset="65%" stopColor="#b4781e" />
                  <stop offset="85%" stopColor="#87530e" />
                  <stop offset="100%" stopColor="#573305" />
                </radialGradient>
                <linearGradient id="brassRim" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#fef08a" />
                  <stop offset="50%" stopColor="#d99a38" />
                  <stop offset="100%" stopColor="#713f12" />
                </linearGradient>
              </defs>

              {/* Main Thali Outer Rim */}
              <circle cx="250" cy="250" r="235" fill="url(#brassRim)" stroke="#451a03" strokeWidth="6" />
              {/* Inner Base */}
              <circle cx="250" cy="250" r="215" fill="url(#brassGrad)" stroke="#78350f" strokeWidth="2" />
              {/* Concentric Hammered Etchings */}
              <circle cx="250" cy="250" r="160" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="2" strokeDasharray="6,4" />
              <circle cx="250" cy="250" r="110" fill="none" stroke="rgba(0,0,0,0.15)" strokeWidth="2" />
            </svg>

            {/* DISHES ON BRASS THALI */}
            {MASTER_DISHES.map((dish) => {
              const isSelected = selectedDishIds.includes(dish.id);
              const pos = getCoordinates(dish.leafPlacement, 'brass_thali');

              return (
                <div
                  key={dish.id}
                  style={{
                    position: 'absolute',
                    left: pos.left,
                    top: pos.top,
                    transform: 'translate(-50%, -50%)',
                  }}
                  onClick={() => onToggleDish(dish.id)}
                  className={`group transition-all duration-300 cursor-pointer ${
                    isSelected ? 'scale-100 z-20' : 'scale-90 opacity-40 hover:opacity-75 z-10'
                  }`}
                >
                  {isSelected ? (
                    <div className="relative flex flex-col items-center">
                      <div
                        className="w-16 h-16 sm:w-20 sm:h-20 rounded-full flex items-center justify-center shadow-xl border-3 border-amber-300 relative overflow-hidden"
                        style={{
                          backgroundColor: dish.dishGraphic?.color || '#e87a24',
                          boxShadow: '0 8px 18px rgba(0,0,0,0.5)',
                        }}
                      >
                        <span className="text-xl sm:text-2xl">
                          {dish.courseCategory === 'rice_biryani'
                            ? '🍚'
                            : dish.courseCategory === 'bread_roti'
                            ? '🫓'
                            : dish.courseCategory === 'dessert_mithai'
                            ? '🍮'
                            : '🥘'}
                        </span>
                      </div>
                      <span className="mt-1 bg-amber-950/90 text-amber-200 border border-amber-400 px-2 py-0.2 rounded-full text-[9px] font-bold whitespace-nowrap">
                        {dish.name}
                      </span>
                    </div>
                  ) : (
                    <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full border-2 border-dashed border-amber-200/50 bg-black/20 flex items-center justify-center text-amber-100/70 text-xs font-bold">
                      +
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* SILVER FEAST PLATTER */}
        {platterType === 'silver_platter' && (
          <div className="relative w-full max-w-[550px] aspect-square flex items-center justify-center transition-all duration-300">
            <svg viewBox="0 0 500 500" className="w-full h-full drop-shadow-2xl">
              <defs>
                <radialGradient id="silverGrad" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#f8fafc" />
                  <stop offset="70%" stopColor="#cbd5e1" />
                  <stop offset="100%" stopColor="#64748b" />
                </radialGradient>
              </defs>
              <circle cx="250" cy="250" r="235" fill="#e2e8f0" stroke="#334155" strokeWidth="6" />
              <circle cx="250" cy="250" r="215" fill="url(#silverGrad)" stroke="#94a3b8" strokeWidth="2" />
              <circle cx="250" cy="250" r="150" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="2" strokeDasharray="8,5" />
            </svg>

            {/* DISHES ON SILVER PLATTER */}
            {MASTER_DISHES.map((dish) => {
              const isSelected = selectedDishIds.includes(dish.id);
              const pos = getCoordinates(dish.leafPlacement, 'silver_platter');

              return (
                <div
                  key={dish.id}
                  style={{
                    position: 'absolute',
                    left: pos.left,
                    top: pos.top,
                    transform: 'translate(-50%, -50%)',
                  }}
                  onClick={() => onToggleDish(dish.id)}
                  className={`group transition-all duration-300 cursor-pointer ${
                    isSelected ? 'scale-100 z-20' : 'scale-90 opacity-40 hover:opacity-75 z-10'
                  }`}
                >
                  {isSelected ? (
                    <div className="relative flex flex-col items-center">
                      <div
                        className="w-16 h-16 sm:w-20 sm:h-20 rounded-full flex items-center justify-center shadow-xl border-3 border-slate-200"
                        style={{ backgroundColor: dish.dishGraphic?.color || '#e87a24' }}
                      >
                        <span className="text-xl sm:text-2xl">
                          {dish.courseCategory === 'rice_biryani'
                            ? '🍚'
                            : dish.courseCategory === 'bread_roti'
                            ? '🫓'
                            : dish.courseCategory === 'dessert_mithai'
                            ? '🍮'
                            : '🥘'}
                        </span>
                      </div>
                      <span className="mt-1 bg-slate-900/90 text-white border border-slate-400 px-2 py-0.2 rounded-full text-[9px] font-bold whitespace-nowrap">
                        {dish.name}
                      </span>
                    </div>
                  ) : (
                    <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full border-2 border-dashed border-slate-400/50 bg-black/10 flex items-center justify-center text-slate-700 text-xs font-bold">
                      +
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Interactive Helper Hint */}
      <div className="text-center mt-2">
        <p className="text-xs text-[var(--ink-muted)] font-serif italic">
          💡 <strong>Interactive Plating:</strong> Click dishes from the conveyor belt on the left to add them directly onto the {platterType.replace('_', ' ')}. Click any placed item to remove it.
        </p>
      </div>
    </div>
  );
}
