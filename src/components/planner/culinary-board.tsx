'use client';

import React, { useState } from 'react';
import { useChefStore } from '@/stores/chef-store';
import { MASTER_DISHES } from '@/lib/mock-data';
import { Button3D } from '@/components/ui/button-3d';
import { soundEngine } from '@/lib/sound';
import { LiveKot } from './live-kot';
import { Utensils, Check, Plus, Sparkles, Flame, Clock, Users, Calendar } from 'lucide-react';

export function CulinaryBoard() {
  const {
    events,
    activeEventId,
    setActiveEventId,
    activeSessionId,
    setActiveSessionId,
    toggleDishInSession,
  } = useChefStore();

  const [activeCategory, setActiveCategory] = useState<string>('ALL');

  const currentEvent = events.find((e) => e.id === activeEventId) || events[0];
  const currentSession =
    currentEvent?.sessions.find((s) => s.id === activeSessionId) ||
    currentEvent?.sessions[0];

  const selectedDishIds = currentSession?.selectedDishIds || [];

  const handleDishToggle = (dishId: string) => {
    soundEngine.playThud();
    if (currentEvent && currentSession) {
      toggleDishInSession(currentEvent.id, currentSession.id, dishId);
    }
  };

  const categories = [
    { id: 'ALL', label: 'All Courses' },
    { id: 'appetizer', label: 'Appetizers & Starters' },
    { id: 'main_curry', label: 'Main Curries & Paneer' },
    { id: 'dal_lentils', label: 'Dal & Lentils' },
    { id: 'rice_biryani', label: 'Biryani & Rice' },
    { id: 'bread_roti', label: 'Tandoor & Breads' },
    { id: 'dessert_mithai', label: 'Mithai & Desserts' },
  ];

  const filteredDishes = MASTER_DISHES.filter((dish) => {
    if (activeCategory === 'ALL') return true;
    return dish.courseCategory === activeCategory;
  });

  return (
    <div className="space-y-6">
      {/* Event Header & Event Switcher */}
      <div className="bg-[var(--paper)] p-6 rounded-2xl border border-[#e2d6be] shadow-sm flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs uppercase font-extrabold tracking-widest text-[var(--color-copper)]">
              Feature 3 & 4: Multi-Date Menu & AI Ingredient Calculator
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded font-bold uppercase bg-[var(--color-vacant)] text-white">
              {currentEvent?.bookingPhase.replace('_', ' ')}
            </span>
          </div>
          <h2 className="text-2xl font-bold font-serif text-[var(--ink)] mt-1">
            {currentEvent?.eventName}
          </h2>
          <p className="text-xs text-[var(--ink-muted)] flex items-center gap-3 mt-1">
            <span>👤 Host: {currentEvent?.customer.fullName} ({currentEvent?.customer.phoneNumber})</span>
            <span>📅 {currentEvent?.startDate} to {currentEvent?.endDate}</span>
            <span>👥 {currentEvent?.totalGuestCount} Pax</span>
          </p>
        </div>

        {/* Event Selector Dropdown */}
        <div className="flex items-center gap-3 w-full lg:w-auto">
          <label className="text-xs font-bold text-[var(--ink-muted)] whitespace-nowrap">
            Switch Event:
          </label>
          <select
            value={currentEvent?.id}
            onChange={(e) => setActiveEventId(e.target.value)}
            className="bg-[#fcfaf5] border-2 border-[#dfd1b5] rounded-xl px-3 py-2 text-xs font-bold text-[var(--ink)] outline-none focus:border-[var(--color-copper)] w-full lg:w-auto"
          >
            {events.map((evt) => (
              <option key={evt.id} value={evt.id}>
                {evt.eventName} ({evt.startDate})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Multi-Date Session Switcher Tabs */}
      <div className="bg-[#f2e7d3] p-2 rounded-2xl border border-[#dfd1b5] flex items-center gap-2 overflow-x-auto shadow-inner">
        {currentEvent?.sessions.map((sess) => {
          const isSelected = sess.id === currentSession?.id;
          return (
            <button
              key={sess.id}
              onClick={() => {
                soundEngine.playClick();
                setActiveSessionId(sess.id);
              }}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-2 ${
                isSelected
                  ? 'bg-[var(--ink)] text-white shadow-md -translate-y-0.5'
                  : 'bg-white/50 text-[var(--ink)] hover:bg-white hover:text-[var(--ink)]'
              }`}
            >
              <Calendar className="w-3.5 h-3.5 text-[var(--color-talks)]" />
              <span>{sess.label}</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-white/20 text-white font-mono">
                {sess.selectedDishIds.length} dishes
              </span>
            </button>
          );
        })}
      </div>

      {/* Main Two-Column Layout: Plater & Live KOT Slip */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Food Plating Stage & Menu Selector (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Active Session Info Banner */}
          <div className="bg-[var(--paper)] p-4 rounded-2xl border border-[#dfd1b5] flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-2">
              <Utensils className="w-5 h-5 text-[var(--color-copper)]" />
              <div>
                <h4 className="font-bold text-sm text-[var(--ink)]">
                  Plating Menu for: <span className="font-serif italic text-base">{currentSession?.label}</span>
                </h4>
                <p className="text-xs text-[var(--ink-muted)]">
                  Session Headcount: {currentSession?.expectedAdults} Adults + {currentSession?.expectedChildren} Children (~
                  {(currentSession?.expectedAdults || 0) + (currentSession?.expectedChildren || 0) * 0.5} Effective Pax)
                </p>
              </div>
            </div>

            <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-lg bg-amber-100 text-amber-900 border border-amber-300">
              {selectedDishIds.length} Dishes Selected
            </span>
          </div>

          {/* Course Category Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => {
                  soundEngine.playClick();
                  setActiveCategory(cat.id);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                  activeCategory === cat.id
                    ? 'bg-[var(--color-copper)] text-white shadow-sm'
                    : 'bg-[var(--paper)] text-[var(--ink-muted)] hover:text-[var(--ink)] border border-[#dfd1b5]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Dish Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {filteredDishes.map((dish) => {
              const isSelected = selectedDishIds.includes(dish.id);
              return (
                <div
                  key={dish.id}
                  onClick={() => handleDishToggle(dish.id)}
                  className={`relative p-4 rounded-2xl border-2 transition-all cursor-pointer flex flex-col justify-between select-none ${
                    isSelected
                      ? 'bg-[#f4faf6] border-[var(--color-vacant)] shadow-md ring-2 ring-[var(--color-vacant)]'
                      : 'bg-[var(--paper)] border-[#dfd1b5] hover:border-[var(--color-copper)] shadow-sm'
                  }`}
                >
                  <div>
                    {/* Top row: Dietary dot & Checkmark */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`w-3.5 h-3.5 rounded-full flex items-center justify-center border ${
                            dish.dietaryType === 'pure_veg'
                              ? 'border-green-600 bg-white'
                              : 'border-red-600 bg-white'
                          }`}
                        >
                          <span
                            className={`w-2 h-2 rounded-full ${
                              dish.dietaryType === 'pure_veg' ? 'bg-green-600' : 'bg-red-600'
                            }`}
                          />
                        </span>
                        <span className="text-[10px] uppercase font-bold tracking-wider text-[var(--ink-muted)]">
                          {dish.courseCategory.replace('_', ' ')}
                        </span>
                      </div>

                      <span
                        className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-transform ${
                          isSelected
                            ? 'bg-[var(--color-vacant)] text-white scale-110 shadow-sm'
                            : 'bg-[#eee3cd] text-[var(--ink-muted)]'
                        }`}
                      >
                        {isSelected ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                      </span>
                    </div>

                    {/* Dish Name */}
                    <h3 className="font-bold text-base text-[var(--ink)] mt-2">
                      {dish.name}
                    </h3>
                    <p className="font-serif italic text-xs text-[var(--color-copper)]">
                      {dish.vernacularName}
                    </p>

                    <p className="text-xs text-[var(--ink-muted)] mt-1.5 line-clamp-2">
                      {dish.description}
                    </p>
                  </div>

                  {/* Bottom: Ingredients Preview */}
                  <div className="mt-4 pt-2.5 border-t border-[#dfd1b5] text-[10px] text-[var(--ink-muted)] flex items-center justify-between">
                    <span>{dish.ingredients.length} Key Ingredients</span>
                    <span className="font-mono font-bold text-[var(--ink)]">
                      Base {dish.baseServingBenchmark} Pax
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Live Kitchen Order Ticket (KOT) & AI Ingredients (5 Cols) */}
        <div className="lg:col-span-5">
          {currentEvent && <LiveKot event={currentEvent} />}
        </div>
      </div>
    </div>
  );
}
