'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { BookingPhase } from '@/types/catering';
import { StatusMark } from './calendar-status';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const MIN_YEAR = 2000;
const MAX_YEAR = 2100;

export interface MonthSummary {
  count: number;
  phase: BookingPhase | null;   // strongest booking phase in that month
}

interface Props {
  year: number;
  month: number;                                   // 0-11, the month currently shown
  today: { year: number; month: number } | null;
  summarize: (year: number, month: number) => MonthSummary;
  onSelect: (year: number, month: number) => void;
  onClose: () => void;
}

const clampYear = (y: number) => Math.min(MAX_YEAR, Math.max(MIN_YEAR, y));

/**
 * Jump to any month of any year in one step.
 * Year: arrows or type four digits. Months: a 3 x 4 grid that also shows where bookings are.
 * Keys: arrows move between months, Page Up / Page Down change year, Home / End jump to first / last month, Esc closes.
 */
export function MonthYearPicker({ year, month, today, summarize, onSelect, onClose }: Props) {
  const [viewYear, setViewYear] = useState(year);
  const [yearText, setYearText] = useState(String(year));
  const boxRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  const goYear = (y: number) => {
    const next = clampYear(y);
    setViewYear(next);
    setYearText(String(next));
  };

  useEffect(() => {
    gridRef.current?.querySelector<HTMLElement>(`[data-idx="${month}"]`)?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); } };
    const onDown = (e: MouseEvent) => {
      const trigger = (e.target as HTMLElement).closest('[data-picker-trigger]');
      if (boxRef.current && !boxRef.current.contains(e.target as Node) && !trigger) onClose();
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onDown);
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('mousedown', onDown); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onGridKey = (e: React.KeyboardEvent) => {
    const current = Number((document.activeElement as HTMLElement | null)?.dataset.idx ?? month);
    const moves: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -3, ArrowDown: 3 };
    if (e.key in moves) {
      e.preventDefault();
      const next = Math.min(11, Math.max(0, current + moves[e.key]));
      gridRef.current?.querySelector<HTMLElement>(`[data-idx="${next}"]`)?.focus();
    } else if (e.key === 'Home' || e.key === 'End') {
      e.preventDefault();
      gridRef.current?.querySelector<HTMLElement>(`[data-idx="${e.key === 'Home' ? 0 : 11}"]`)?.focus();
    } else if (e.key === 'PageUp' || e.key === 'PageDown') {
      e.preventDefault();
      e.stopPropagation();
      goYear(viewYear + (e.key === 'PageUp' ? -1 : 1));
    }
  };

  const onYearInput = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 4);
    setYearText(digits);
    if (digits.length === 4) {
      const n = Number(digits);
      if (n >= MIN_YEAR && n <= MAX_YEAR) setViewYear(n);
    }
  };

  const arrowBtn =
    'w-12 h-12 flex items-center justify-center rounded-lg text-[var(--text-strong)] hover:bg-[var(--bg-sunken)] active:bg-[var(--brand-soft)] transition-colors disabled:opacity-40 disabled:hover:bg-transparent';

  return (
    <motion.div
      ref={boxRef}
      role="dialog"
      aria-label="Choose month and year"
      initial={{ opacity: 0, y: -6, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -6, scale: 0.98 }}
      transition={{ duration: 0.16, ease: 'easeOut' }}
      style={{ originY: 0, originX: 0 }}
      className="absolute left-0 top-full z-50 mt-2 w-[min(22rem,calc(100vw-1.5rem))] rounded-2xl border border-[var(--line-default)] bg-[var(--bg-raised)] p-3 shadow-[var(--shadow-3)]"
    >
      {/* Year */}
      <div className="flex items-center justify-between">
        <button type="button" className={arrowBtn} onClick={() => goYear(viewYear - 1)} disabled={viewYear <= MIN_YEAR} aria-label="Previous year">
          <ChevronLeft className="w-5 h-5" />
        </button>
        <label className="flex items-center">
          <span className="sr-only">Year</span>
          <input
            inputMode="numeric"
            value={yearText}
            onChange={(e) => onYearInput(e.target.value)}
            onBlur={() => setYearText(String(viewYear))}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); setYearText(String(viewYear)); gridRef.current?.querySelector<HTMLElement>('[data-idx]')?.focus(); } }}
            aria-describedby="year-hint"
            className="w-[6.5ch] rounded-lg border border-transparent bg-transparent text-center font-display text-2xl font-semibold tabular-nums text-[var(--text-strong)] hover:border-[var(--line-default)] focus:border-[var(--line-strong)] min-h-[48px]"
          />
        </label>
        <button type="button" className={arrowBtn} onClick={() => goYear(viewYear + 1)} disabled={viewYear >= MAX_YEAR} aria-label="Next year">
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
      <p id="year-hint" className="sr-only">Type a four digit year, or use the arrows.</p>

      {/* Months */}
      <div ref={gridRef} onKeyDown={onGridKey} role="group" aria-label={`Months of ${viewYear}`} className="mt-1 grid grid-cols-3 gap-2">
        {MONTHS.map((name, i) => {
          const selected = viewYear === year && i === month;
          const isToday = !!today && today.year === viewYear && today.month === i;
          const { count, phase } = summarize(viewYear, i);
          return (
            <button
              key={name}
              type="button"
              data-idx={i}
              aria-pressed={selected}
              aria-current={isToday ? 'date' : undefined}
              aria-label={`${name} ${viewYear}${count ? `, ${count} ${count === 1 ? 'booking' : 'bookings'}` : ''}${isToday ? ', this month' : ''}`}
              onClick={() => onSelect(viewYear, i)}
              className={`relative min-h-[56px] rounded-xl px-2 py-2 text-left transition-colors ${
                selected
                  ? 'bg-[var(--brand)] text-white shadow-[var(--shadow-1)]'
                  : 'bg-[var(--bg-surface)] text-[var(--text-strong)] hover:bg-[var(--brand-soft)] active:bg-[var(--brand-mid)]'
              } ${isToday && !selected ? 'ring-2 ring-inset ring-[var(--accent)]' : ''}`}
            >
              <span className="block text-sm font-semibold">{name.slice(0, 3)}</span>
              <span className={`mt-0.5 flex items-center gap-1.5 text-xs tabular-nums ${selected ? 'text-white/80' : 'text-[var(--text-muted)]'}`}>
                {count > 0 && phase ? (
                  <>
                    <StatusMark phase={phase} className={selected ? 'ring-1 ring-white/70' : ''} /> {count}
                  </>
                ) : (
                  <span aria-hidden>&nbsp;</span>
                )}
              </span>
            </button>
          );
        })}
      </div>

      {/* Footer */}
      <div className="mt-3 flex items-center justify-between gap-3 border-t border-[var(--line-subtle)] pt-3">
        <button
          type="button"
          disabled={!today}
          onClick={() => today && onSelect(today.year, today.month)}
          className="min-h-[48px] flex-shrink-0 whitespace-nowrap rounded-lg border border-[var(--line-default)] bg-[var(--bg-raised)] px-4 text-sm font-semibold text-[var(--text-strong)] hover:bg-[var(--bg-sunken)] transition-colors disabled:opacity-50"
        >
          This month
        </button>
        <p className="hidden text-xs leading-snug text-[var(--text-muted)] sm:block">
          Arrow keys move, Page Up and Page Down change year.
        </p>
      </div>
    </motion.div>
  );
}
