'use client';

import React, { useMemo, useState } from 'react';
import { MASTER_DISHES } from '@/lib/mock-data';
import { HOME_DISHES, type HomeDish } from '@/components/booking/food-photos';
import { FoodPlate } from '@/components/booking/food-plate';
import { inputClass } from '@/components/intake/intake-field';
import { soundEngine } from '@/lib/sound';
import { Check, Plus, Search, X } from 'lucide-react';

interface DishConveyorProps {
  selectedDishIds: string[];
  onToggleDish: (dishId: string) => void;
}

const CATEGORIES = [
  { id: 'ALL', label: 'All dishes' },
  { id: 'main_curry', label: 'Curries' },
  { id: 'dal_lentils', label: 'Dal' },
  { id: 'rice_biryani', label: 'Rice' },
  { id: 'bread_roti', label: 'Breads' },
  { id: 'appetizer', label: 'Starters' },
  { id: 'dessert_mithai', label: 'Mithai' },
  { id: 'condiment', label: 'Sides' },
] as const;

const PHOTO_MAP: Record<string, HomeDish | undefined> = {
  'dish-biryani': HOME_DISHES.find((d) => d.id === 'biryani'),
  'dish-dal-makhani': HOME_DISHES.find((d) => d.id === 'dal-makhani'),
  'dish-shahi-paneer': HOME_DISHES.find((d) => d.id === 'shahi-paneer'),
  'dish-butter-naan': HOME_DISHES.find((d) => d.id === 'butter-naan'),
  'dish-paneer-tikka': HOME_DISHES.find((d) => d.id === 'paneer-tikka'),
  'dish-gulab-jamun': HOME_DISHES.find((d) => d.id === 'gulab-jamun'),
};

/**
 * Clean ceramic overhead plate graphic for condiments/sides without photos,
 * keeping every dish tile visually unified with <FoodPlate />.
 */
function CeramicSidePlate({ dishId }: { dishId: string }) {
  return (
    <span
      className="relative flex aspect-square w-[72px] items-center justify-center rounded-full bg-[var(--bg-raised)] p-[3px]"
      style={{
        boxShadow:
          '0 0 0 1px var(--line-default), 0 18px 28px -12px rgb(60 40 10 / 0.32), 0 6px 10px -6px rgb(60 40 10 / 0.2)',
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
        </svg>
      </span>
    </span>
  );
}

export function DishConveyor({ selectedDishIds, onToggleDish }: DishConveyorProps) {
  const [activeCategory, setActiveCategory] = useState<string>('ALL');
  const [query, setQuery] = useState('');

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
      {/* Search + Category Pills styled in Customer Intake's clear proportions */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by dish name or Hindi name…"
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

        <div
          role="group"
          aria-label="Filter dishes by course"
          className="scrollbar-none flex items-center gap-2 overflow-x-auto pb-1"
        >
          {CATEGORIES.map((cat) => {
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  soundEngine.playClick();
                  setActiveCategory(cat.id);
                }}
                className={`min-h-[42px] flex-shrink-0 whitespace-nowrap rounded-xl border-2 px-3.5 text-sm font-semibold transition-[border-color,background-color,transform] select-none active:translate-y-px ${
                  active
                    ? 'border-[var(--brand)] bg-[var(--brand-soft)] text-[var(--brand-strong)]'
                    : 'border-[var(--line-strong)] bg-[var(--bg-raised)] text-[var(--text-default)] hover:border-[var(--brand-mid)]'
                }`}
              >
                {cat.label}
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
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredDishes.map((dish) => {
            const isSelected = selectedDishIds.includes(dish.id);
            const photoDish = PHOTO_MAP[dish.id];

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
                {/* Top Dish Showcase */}
                <div className="flex flex-1 items-start gap-4 p-4">
                  <div className="flex-shrink-0 pt-0.5">
                    {photoDish ? (
                      <FoodPlate dish={photoDish} sizes="72px" rim={3} className="w-[72px]" />
                    ) : (
                      <CeramicSidePlate dishId={dish.id} />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                        <span
                          aria-label={dish.dietaryType === 'pure_veg' ? 'Pure Veg' : 'Non-Veg'}
                          className={`flex h-3.5 w-3.5 items-center justify-center rounded-sm border bg-white ${
                            dish.dietaryType === 'pure_veg'
                              ? 'border-[var(--status-vacant)]'
                              : 'border-[var(--signal)]'
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              dish.dietaryType === 'pure_veg'
                                ? 'bg-[var(--status-vacant)]'
                                : 'bg-[var(--signal)]'
                            }`}
                          />
                        </span>
                        {dish.courseCategory.replace('_', ' ')}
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
                    <p lang="hi" className="mt-0.5 text-sm font-medium text-[var(--color-copper)]">
                      {dish.vernacularName}
                    </p>
                    <p className="mt-1.5 line-clamp-2 text-sm leading-snug text-[var(--text-muted)]">
                      {dish.description}
                    </p>
                  </div>
                </div>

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
