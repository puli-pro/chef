'use client';

import React from 'react';
import { Minus, Plus, Users } from 'lucide-react';
import { soundEngine } from '@/lib/sound';

const MIN = 10;
const SLIDER_MAX = 5000;       // the slider covers 10 to 5,000; the number can go higher by typing
const HARD_MAX = 50000;
const STOPS = [100, 250, 500, 1000, 2500, 5000];

/** Guest counts feel natural on a log scale: small events need fine control, big ones coarse. */
const toPos = (v: number) => Math.round((1000 * Math.log(Math.min(Math.max(v, MIN), SLIDER_MAX) / MIN)) / Math.log(SLIDER_MAX / MIN));
const stepFor = (v: number) => (v < 100 ? 5 : v < 500 ? 25 : v < 1000 ? 50 : v < 2500 ? 100 : 250);
function fromPos(pos: number): number {
  const raw = MIN * Math.pow(SLIDER_MAX / MIN, pos / 1000);
  const step = stepFor(raw);
  return Math.min(SLIDER_MAX, Math.max(MIN, Math.round(raw / step) * step));
}

/**
 * Draggable guest count: a big editable number, a log-scale slider with a marigold thumb,
 * stops to jump to, and step buttons. Keyboard: arrows move by a sensible step for the size.
 */
export function GuestSlider({ value, onChange, compact = false }: { value: number; onChange: (n: number) => void; compact?: boolean }) {
  const pos = toPos(value);
  const clamp = (n: number) => Math.min(HARD_MAX, Math.max(0, Math.floor(n)));

  return (
    <div className={`rounded-2xl border-2 border-[var(--line-default)] bg-[var(--bg-sunken)] ${compact ? 'p-3' : 'p-4 sm:p-5'}`}>
      <div className="flex items-center justify-between gap-3">
        <button type="button" aria-label="Fewer guests" onClick={() => { soundEngine.playClick(); onChange(clamp(Math.max(MIN, value - stepFor(value - 1)))); }}
          className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-xl border-2 border-[var(--line-strong)] bg-[var(--bg-raised)] text-[var(--text-strong)] shadow-[var(--shadow-1)] transition-[background-color,transform] hover:bg-[var(--brand-soft)] active:translate-y-px">
          <Minus aria-hidden className="h-6 w-6" />
        </button>

        <label htmlFor="guests" className="flex min-w-0 flex-1 flex-col items-center">
          <span className="flex items-baseline gap-2">
            <Users aria-hidden className="h-6 w-6 self-center text-[var(--brand)]" />
            <input
              id="guests"
              type="number"
              required
              min={MIN}
              max={HARD_MAX}
              step={1}
              inputMode="numeric"
              value={value}
              onChange={(e) => onChange(clamp(Number(e.target.value) || 0))}
              className="w-[5.5ch] min-w-0 rounded-none bg-transparent text-center font-mono text-[44px] font-bold leading-none text-[var(--text-strong)] [appearance:textfield] border-b-4 border-transparent transition-colors focus:border-[var(--accent)] focus:outline-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
              style={{ width: `${Math.max(String(value).length, 3) + 1.5}ch` }}
            />
            {!compact && <span className="text-lg font-semibold text-[var(--text-muted)]">guests</span>}
          </span>
          {!compact && <span className="mt-1 text-sm text-[var(--text-muted)]">Drag the slider, or tap the number to type</span>}
        </label>

        <button type="button" aria-label="More guests" onClick={() => { soundEngine.playClick(); onChange(clamp(value + stepFor(value))); }}
          className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-xl border-2 border-[var(--line-strong)] bg-[var(--bg-raised)] text-[var(--text-strong)] shadow-[var(--shadow-1)] transition-[background-color,transform] hover:bg-[var(--brand-soft)] active:translate-y-px">
          <Plus aria-hidden className="h-6 w-6" />
        </button>
      </div>

      <div className="mt-4 px-1">
        <input
          type="range"
          className="kslider"
          min={0}
          max={1000}
          step={1}
          value={pos}
          aria-label="Guest count"
          aria-valuetext={`${value.toLocaleString('en-IN')} guests`}
          style={{ ['--fill' as string]: `${pos / 10}%` }}
          onChange={(e) => onChange(fromPos(Number(e.target.value)))}
          onKeyDown={(e) => {
            const dir = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : 0;
            if (!dir) return;
            e.preventDefault();
            onChange(clamp(Math.min(SLIDER_MAX, Math.max(MIN, value + dir * stepFor(dir > 0 ? value : value - 1)))));
          }}
        />
        <div className="mt-1 flex flex-wrap justify-between gap-y-2">
          {STOPS.map((n) => (
            <button key={n} type="button" onClick={() => { soundEngine.playClick(); onChange(n); }}
              className={`min-h-[44px] rounded-full px-2.5 font-mono text-sm font-bold transition-colors ${
                value === n ? 'bg-[var(--brand)] text-white' : 'text-[var(--text-default)] hover:bg-[var(--brand-soft)]'}`}>
              {n >= 1000 ? `${n / 1000}k` : n}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
