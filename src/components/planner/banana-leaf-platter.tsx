'use client';

import React, { useState } from 'react';
import { Dish } from '@/types/catering';
import { MASTER_DISHES } from '@/lib/mock-data';
import { HOME_DISHES, type HomeDish } from '@/components/booking/food-photos';
import { FoodPlate } from '@/components/booking/food-plate';
import { soundEngine } from '@/lib/sound';
import { Check, Crown, Flame, Leaf, Plus, Sparkles, Trash2, Utensils } from 'lucide-react';

export type PlatterType = 'banana_leaf' | 'brass_thali' | 'silver_platter';

interface BananaLeafPlatterProps {
  selectedDishIds: string[];
  onToggleDish: (dishId: string) => void;
  onClearAll?: () => void;
  sessionName?: string;
  expectedGuests?: number;
}

const PHOTO_MAP: Record<string, HomeDish | undefined> = {
  'dish-biryani': HOME_DISHES.find((d) => d.id === 'biryani'),
  'dish-dal-makhani': HOME_DISHES.find((d) => d.id === 'dal-makhani'),
  'dish-shahi-paneer': HOME_DISHES.find((d) => d.id === 'shahi-paneer'),
  'dish-butter-naan': HOME_DISHES.find((d) => d.id === 'butter-naan'),
  'dish-paneer-tikka': HOME_DISHES.find((d) => d.id === 'paneer-tikka'),
  'dish-gulab-jamun': HOME_DISHES.find((d) => d.id === 'gulab-jamun'),
};

export function BananaLeafPlatter({
  selectedDishIds,
  onToggleDish,
  onClearAll,
}: BananaLeafPlatterProps) {
  const [platterType, setPlatterType] = useState<PlatterType>('banana_leaf');

  const selectedDishes = MASTER_DISHES.filter((d) => selectedDishIds.includes(d.id));

  const getCoordinates = (placement: Dish['leafPlacement'], type: PlatterType) => {
    if (type === 'banana_leaf') {
      switch (placement) {
        case 'top_left':
          return { left: '19%', top: '25%' };
        case 'top_far_left':
          return { left: '12%', top: '48%' };
        case 'top_center':
          return { left: '44%', top: '22%' };
        case 'top_right':
          return { left: '72%', top: '24%' };
        case 'center':
          return { left: '48%', top: '56%' };
        case 'bottom_left':
          return { left: '24%', top: '72%' };
        case 'bottom_center':
          return { left: '52%', top: '78%' };
        case 'bottom_right':
          return { left: '76%', top: '65%' };
        case 'side':
          return { left: '84%', top: '42%' };
        default:
          return { left: '50%', top: '50%' };
      }
    }
    switch (placement) {
      case 'top_left':
        return { left: '26%', top: '24%' };
      case 'top_far_left':
        return { left: '18%', top: '46%' };
      case 'top_center':
        return { left: '50%', top: '17%' };
      case 'top_right':
        return { left: '74%', top: '24%' };
      case 'center':
        return { left: '50%', top: '52%' };
      case 'bottom_left':
        return { left: '27%', top: '68%' };
      case 'bottom_center':
        return { left: '50%', top: '80%' };
      case 'bottom_right':
        return { left: '74%', top: '66%' };
      case 'side':
        return { left: '82%', top: '46%' };
      default:
        return { left: '50%', top: '50%' };
    }
  };

  return (
    <div className="flex w-full flex-col items-center select-none">
      {/* Platter Switcher & Course Count */}
      <div className="mb-3 flex w-full flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label="Serving surface"
          className="inline-flex items-center gap-1 rounded-xl bg-[var(--bg-sunken)] p-1 shadow-[inset_0_1px_2px_rgb(60_40_10/0.1)]"
        >
          {[
            { id: 'banana_leaf' as const, label: 'Banana Leaf', icon: <Leaf className="h-4 w-4" /> },
            { id: 'brass_thali' as const, label: 'Brass Thali', icon: <Crown className="h-4 w-4" /> },
            { id: 'silver_platter' as const, label: 'Silver Platter', icon: <Sparkles className="h-4 w-4" /> },
          ].map((opt) => {
            const active = platterType === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  soundEngine.playClick();
                  setPlatterType(opt.id);
                }}
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-3 text-xs font-bold transition-all ${
                  active
                    ? 'bg-[var(--bg-raised)] text-[var(--text-strong)] shadow-[var(--shadow-1)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-strong)]'
                }`}
              >
                {opt.icon}
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          <span className="rounded-lg border border-[var(--line-default)] bg-[var(--bg-raised)] px-2.5 py-1 font-mono text-xs font-bold text-[var(--text-strong)]">
            {selectedDishes.length} / {MASTER_DISHES.length} plated
          </span>
          {selectedDishes.length > 0 && onClearAll && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onClearAll();
              }}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[var(--signal)]/30 bg-[var(--signal-soft)] px-2.5 text-xs font-bold text-[var(--signal-ink)] transition-colors hover:brightness-95"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear</span>
            </button>
          )}
        </div>
      </div>

      {/* Platter Surface Stage */}
      <div className="relative flex w-full items-center justify-center overflow-hidden rounded-2xl border border-[var(--line-default)] bg-[var(--bg-sunken)]/55 py-4">
        {platterType === 'banana_leaf' && (
          <div className="relative flex aspect-[16/9] min-h-[340px] w-full max-w-[760px] items-center justify-center sm:min-h-[420px]">
            <svg
              viewBox="0 0 900 520"
              className="h-full w-full"
              style={{ filter: 'drop-shadow(0 20px 30px rgba(15, 45, 20, 0.32))' }}
            >
              <defs>
                <linearGradient id="leafGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#1e582e" />
                  <stop offset="35%" stopColor="#2c7a40" />
                  <stop offset="70%" stopColor="#226433" />
                  <stop offset="100%" stopColor="#174422" />
                </linearGradient>
                <linearGradient id="leafSheen" x1="0%" y1="50%" x2="100%" y2="50%">
                  <stop offset="0%" stopColor="rgba(255,255,255,0.08)" />
                  <stop offset="50%" stopColor="rgba(255,255,255,0.18)" />
                  <stop offset="100%" stopColor="rgba(0,0,0,0.15)" />
                </linearGradient>
              </defs>
              <path
                d="M 60 260 C 90 90, 320 30, 820 180 C 865 240, 860 290, 810 340 C 480 490, 110 470, 60 260 Z"
                fill="url(#leafGrad)"
                stroke="#15401f"
                strokeWidth="4"
              />
              <path
                d="M 60 260 C 90 90, 320 30, 820 180 C 865 240, 860 290, 810 340 C 480 490, 110 470, 60 260 Z"
                fill="url(#leafSheen)"
              />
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
              {Array.from({ length: 22 }).map((_, i) => {
                const x = 120 + i * 32;
                return (
                  <g key={`vein-${i}`} opacity="0.4" stroke="#86efac" strokeWidth="1.5" fill="none">
                    <path d={`M ${x} 255 Q ${x + 25} 170 ${x + 10} 70`} />
                    <path d={`M ${x} 255 Q ${x + 25} 350 ${x + 15} 440`} />
                  </g>
                );
              })}
              <circle cx="120" cy="190" r="8" fill="white" opacity="0.85" />
              <text x="110" y="172" fill="#dcfce7" fontSize="11" fontFamily="sans-serif" fontWeight="bold">
                Salt
              </text>
            </svg>

            {MASTER_DISHES.map((dish) => {
              const isSelected = selectedDishIds.includes(dish.id);
              const pos = getCoordinates(dish.leafPlacement, 'banana_leaf');
              return (
                <button
                  key={dish.id}
                  type="button"
                  style={{ position: 'absolute', left: pos.left, top: pos.top, transform: 'translate(-50%, -50%)' }}
                  onClick={() => onToggleDish(dish.id)}
                  className={`group cursor-pointer transition-all duration-200 ${
                    isSelected ? 'z-20 scale-100' : 'z-10 scale-90 opacity-45 hover:opacity-85'
                  }`}
                >
                  {isSelected ? (
                    <div className="relative flex flex-col items-center animate-drop-food">
                      {dish.dishGraphic?.type === 'heap' && (
                        <div className="relative flex h-20 w-20 items-center justify-center rounded-full shadow-2xl sm:h-24 sm:w-24">
                          <div
                            className="relative h-full w-full overflow-hidden rounded-full shadow-lg"
                            style={{ background: 'radial-gradient(circle at 45% 45%, #fde047 0%, #eab308 55%, #ca8a04 100%)' }}
                          >
                            <span className="absolute left-5 top-4 h-1 w-4 rotate-12 rounded-full bg-[#451a03]" />
                            <span className="absolute bottom-5 right-5 h-1 w-5 -rotate-12 rounded-full bg-[#451a03]" />
                            <span className="absolute right-5 top-5 h-2 w-3 rounded-full border border-amber-300 bg-amber-100" />
                          </div>
                        </div>
                      )}
                      {dish.id === 'dish-dal-makhani' && (
                        <div
                          className="relative flex h-16 w-20 items-center justify-center rounded-[45%_55%_65%_35%] shadow-xl sm:h-20 sm:w-24"
                          style={{ background: 'radial-gradient(circle at 45% 40%, #522510 0%, #301407 65%, #190a03 100%)' }}
                        >
                          <div className="h-5 w-5 rounded-full border border-amber-200 bg-gradient-to-br from-white via-amber-50 to-amber-100 shadow-md animate-butter-melt" />
                        </div>
                      )}
                      {dish.id === 'dish-shahi-paneer' && (
                        <div
                          className="relative flex h-16 w-20 items-center justify-center rounded-[50%_40%_60%_45%] p-1.5 shadow-xl sm:h-20 sm:w-24"
                          style={{ background: 'radial-gradient(circle at 40% 35%, #ea580c 0%, #c2410c 60%, #7c2d12 100%)' }}
                        >
                          <div className="flex items-center gap-1">
                            <span className="h-3.5 w-3.5 -rotate-6 rounded-sm border-t border-amber-300 bg-white shadow-md" />
                            <span className="h-3.5 w-3.5 rotate-12 rounded-sm border-t border-amber-300 bg-white shadow-md" />
                          </div>
                        </div>
                      )}
                      {dish.dishGraphic?.type === 'bread' && (
                        <div
                          className="relative h-16 w-20 rounded-[30%_70%_50%_50%] border border-amber-400/40 shadow-xl sm:h-20 sm:w-24"
                          style={{ background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 50%, #d97706 100%)' }}
                        >
                          <span className="absolute left-4 top-3 h-1.5 w-2.5 rounded-full bg-[#451a03] opacity-80" />
                          <span className="absolute bottom-4 right-5 h-2 w-3 rounded-full bg-[#451a03] opacity-80" />
                        </div>
                      )}
                      {dish.dishGraphic?.type === 'sweet' && (
                        <div className="flex items-center justify-center gap-1 rounded-full border border-amber-400/30 bg-amber-500/20 p-1.5">
                          <div className="h-5 w-5 rounded-full border border-amber-900 bg-gradient-to-br from-[#78350f] via-[#451a03] to-[#290e02] shadow-md" />
                          <div className="h-5 w-5 rounded-full border border-amber-900 bg-gradient-to-br from-[#78350f] via-[#451a03] to-[#290e02] shadow-md" />
                        </div>
                      )}
                      {dish.id === 'dish-paneer-tikka' && (
                        <div className="flex items-center gap-1 rounded-xl border border-amber-900/30 bg-amber-950/40 p-1 shadow-md">
                          <div className="h-4 w-4 rounded-sm bg-red-600 shadow-sm" />
                          <div className="h-3.5 w-3.5 rounded-sm bg-emerald-600" />
                          <div className="h-4 w-4 rounded-sm bg-red-600 shadow-sm" />
                        </div>
                      )}
                      {dish.dishGraphic?.type === 'crisp' && (
                        <div
                          className="h-14 w-14 rounded-full border border-yellow-500/50 shadow-md sm:h-16 sm:w-16"
                          style={{ background: 'radial-gradient(circle at 45% 45%, #fef08a 0%, #facc15 65%, #ca8a04 100%)' }}
                        />
                      )}
                      {dish.dishGraphic?.type === 'chutney' && (
                        <div className="flex items-center gap-1">
                          <div className="h-5 w-5 rounded-full bg-emerald-600 shadow-sm" />
                          <div className="h-5 w-5 rounded-full bg-amber-500 shadow-sm" />
                        </div>
                      )}
                      {dish.dishGraphic?.type === 'drizzle' && (
                        <span className="flex h-10 w-10 items-center justify-center rounded-full border border-amber-300 bg-amber-400/90 text-amber-950 shadow-md">
                          <Flame className="h-5 w-5" />
                        </span>
                      )}

                      <div className="mt-1 flex items-center gap-1 whitespace-nowrap rounded-full border border-[#4ade80] bg-[#0a1f10]/90 px-2 py-0.5 text-[10px] font-bold text-white shadow-md">
                        <Check className="h-2.5 w-2.5 text-[#4ade80]" />
                        <span>{dish.name}</span>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-dashed border-white/65 bg-black/20 text-white hover:bg-black/35 sm:h-14 sm:w-14">
                        <Plus className="h-4 w-4" />
                      </div>
                      <span className="mt-1 whitespace-nowrap rounded-md bg-black/45 px-1.5 py-0.5 text-[10px] font-semibold text-white/90">
                        {dish.name}
                      </span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {(platterType === 'brass_thali' || platterType === 'silver_platter') && (
          <div className="relative flex aspect-square w-full max-w-[460px] items-center justify-center">
            <svg viewBox="0 0 500 500" className="h-full w-full drop-shadow-2xl">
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
                <radialGradient id="silverGrad" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#f8fafc" />
                  <stop offset="70%" stopColor="#cbd5e1" />
                  <stop offset="100%" stopColor="#64748b" />
                </radialGradient>
              </defs>
              {platterType === 'brass_thali' ? (
                <>
                  <circle cx="250" cy="250" r="235" fill="url(#brassRim)" stroke="#451a03" strokeWidth="6" />
                  <circle cx="250" cy="250" r="215" fill="url(#brassGrad)" stroke="#78350f" strokeWidth="2" />
                  <circle cx="250" cy="250" r="160" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="2" strokeDasharray="6,4" />
                  <circle cx="250" cy="250" r="110" fill="none" stroke="rgba(0,0,0,0.15)" strokeWidth="2" />
                </>
              ) : (
                <>
                  <circle cx="250" cy="250" r="235" fill="#e2e8f0" stroke="#334155" strokeWidth="6" />
                  <circle cx="250" cy="250" r="215" fill="url(#silverGrad)" stroke="#94a3b8" strokeWidth="2" />
                  <circle cx="250" cy="250" r="150" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="2" strokeDasharray="8,5" />
                </>
              )}
            </svg>

            {MASTER_DISHES.map((dish) => {
              const isSelected = selectedDishIds.includes(dish.id);
              const pos = getCoordinates(dish.leafPlacement, platterType);
              const photoDish = PHOTO_MAP[dish.id];

              return (
                <button
                  key={dish.id}
                  type="button"
                  style={{ position: 'absolute', left: pos.left, top: pos.top, transform: 'translate(-50%, -50%)' }}
                  onClick={() => onToggleDish(dish.id)}
                  className={`group cursor-pointer transition-all duration-200 ${
                    isSelected ? 'z-20 scale-100' : 'z-10 scale-90 opacity-50 hover:opacity-90'
                  }`}
                >
                  {isSelected ? (
                    <div className="flex flex-col items-center animate-drop-food">
                      {photoDish ? (
                        <FoodPlate dish={photoDish} sizes="72px" rim={3} className="w-16 sm:w-[72px]" />
                      ) : (
                        <div
                          className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-white/80 text-white shadow-xl"
                          style={{ backgroundColor: dish.dishGraphic?.color || '#b4781e' }}
                        >
                          <Utensils className="h-5 w-5" />
                        </div>
                      )}
                      <span className="mt-1 whitespace-nowrap rounded-full bg-[var(--ink)]/90 px-2 py-0.5 text-[10px] font-bold text-white shadow">
                        {dish.name}
                      </span>
                    </div>
                  ) : (
                    <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-dashed border-white/60 bg-black/20 text-white">
                      <Plus className="h-4 w-4" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <p className="mt-2.5 text-center text-xs text-[var(--text-muted)]">
        Tap any spot on the {platterType.replace('_', ' ')} to add or remove dishes from this meal.
      </p>
    </div>
  );
}
