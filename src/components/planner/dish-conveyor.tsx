'use client';

import React, { useState } from 'react';
import { MASTER_DISHES } from '@/lib/mock-data';
import { Dish } from '@/types/catering';
import { soundEngine } from '@/lib/sound';
import { ChevronLeft, ChevronRight, Plus, Check, Sparkles, Flame } from 'lucide-react';

interface DishConveyorProps {
  selectedDishIds: string[];
  onToggleDish: (dishId: string) => void;
}

export function DishConveyor({ selectedDishIds, onToggleDish }: DishConveyorProps) {
  const [activeCategory, setActiveCategory] = useState<string>('ALL');

  const categories = [
    { id: 'ALL', label: 'All Courses' },
    { id: 'main_curry', label: 'Shahi Curries' },
    { id: 'dal_lentils', label: 'Dal & Lentils' },
    { id: 'rice_biryani', label: 'Saffron Rice' },
    { id: 'bread_roti', label: 'Clay Tandoor' },
    { id: 'appetizer', label: 'Starters' },
    { id: 'dessert_mithai', label: 'Mithai' },
  ];

  const filteredDishes = MASTER_DISHES.filter((dish) => {
    if (activeCategory === 'ALL') return true;
    return dish.courseCategory === activeCategory;
  });

  return (
    <div className="w-full space-y-4">
      {/* Category Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setActiveCategory(cat.id);
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap select-none ${
              activeCategory === cat.id
                ? 'bg-[var(--color-copper)] text-white shadow-md -translate-y-0.5'
                : 'bg-[var(--bg-sunken)] text-[var(--ink)] hover:bg-[var(--line-subtle)] border border-[var(--line-strong)]'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Dish Cards Carousel / Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-3 max-h-[560px] overflow-y-auto pr-1">
        {filteredDishes.map((dish) => {
          const isSelected = selectedDishIds.includes(dish.id);

          return (
            <div
              key={dish.id}
              onClick={() => {
                soundEngine.playThud();
                onToggleDish(dish.id);
              }}
              className={`p-3.5 rounded-2xl border-2 transition-all cursor-pointer flex flex-col justify-between select-none relative ${
                isSelected
                  ? 'bg-[var(--status-vacant-soft)] border-[var(--color-vacant)] shadow-md ring-2 ring-[var(--color-vacant)]'
                  : 'bg-[var(--paper)] border-[var(--line-default)] hover:border-[var(--color-copper)] hover:shadow-sm'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`w-3 h-3 rounded-full flex items-center justify-center border ${
                        dish.dietaryType === 'pure_veg'
                          ? 'border-green-600 bg-white'
                          : 'border-red-600 bg-white'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          dish.dietaryType === 'pure_veg' ? 'bg-green-600' : 'bg-red-600'
                        }`}
                      />
                    </span>
                    <span className="text-[10px] uppercase font-bold tracking-wider text-[var(--ink-muted)]">
                      {dish.courseCategory.replace('_', ' ')}
                    </span>
                  </div>

                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold transition-transform ${
                      isSelected
                        ? 'bg-[var(--color-vacant)] text-white scale-110 shadow-sm'
                        : 'bg-[var(--bg-sunken)] text-[var(--ink-muted)]'
                    }`}
                  >
                    {isSelected ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                  </span>
                </div>

                <h4 className="font-bold text-sm text-[var(--ink)] mt-1.5 leading-snug">
                  {dish.name}
                </h4>
                <p className="font-serif italic text-xs text-[var(--color-copper)]">
                  {dish.vernacularName}
                </p>

                <p className="text-[11px] text-[var(--ink-muted)] mt-1 line-clamp-2 leading-relaxed">
                  {dish.description}
                </p>
              </div>

              {/* Action Bar */}
              <div className="mt-3 pt-2 border-t border-[var(--line-default)] flex items-center justify-between text-[10px]">
                <span className="text-[var(--ink-muted)]">
                  {dish.ingredients.length} Ingredients
                </span>

                <span
                  className={`font-bold font-mono px-2 py-0.5 rounded-md ${
                    isSelected
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100/70 text-amber-900'
                  }`}
                >
                  {isSelected ? '✓ On Banana Leaf' : '+ Tap to Plate'}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
