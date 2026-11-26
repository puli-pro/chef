'use client';

import React from 'react';
import { ICON_KEY } from '@/components/calendar/event-visuals';
import { soundEngine } from '@/lib/sound';

/**
 * The kind of event decides the booking's name, logo and colour on the calendar.
 * `suffix` is what follows the family name, written so the calendar's name-based
 * logo lookup (event-visuals.tsx) picks the matching image.
 */
export const EVENT_TYPES: { key: string; label: string; suffix: string }[] = [
  { key: 'wedding', label: 'Wedding', suffix: 'Wedding & Banquet' },
  { key: 'celebration', label: 'Celebration', suffix: 'Celebration' },
  { key: 'festival', label: 'Festival', suffix: 'Festival Feast' },
  { key: 'sangeet', label: 'Sangeet', suffix: 'Sangeet Night' },
  { key: 'ceremony', label: 'Ceremony', suffix: 'Ceremony' },
  { key: 'baby-shower', label: 'Baby shower', suffix: 'Baby Shower' },
  { key: 'catering', label: 'Other catering', suffix: 'Catering' },
];

const ICON_FOR: Record<string, string> = {
  wedding: 'Wedding',
  celebration: 'Celebration',
  festival: 'Festival',
  sangeet: 'Sangeet',
  ceremony: 'Ceremony',
  'baby-shower': 'Baby shower',
  catering: 'Catering',
};

/** Seven logo tiles; one is chosen. Same logos as the calendar and its icon key. */
export function EventTypePicker({ value, onChange }: { value: string; onChange: (key: string) => void }) {
  return (
    <div role="radiogroup" aria-label="Type of event" className="grid grid-cols-2 items-start gap-3 sm:grid-cols-4 xl:grid-cols-7">
      {EVENT_TYPES.map((t) => {
        const selected = t.key === value;
        const entry = ICON_KEY.find((k) => k.label === ICON_FOR[t.key]);
        const Icon = entry?.icon;
        return (
          <button
            key={t.key}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => { soundEngine.playClick(); onChange(t.key); }}
            className={`group flex flex-col overflow-hidden rounded-2xl border-2 text-left transition-[border-color,box-shadow,transform] active:translate-y-px ${
              selected
                ? 'border-[var(--brand)] shadow-[0_0_0_3px_color-mix(in_srgb,var(--brand)_28%,transparent)]'
                : 'border-[var(--line-default)] hover:border-[var(--brand-mid)] hover:shadow-[var(--shadow-1)]'
            }`}
          >
            <span className="flex aspect-square w-full items-center justify-center overflow-hidden bg-white text-[var(--brand)]">
              {Icon && <Icon className="h-full w-full object-contain p-0.5" />}
            </span>
            <span className={`block border-t-2 border-dashed px-2.5 py-2 text-[15px] font-bold leading-tight ${
              selected ? 'border-[var(--brand)] bg-[var(--brand-soft)] text-[var(--brand-strong)]' : 'border-[var(--line-default)] bg-[var(--bg-sunken)] text-[var(--text-strong)]'}`}>
              {t.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
