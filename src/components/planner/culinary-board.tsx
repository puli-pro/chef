'use client';

import React, { useState } from 'react';
import { useChefStore } from '@/stores/chef-store';
import { soundEngine } from '@/lib/sound';
import { BananaLeafPlatter } from './banana-leaf-platter';
import { DishConveyor } from './dish-conveyor';
import { LiveKot } from './live-kot';
import { Calendar, Utensils, Sparkles, ChefHat } from 'lucide-react';

export function CulinaryBoard() {
  const {
    events,
    activeEventId,
    setActiveEventId,
    activeSessionId,
    setActiveSessionId,
    toggleDishInSession,
  } = useChefStore();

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

  const handleClearAll = () => {
    if (currentEvent && currentSession) {
      selectedDishIds.forEach((id) => {
        toggleDishInSession(currentEvent.id, currentSession.id, id);
      });
    }
  };

  return (
    <div className="w-full space-y-6">
      {/* Top Banner: Event Context, Headcounts, and Date Switcher */}
      <div className="w-full bg-[var(--paper)] p-5 sm:p-6 rounded-3xl border-2 border-[var(--line-default)] shadow-sm flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs uppercase font-extrabold tracking-widest text-[var(--color-copper)]">
              Artisanal Culinary Plating Stage & Live KOT
            </span>
            <span className="text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase bg-[var(--color-vacant)] text-white shadow-xs">
              {currentEvent?.bookingPhase.replace('_', ' ')}
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-bold font-serif text-[var(--ink)] mt-1">
            {currentEvent?.eventName}
          </h2>

          <div className="text-xs text-[var(--ink-muted)] flex flex-wrap items-center gap-x-4 gap-y-1 mt-1 font-medium">
            <span>👤 Host: <strong className="text-[var(--ink)]">{currentEvent?.customer.fullName}</strong></span>
            <span>📱 {currentEvent?.customer.phoneNumber}</span>
            <span>📅 {currentEvent?.startDate} to {currentEvent?.endDate}</span>
            <span>👥 <strong className="text-[var(--color-copper)]">{currentEvent?.totalGuestCount} Total Guests</strong></span>
          </div>
        </div>

        {/* Switch Event Selector */}
        <div className="flex items-center gap-3 w-full lg:w-auto">
          <label className="text-xs font-bold text-[var(--ink-muted)] whitespace-nowrap">
            Selected Booking:
          </label>
          <select
            value={currentEvent?.id}
            onChange={(e) => {
              soundEngine.playClick();
              setActiveEventId(e.target.value);
            }}
            className="bg-[var(--bg-raised)] border-2 border-[var(--line-default)] rounded-xl px-3.5 py-2 text-xs font-bold text-[var(--ink)] outline-none focus:border-[var(--color-copper)] shadow-xs w-full lg:w-auto"
          >
            {events.map((evt) => (
              <option key={evt.id} value={evt.id}>
                {evt.eventName} ({evt.startDate})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Multi-Date Session Navigation Tabs */}
      <div className="w-full bg-[var(--bg-sunken)] p-2 rounded-2xl border border-[var(--line-strong)] flex items-center gap-2 overflow-x-auto shadow-inner">
        {currentEvent?.sessions.map((sess) => {
          const isSelected = sess.id === currentSession?.id;
          return (
            <button
              key={sess.id}
              onClick={() => {
                soundEngine.playClick();
                setActiveSessionId(sess.id);
              }}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-2 select-none ${
                isSelected
                  ? 'bg-[var(--ink)] text-white shadow-md -translate-y-0.5'
                  : 'bg-white/60 text-[var(--ink)] hover:bg-white hover:text-[var(--ink)]'
              }`}
            >
              <Calendar className="w-3.5 h-3.5 text-[var(--color-talks)]" />
              <span>{sess.label}</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-white/20 text-white font-mono">
                {sess.selectedDishIds.length} plated
              </span>
            </button>
          );
        })}
      </div>

      {/* THREE-COLUMN FULL-WIDTH ARTISANAL STAGE */}
      <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* COLUMN 1: DISH CONVEYOR & RECIPE SELECTOR (3.5 / 12 Cols) */}
        <div className="lg:col-span-4 xl:col-span-3 bg-[var(--paper)] p-4 sm:p-5 rounded-3xl border-2 border-[var(--line-default)] shadow-md space-y-4">
          <div className="border-b border-[var(--line-default)] pb-3 flex items-center justify-between">
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-[var(--color-copper)]">
                Recipe Catalog
              </span>
              <h3 className="font-bold text-base text-[var(--ink)]">
                Pick Dishes to Plate
              </h3>
            </div>
            <Utensils className="w-5 h-5 text-[var(--color-copper)]" />
          </div>

          {/* Dish Conveyor */}
          <DishConveyor
            selectedDishIds={selectedDishIds}
            onToggleDish={handleDishToggle}
          />
        </div>

        {/* COLUMN 2: THE BANANA LEAF & ROYAL PLATTER CENTERPIECE (5.5 / 12 Cols) */}
        <div className="lg:col-span-8 xl:col-span-6 bg-[var(--paper)] p-4 sm:p-6 rounded-3xl border-2 border-[var(--line-default)] shadow-lg flex flex-col items-center">
          <div className="w-full border-b border-[var(--line-default)] pb-3 mb-2 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xl">🌿</span>
              <div>
                <h3 className="font-serif italic font-bold text-lg text-[var(--ink)]">
                  Tactile Platter Stage: <span className="font-sans not-italic text-sm text-[var(--color-copper)]">{currentSession?.label}</span>
                </h3>
                <p className="text-[11px] text-[var(--ink-muted)]">
                  Dishes appear directly on the leaf in traditional serving arrangement.
                </p>
              </div>
            </div>

            <span className="text-[11px] font-mono font-bold bg-[var(--bg-sunken)] px-2.5 py-1 rounded-xl border border-[var(--line-default)] text-[var(--ink)]">
              {(currentSession?.expectedAdults || 0) + (currentSession?.expectedChildren || 0) * 0.5} Pax
            </span>
          </div>

          {/* Platter Component */}
          <BananaLeafPlatter
            selectedDishIds={selectedDishIds}
            onToggleDish={handleDishToggle}
            onClearAll={handleClearAll}
            sessionName={currentSession?.label}
            expectedGuests={(currentSession?.expectedAdults || 0) + (currentSession?.expectedChildren || 0) * 0.5}
          />
        </div>

        {/* COLUMN 3: LIVE KOT RECEIPT & WHATSAPP ENGINE (3.0 / 12 Cols) */}
        <div className="lg:col-span-12 xl:col-span-3">
          {currentEvent && <LiveKot event={currentEvent} />}
        </div>
      </div>
    </div>
  );
}
