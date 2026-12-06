'use client';

import React, { useMemo, useState } from 'react';
import { Dish } from '@/types/catering';
import { MASTER_DISHES } from '@/lib/mock-data';
import { FoodPlate } from '@/components/booking/food-plate';
import { soundEngine } from '@/lib/sound';
import { Crown, Leaf, Plus, Sparkles, Trash2, Utensils, X } from 'lucide-react';

export type PlatterType = 'banana_leaf' | 'brass_thali' | 'silver_platter';

interface BananaLeafPlatterProps {
  selectedDishIds: string[];
  onToggleDish: (dishId: string) => void;
  onClearAll?: () => void;
  sessionName?: string;
  expectedGuests?: number;
}

/** Coordinates arranged nicely around the leaf or circular thali without overlapping labels. */
function distributeSlots(dishes: Dish[], type: PlatterType): { dish: Dish; left: string; top: string }[] {
  const leafZones: Record<NonNullable<Dish['leafPlacement']>, [number, number]> = {
    top_left: [20, 24],
    top_far_left: [13, 48],
    top_center: [46, 20],
    top_right: [72, 24],
    center: [48, 56],
    bottom_left: [24, 73],
    bottom_center: [50, 79],
    bottom_right: [76, 65],
    side: [85, 42],
  };

  const thaliZones: Record<NonNullable<Dish['leafPlacement']>, [number, number]> = {
    top_left: [27, 25],
    top_far_left: [18, 48],
    top_center: [50, 18],
    top_right: [73, 25],
    center: [50, 52],
    bottom_left: [27, 72],
    bottom_center: [50, 81],
    bottom_right: [73, 72],
    side: [82, 48],
  };

  const base = type === 'banana_leaf' ? leafZones : thaliZones;
  const zoneCounts = new Map<string, number>();

  return dishes.map((dish) => {
    const zone = dish.leafPlacement ?? 'center';
    const occ = zoneCounts.get(zone) ?? 0;
    zoneCounts.set(zone, occ + 1);
    const [bx, by] = base[zone];
    // Gently fan out extra items sharing the same zone so multiple dishes stay tappable
    const angle = (occ * 135 * Math.PI) / 180;
    const radius = occ === 0 ? 0 : 9 + occ * 3;
    const x = Math.min(88, Math.max(12, bx + Math.cos(angle) * radius));
    const y = Math.min(84, Math.max(16, by + Math.sin(angle) * radius * 0.8));
    return { dish, left: `${x.toFixed(1)}%`, top: `${y.toFixed(1)}%` };
  });
}

export function BananaLeafPlatter({
  selectedDishIds,
  onToggleDish,
  onClearAll,
}: BananaLeafPlatterProps) {
  const [platterType, setPlatterType] = useState<PlatterType>('banana_leaf');

  const selectedDishes = useMemo(
    () => MASTER_DISHES.filter((d) => selectedDishIds.includes(d.id)),
    [selectedDishIds],
  );

  const platedItems = useMemo(
    () => distributeSlots(selectedDishes, platterType),
    [selectedDishes, platterType],
  );

  const quickAddDishes = useMemo(
    () => MASTER_DISHES.filter((d) => !selectedDishIds.includes(d.id)).slice(0, 8),
    [selectedDishIds],
  );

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
            {selectedDishes.length} plated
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
      <div className="relative flex w-full items-center justify-center overflow-hidden rounded-2xl border-2 border-[var(--line-default)] bg-[var(--bg-sunken)]/55 py-4">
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

            {platedItems.map(({ dish, left, top }) => (
              <button
                key={dish.id}
                type="button"
                style={{ position: 'absolute', left, top, transform: 'translate(-50%, -50%)' }}
                onClick={() => onToggleDish(dish.id)}
                title={`Remove ${dish.name}`}
                className="group z-20 cursor-pointer transition-transform duration-150 hover:scale-105"
              >
                <div className="flex flex-col items-center animate-drop-food">
                  {dish.photo ? (
                    <FoodPlate
                      dish={{ photo: dish.photo, pos: dish.photoPos, zoom: dish.photoZoom }}
                      sizes="88px"
                      rim={3}
                      className="w-16 sm:w-[88px]"
                    />
                  ) : (
                    <div
                      className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-white/80 text-white shadow-xl"
                      style={{ backgroundColor: dish.dishGraphic?.color || '#b4781e' }}
                    >
                      <Utensils className="h-5 w-5" />
                    </div>
                  )}
                  <div className="mt-1 flex items-center gap-1 whitespace-nowrap rounded-full border border-[#4ade80] bg-[#0a1f10]/90 px-2 py-0.5 text-[10px] font-bold text-white shadow-md">
                    <span>{dish.name}</span>
                    <X className="h-2.5 w-2.5 text-white/75 group-hover:text-red-300" />
                  </div>
                </div>
              </button>
            ))}

            {selectedDishes.length === 0 && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <p className="rounded-xl bg-[#0a1f10]/80 px-4 py-2 text-sm font-semibold text-white shadow-lg">
                  Select dishes from Dish menu or tap quick-add below to plate this banana leaf
                </p>
              </div>
            )}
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

            {platedItems.map(({ dish, left, top }) => (
              <button
                key={dish.id}
                type="button"
                style={{ position: 'absolute', left, top, transform: 'translate(-50%, -50%)' }}
                onClick={() => onToggleDish(dish.id)}
                title={`Remove ${dish.name}`}
                className="group z-20 cursor-pointer transition-transform duration-150 hover:scale-105"
              >
                <div className="flex flex-col items-center animate-drop-food">
                  {dish.photo ? (
                    <FoodPlate
                      dish={{ photo: dish.photo, pos: dish.photoPos, zoom: dish.photoZoom }}
                      sizes="88px"
                      rim={3}
                      className="w-16 sm:w-[88px]"
                    />
                  ) : (
                    <div
                      className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-white/80 text-white shadow-xl"
                      style={{ backgroundColor: dish.dishGraphic?.color || '#b4781e' }}
                    >
                      <Utensils className="h-5 w-5" />
                    </div>
                  )}
                  <span className="mt-1 inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-[var(--ink)]/90 px-2 py-0.5 text-[10px] font-bold text-white shadow">
                    <span>{dish.name}</span>
                    <X className="h-2.5 w-2.5 text-white/75" />
                  </span>
                </div>
              </button>
            ))}

            {selectedDishes.length === 0 && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-8 text-center">
                <p className="rounded-xl bg-[var(--ink)]/80 px-4 py-2 text-sm font-semibold text-white shadow-lg">
                  Tap quick-add below or switch to Dish menu to plate this thali
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Quick-add tray for convenient platter building */}
      {quickAddDishes.length > 0 && (
        <div className="mt-3 w-full">
          <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Quick add to platter
          </p>
          <div className="flex flex-wrap gap-1.5">
            {quickAddDishes.map((dish) => (
              <button
                key={dish.id}
                type="button"
                onClick={() => onToggleDish(dish.id)}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-full border-2 border-[var(--line-default)] bg-[var(--bg-raised)] px-2.5 text-xs font-semibold text-[var(--text-strong)] transition-colors hover:border-[var(--brand-mid)] hover:bg-[var(--brand-soft)]"
              >
                <Plus className="h-3.5 w-3.5 text-[var(--brand)]" />
                <span>{dish.name}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
