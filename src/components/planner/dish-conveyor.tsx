'use client';

import React, { useMemo, useState, useSyncExternalStore } from 'react';
import Image from 'next/image';
import { MASTER_DISHES } from '@/lib/mock-data';
import { FoodPlate } from '@/components/booking/food-plate';
import { inputClass } from '@/components/intake/intake-field';
import { soundEngine } from '@/lib/sound';
import type { CourseCategory, DietaryType } from '@/types/catering';
import { Check, LayoutGrid, List, Plus, Search, X } from 'lucide-react';

type CardLayout = 'compact' | 'large';

/** Defaults to Large showcase cards on laptop/desktop (>=768px) and Compact cards on mobile (<768px). */
function useDesktopViewport(): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const mq = window.matchMedia('(min-width: 768px)');
      mq.addEventListener('change', onChange);
      return () => mq.removeEventListener('change', onChange);
    },
    () => window.matchMedia('(min-width: 768px)').matches,
    () => false,
  );
}

function DietaryMark({ type }: { type: DietaryType }) {
  return (
    <span
      aria-label={type === 'pure_veg' ? 'Pure Veg' : 'Non-Veg'}
      className={`flex h-3.5 w-3.5 items-center justify-center rounded-sm border bg-white ${
        type === 'pure_veg' ? 'border-[var(--status-vacant)]' : 'border-[var(--signal)]'
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          type === 'pure_veg' ? 'bg-[var(--status-vacant)]' : 'bg-[var(--signal)]'
        }`}
      />
    </span>
  );
}

interface DishConveyorProps {
  selectedDishIds: string[];
  onToggleDish: (dishId: string) => void;
}

const CATEGORIES: { id: 'ALL' | CourseCategory; label: string }[] = [
  { id: 'ALL', label: 'All dishes' },
  { id: 'tiffin', label: 'Tiffins' },
  { id: 'main_curry', label: 'Curries' },
  { id: 'dal_lentils', label: 'Dals' },
  { id: 'appetizer', label: 'Fries & Starters' },
  { id: 'rice_biryani', label: 'Rice' },
  { id: 'bread_roti', label: 'Breads' },
  { id: 'dessert_mithai', label: 'Mithai' },
  { id: 'condiment', label: 'Sides & Chutneys' },
];

const COURSE_BADGE_LABEL: Record<CourseCategory, string> = {
  welcome_drink: 'Drink',
  tiffin: 'Tiffin',
  main_curry: 'Curry',
  dal_lentils: 'Dal',
  appetizer: 'Fry / Starter',
  rice_biryani: 'Rice',
  bread_roti: 'Bread',
  dessert_mithai: 'Mithai',
  condiment: 'Side / Chutney',
};

/**
 * Clean ceramic overhead plate graphic for condiments/sides without photos,
 * keeping every dish tile visually unified with <FoodPlate />.
 */
function CeramicSidePlate({ dishId, size = 'large' }: { dishId: string; size?: CardLayout }) {
  const dims = size === 'compact' ? 'w-[72px] p-[3px]' : 'w-28 p-1.5 sm:w-32';
  return (
    <span
      className={`relative flex aspect-square items-center justify-center rounded-full bg-[var(--bg-raised)] ${dims}`}
      style={{
        boxShadow:
          '0 0 0 1px var(--line-default), 0 18px 28px -12px rgb(60 40 10 / 0.28), 0 6px 10px -6px rgb(60 40 10 / 0.18)',
      }}
    >
      <span className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-[var(--bg-surface)]">
        <svg viewBox="0 0 80 80" className="h-full w-full" aria-hidden>
          <circle cx="40" cy="40" r="34" fill="#fffcf4" stroke="#e8dfc8" strokeWidth="1.5" />
          {dishId === 'dish-papad' && (
            <>
              <circle cx="40" cy="40" r="24" fill="#f3d26a" stroke="#c98a06" strokeWidth="1.5" />
              <circle cx="32" cy="34" r="2" fill="#8c5a14" opacity="0.6" />
              <circle cx="47" cy="44" r="2.2" fill="#8c5a14" opacity="0.6" />
              <circle cx="43" cy="31" r="1.5" fill="#b3261e" opacity="0.7" />
            </>
          )}
          {dishId === 'dish-chutneys' && (
            <>
              <circle cx="30" cy="41" r="13" fill="#2f8a4e" />
              <circle cx="50" cy="41" r="12" fill="#e3a008" />
              <circle cx="30" cy="41" r="4" fill="#e3f1dc" opacity="0.55" />
            </>
          )}
          {dishId === 'dish-banana-chips' && (
            <>
              <ellipse cx="32" cy="36" rx="12" ry="9" transform="rotate(-18 32 36)" fill="#facc15" stroke="#ca8a04" strokeWidth="1.2" />
              <ellipse cx="47" cy="45" rx="12" ry="9" transform="rotate(14 47 45)" fill="#fde047" stroke="#ca8a04" strokeWidth="1.2" />
              <ellipse cx="43" cy="33" rx="10" ry="7" transform="rotate(28 43 33)" fill="#eab308" stroke="#a16207" strokeWidth="1.2" />
            </>
          )}
          {dishId === 'dish-desi-ghee' && (
            <>
              <circle cx="40" cy="40" r="20" fill="#fbefc8" stroke="#c98a06" strokeWidth="1.5" />
              <circle cx="40" cy="40" r="13" fill="#e3a008" />
              <circle cx="35" cy="35" r="4" fill="#fffdf6" opacity="0.75" />
            </>
          )}
          {dishId === 'dish-borugulu-bajji' && (
            <>
              <circle cx="33" cy="38" r="17" fill="#fef3c7" stroke="#d97706" strokeWidth="1.3" />
              <circle cx="28" cy="34" r="3" fill="#b45309" opacity="0.75" />
              <circle cx="37" cy="42" r="2.5" fill="#9a3412" opacity="0.75" />
              <circle cx="38" cy="33" r="2" fill="#15803d" opacity="0.7" />
              <ellipse cx="52" cy="44" rx="8" ry="13" transform="rotate(-24 52 44)" fill="#f59e0b" stroke="#b45309" strokeWidth="1.3" />
              <ellipse cx="45" cy="52" rx="7" ry="11" transform="rotate(18 45 52)" fill="#fbbf24" stroke="#b45309" strokeWidth="1.3" />
            </>
          )}
        </svg>
      </span>
    </span>
  );
}

export function DishConveyor({ selectedDishIds, onToggleDish }: DishConveyorProps) {
  const [activeCategory, setActiveCategory] = useState<string>('ALL');
  const [query, setQuery] = useState('');
  const isDesktop = useDesktopViewport();
  const [overrideLayout, setOverrideLayout] = useState<CardLayout | null>(null);
  const activeLayout: CardLayout = overrideLayout ?? (isDesktop ? 'large' : 'compact');

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { ALL: MASTER_DISHES.length };
    for (const d of MASTER_DISHES) {
      counts[d.courseCategory] = (counts[d.courseCategory] || 0) + 1;
    }
    return counts;
  }, []);

  const filteredDishes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return MASTER_DISHES.filter((dish) => {
      if (activeCategory !== 'ALL' && dish.courseCategory !== activeCategory) return false;
      if (!q) return true;
      return (
        dish.name.toLowerCase().includes(q) ||
        (dish.vernacularName ?? '').toLowerCase().includes(q) ||
        (dish.description ?? '').toLowerCase().includes(q)
      );
    });
  }, [activeCategory, query]);

  return (
    <div className="space-y-5">
      {/* Search + Layout Buttons + Category Pills */}
      <div className="space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Idly, Dosa, Pappu, Koora, Fry, or Sweet…"
              aria-label="Search dishes"
              className={`${inputClass} !pl-12 !pr-11`}
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-sunken)]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Card Image Size / Layout Switcher */}
          <div
            role="group"
            aria-label="Dish card layout"
            className="inline-flex h-[56px] flex-shrink-0 items-center gap-1 self-start rounded-xl border-2 border-[var(--line-default)] bg-[var(--bg-sunken)] p-1 shadow-[inset_0_1px_2px_rgb(60_40_10/0.08)] sm:self-auto"
          >
            {(
              [
                { id: 'compact' as const, label: 'Compact', icon: <List className="h-4 w-4" aria-hidden /> },
                { id: 'large' as const, label: 'Large', icon: <LayoutGrid className="h-4 w-4" aria-hidden /> },
              ] as const
            ).map((opt) => {
              const active = activeLayout === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    soundEngine.playClick();
                    setOverrideLayout(opt.id);
                  }}
                  className={`inline-flex h-full min-h-[42px] items-center gap-1.5 rounded-lg px-3.5 text-sm font-semibold transition-all select-none ${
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
        </div>

        <div
          role="group"
          aria-label="Filter dishes by course"
          className="scrollbar-none flex items-center gap-2 overflow-x-auto pb-1"
        >
          {CATEGORIES.map((cat) => {
            const active = activeCategory === cat.id;
            const count = categoryCounts[cat.id] ?? 0;
            return (
              <button
                key={cat.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  soundEngine.playClick();
                  setActiveCategory(cat.id);
                }}
                className={`inline-flex min-h-[42px] flex-shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border-2 px-3.5 text-sm font-semibold transition-[border-color,background-color,transform] select-none active:translate-y-px ${
                  active
                    ? 'border-[var(--brand)] bg-[var(--brand-soft)] text-[var(--brand-strong)]'
                    : 'border-[var(--line-strong)] bg-[var(--bg-raised)] text-[var(--text-default)] hover:border-[var(--brand-mid)]'
                }`}
              >
                <span>{cat.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 font-mono text-[11px] font-bold tabular-nums ${
                    active
                      ? 'bg-[var(--brand)] text-white'
                      : 'bg-[var(--bg-sunken)] text-[var(--text-muted)]'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tactile Two-Column Dish Cards modeled on EventTypePicker + FoodPlate */}
      {filteredDishes.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-[var(--line-default)] bg-[var(--bg-raised)] px-6 py-10 text-center">
          <p className="font-display text-xl font-semibold text-[var(--text-strong)]">No matching dishes</p>
          <p className="mt-1 text-base text-[var(--text-muted)]">Try clearing your search or picking another course.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {filteredDishes.map((dish) => {
            const isSelected = selectedDishIds.includes(dish.id);

            return (
              <button
                key={dish.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => {
                  soundEngine.playThud();
                  onToggleDish(dish.id);
                }}
                className={`group flex flex-col overflow-hidden rounded-2xl border-2 text-left transition-[border-color,box-shadow,transform] select-none active:translate-y-px ${
                  isSelected
                    ? 'border-[var(--brand)] bg-[var(--bg-raised)] shadow-[0_0_0_3px_color-mix(in_srgb,var(--brand)_26%,transparent)]'
                    : 'border-[var(--line-default)] bg-[var(--bg-raised)] hover:border-[var(--brand-mid)] hover:shadow-[var(--shadow-1)]'
                }`}
              >
                {activeLayout === 'large' ? (
                  <>
                    {/* Large Unobstructed Dish Image Showcase (Calendar & IconKey style) */}
                    <div className="relative h-48 w-full overflow-hidden border-b-2 border-dashed border-[var(--line-default)] bg-[var(--bg-sunken)] sm:h-52">
                      {dish.photo ? (
                        <Image
                          src={dish.photo}
                          alt={dish.name}
                          fill
                          sizes="(max-width: 640px) 100vw, 420px"
                          draggable={false}
                          className="object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                          style={{
                            objectPosition: dish.photoPos ?? '50% 50%',
                          }}
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-[color-mix(in_srgb,var(--bg-sunken)_70%,white)]">
                          <CeramicSidePlate dishId={dish.id} size="large" />
                        </div>
                      )}

                      {/* Top Overlay Controls: Course Badge + Select Check */}
                      <div className="pointer-events-none absolute inset-x-3 top-3 flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line-default)] bg-[var(--bg-raised)]/95 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[var(--text-strong)] shadow-sm backdrop-blur-sm">
                          <DietaryMark type={dish.dietaryType} />
                          {COURSE_BADGE_LABEL[dish.courseCategory]}
                        </span>

                        <span
                          className={`inline-flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full border shadow-md transition-colors ${
                            isSelected
                              ? 'border-[var(--brand)] bg-[var(--brand)] text-white'
                              : 'border-[var(--line-default)] bg-[var(--bg-raised)]/95 text-[var(--text-strong)] group-hover:bg-[var(--brand-soft)] group-hover:text-[var(--brand-strong)]'
                          }`}
                        >
                          {isSelected ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                        </span>
                      </div>
                    </div>

                    {/* Dish Details */}
                    <div className="flex flex-1 flex-col p-4">
                      <h4 className="font-display text-[21px] font-semibold leading-tight text-[var(--text-strong)]">
                        {dish.name}
                      </h4>
                      {dish.vernacularName && (
                        <p lang="hi" className="mt-1 text-sm font-medium text-[var(--color-copper)]">
                          {dish.vernacularName}
                        </p>
                      )}
                      <p className="mt-1.5 line-clamp-2 text-sm leading-snug text-[var(--text-muted)]">
                        {dish.description}
                      </p>
                    </div>
                  </>
                ) : (
                  /* Compact Horizontal Plate Card (default on mobile) */
                  <div className="flex flex-1 items-start gap-4 p-4">
                    <div className="flex-shrink-0 pt-0.5">
                      {dish.photo ? (
                        <FoodPlate
                          dish={{ photo: dish.photo, pos: dish.photoPos, zoom: dish.photoZoom }}
                          sizes="72px"
                          rim={3}
                          className="w-[72px]"
                        />
                      ) : (
                        <CeramicSidePlate dishId={dish.id} size="compact" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                          <DietaryMark type={dish.dietaryType} />
                          {COURSE_BADGE_LABEL[dish.courseCategory]}
                        </span>

                        <span
                          className={`inline-flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full transition-colors ${
                            isSelected
                              ? 'bg-[var(--brand)] text-white'
                              : 'bg-[var(--bg-sunken)] text-[var(--text-muted)] group-hover:bg-[var(--brand-soft)] group-hover:text-[var(--brand-strong)]'
                          }`}
                        >
                          {isSelected ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                        </span>
                      </div>

                      <h4 className="mt-1 font-display text-[20px] font-semibold leading-tight text-[var(--text-strong)]">
                        {dish.name}
                      </h4>
                      {dish.vernacularName && (
                        <p lang="hi" className="mt-0.5 text-sm font-medium text-[var(--color-copper)]">
                          {dish.vernacularName}
                        </p>
                      )}
                      <p className="mt-1.5 line-clamp-2 text-sm leading-snug text-[var(--text-muted)]">
                        {dish.description}
                      </p>
                    </div>
                  </div>
                )}

                {/* Dashed Bottom Bar matching EventTypePicker */}
                <div
                  className={`flex items-center justify-between border-t-2 border-dashed px-4 py-2.5 text-sm font-semibold ${
                    isSelected
                      ? 'border-[var(--brand)] bg-[var(--brand-soft)] text-[var(--brand-strong)]'
                      : 'border-[var(--line-default)] bg-[var(--bg-sunken)]/70 text-[var(--text-default)]'
                  }`}
                >
                  <span className="font-mono text-xs tabular-nums opacity-85">
                    {dish.ingredients.length} ingredients{dish.ratePerGuest ? ` · ₹${dish.ratePerGuest}/guest` : ''}
                  </span>
                  <span>{isSelected ? 'On this meal' : '+ Add dish'}</span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
