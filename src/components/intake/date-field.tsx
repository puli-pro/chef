'use client';

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Calendar, ChevronDown, ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { BookingPhase } from '@/types/catering';
import { MONTH_NAMES, WEEKDAYS, addDays, buildWeeks, localToday, parts } from '@/components/calendar/calendar-dates';
import { inputClass } from './intake-field';

const MIN_YEAR = 2000;
const MAX_YEAR = 2100;
const WEEKDAYS_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const ymKey = (y: number, m: number) => y * 12 + m;

/** True from the `sm` breakpoint up: a popover under the field. Below it the calendar is a bottom sheet. */
function useWide() {
  const [wide, setWide] = useState(true);
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 640px)');
    const on = () => setWide(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return wide;
}

/**
 * Date entry that works the same on a phone and a laptop (the phone's own date dialog cannot jump months or years).
 * The field opens a calendar: arrows for the month, tap the month name to jump to any month of any year,
 * days already booked are marked (solid dot finalized, ring in talks), the other end of the chosen range is tinted.
 */
export function DateField({
  id, value, min, onChange, rangeStart, rangeEnd, phaseOf, label,
}: {
  id: string;
  value: string;
  min: string;
  onChange: (ds: string) => void;
  rangeStart: string;
  rangeEnd: string;
  phaseOf: (ds: string) => BookingPhase | null;
  label: string;
}) {
  const [open, setOpen] = useState(false);
  const wide = useWide();
  const reduce = useReducedMotion();
  const dialogId = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const box = useRef<HTMLDivElement>(null);

  const close = useCallback(() => { setOpen(false); trigger.current?.focus(); }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
    const onDown = (e: MouseEvent) => {
      if (box.current && !box.current.contains(e.target as Node) && !trigger.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onDown);
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('mousedown', onDown); };
  }, [open, close]);

    const panel = (
    <CalendarPanel
      key={open ? 'open' : 'closed'}
      dialogId={dialogId}
      value={value}
      min={min}
      rangeStart={rangeStart}
      rangeEnd={rangeEnd}
      phaseOf={phaseOf}
      label={label}
      sheet={!wide}
      onPick={(ds) => { onChange(ds); close(); }}
      onClose={close}
    />
  );

  return (
    <div className="relative">
      <button
        ref={trigger}
        id={id}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? dialogId : undefined}
        onClick={() => setOpen((o) => !o)}
        className={`${inputClass} flex items-center justify-between gap-2 py-1.5 text-left`}
      >
        {value ? (
          <span className="min-w-0">
            <span className="block text-sm font-semibold leading-tight text-[var(--signal)]">{WEEKDAYS_LONG[new Date(Date.UTC(parts(value).y, parts(value).m, parts(value).d)).getUTCDay()]}</span>
            <span className="block whitespace-nowrap text-[17px] font-bold leading-tight tabular-nums text-[var(--text-strong)]">{parts(value).d} {MONTH_NAMES[parts(value).m]} {parts(value).y}</span>
          </span>
        ) : (
          <span className="font-normal text-[var(--text-muted)]">Choose a date</span>
        )}
        <ChevronDown aria-hidden className={`h-5 w-5 flex-shrink-0 text-[var(--brand)] transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {open && wide && (
          <motion.div
            ref={box}
            initial={reduce ? false : { opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            className="absolute left-0 top-[calc(100%+6px)] z-40 w-[22rem] max-w-[calc(100vw-2rem)] rounded-2xl border-2 border-[var(--line-strong)] bg-[var(--bg-raised)] shadow-[var(--shadow-3)]"
          >
            {panel}
          </motion.div>
        )}
      </AnimatePresence>

      {typeof document !== 'undefined' && createPortal(
        <AnimatePresence>
          {open && !wide && (
            <div className="fixed inset-0 z-[80]">
              <motion.div
                initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}
                className="absolute inset-0 bg-[rgb(30_24_10/0.55)]" onClick={() => setOpen(false)} aria-hidden
              />
              <motion.div
                ref={box}
                initial={reduce ? false : { y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-x-0 bottom-0 max-h-[92dvh] overflow-y-auto rounded-t-3xl border-t-2 border-[var(--line-strong)] bg-[var(--bg-raised)] pb-[env(safe-area-inset-bottom)] shadow-[var(--shadow-3)]"
              >
                {panel}
              </motion.div>
            </div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </div>
  );
}

function CalendarPanel({
  dialogId, value, min, rangeStart, rangeEnd, phaseOf, label, sheet, onPick, onClose,
}: {
  dialogId: string;
  value: string;
  min: string;
  rangeStart: string;
  rangeEnd: string;
  phaseOf: (ds: string) => BookingPhase | null;
  label: string;
  sheet: boolean;
  onPick: (ds: string) => void;
  onClose: () => void;
}) {
  const today = useMemo(() => localToday(), []);
  const start = value || min || today;
  const [view, setView] = useState(() => { const p = parts(start); return { y: p.y, m: p.m }; });
  const [mode, setMode] = useState<'days' | 'months'>('days');
  const [yearText, setYearText] = useState(String(view.y));
  const [focusDs, setFocusDs] = useState(start);
  const grid = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  const weeks = useMemo(() => buildWeeks(view.y, view.m), [view]);
  const minKey = ymKey(parts(min).y, parts(min).m);

  const goMonth = (delta: number) => {
    const k = ymKey(view.y, view.m) + delta;
    const y = Math.floor(k / 12);
    if (y < MIN_YEAR || y > MAX_YEAR) return;
    setView({ y, m: k - y * 12 });
  };
  const setYear = (y: number) => {
    const c = Math.min(MAX_YEAR, Math.max(MIN_YEAR, y));
    setView((v) => ({ ...v, y: c }));
    setYearText(String(c));
  };

  // Focus the chosen day when the calendar opens, and follow the keyboard afterwards
  useEffect(() => {
    if (mode !== 'days') return;
    const el = grid.current?.querySelector<HTMLElement>(`[data-ds="${focusDs}"]`);
    if (first.current) { first.current = false; el?.focus({ preventScroll: true }); return; }
    if (el && grid.current?.contains(document.activeElement)) el.focus({ preventScroll: true });
  }, [focusDs, mode, view]);

  const onGridKey = (e: React.KeyboardEvent) => {
    const step: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    if (!(e.key in step) && e.key !== 'PageUp' && e.key !== 'PageDown') return;
    e.preventDefault();
    let next = focusDs;
    if (e.key in step) next = addDays(focusDs, step[e.key]);
    else { const p = parts(focusDs); const d = new Date(Date.UTC(p.y, p.m + (e.key === 'PageUp' ? -1 : 1), p.d)); next = d.toISOString().slice(0, 10); }
    if (next < min) return;
    setFocusDs(next);
    const p = parts(next);
    if (p.y !== view.y || p.m !== view.m) setView({ y: p.y, m: p.m });
  };

  const prevDisabled = ymKey(view.y, view.m) <= minKey;
  const arrow = 'flex h-12 w-12 items-center justify-center rounded-xl text-[var(--text-strong)] transition-colors hover:bg-[var(--bg-sunken)] active:bg-[var(--brand-soft)] disabled:opacity-30 disabled:hover:bg-transparent';

  return (
    <div id={dialogId} role="dialog" aria-label={`${label}: choose a date`} className="p-3">
      <div className="flex items-center justify-between gap-1 pb-1">
        <p className="px-2 text-sm font-bold text-[var(--text-muted)]">{label}</p>
        {sheet && (
          <button type="button" onClick={onClose} aria-label="Close calendar" className={`${arrow} -mr-1`}><X className="h-6 w-6" /></button>
        )}
      </div>

      {/* Month and year: arrows step one month, the name opens every month of every year */}
      <div className="flex items-center justify-between gap-1">
        <button type="button" className={arrow} disabled={mode === 'days' ? prevDisabled : view.y <= MIN_YEAR} onClick={() => (mode === 'days' ? goMonth(-1) : setYear(view.y - 1))} aria-label={mode === 'days' ? 'Previous month' : 'Previous year'}>
          <ChevronLeft className="h-6 w-6" />
        </button>
        <button
          type="button"
          onClick={() => { setMode((m) => (m === 'days' ? 'months' : 'days')); setYearText(String(view.y)); }}
          aria-expanded={mode === 'months'}
          aria-label={`${MONTH_NAMES[view.m]} ${view.y}. Change month or year`}
          className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl px-3 font-display text-xl font-semibold text-[var(--text-strong)] transition-colors hover:bg-[var(--bg-sunken)] active:bg-[var(--brand-soft)]"
        >
          {mode === 'days' ? `${MONTH_NAMES[view.m]} ${view.y}` : 'Pick month and year'}
          <ChevronDown aria-hidden className={`h-5 w-5 text-[var(--brand)] transition-transform ${mode === 'months' ? 'rotate-180' : ''}`} />
        </button>
        <button type="button" className={arrow} disabled={mode === 'days' ? false : view.y >= MAX_YEAR} onClick={() => (mode === 'days' ? goMonth(1) : setYear(view.y + 1))} aria-label={mode === 'days' ? 'Next month' : 'Next year'}>
          <ChevronRight className="h-6 w-6" />
        </button>
      </div>

      {mode === 'months' ? (
        <div className="mt-2">
          <label className="flex items-center justify-center gap-3">
            <span className="text-sm font-semibold text-[var(--text-muted)]">Year</span>
            <input
              inputMode="numeric"
              value={yearText}
              onChange={(e) => {
                const d = e.target.value.replace(/\D/g, '').slice(0, 4);
                setYearText(d);
                if (d.length === 4 && Number(d) >= MIN_YEAR && Number(d) <= MAX_YEAR) setView((v) => ({ ...v, y: Number(d) }));
              }}
              onBlur={() => setYearText(String(view.y))}
              className="min-h-[48px] w-[6.5ch] rounded-xl border-2 border-[var(--line-strong)] bg-[var(--bg-surface)] text-center font-mono text-lg font-bold tabular-nums text-[var(--text-strong)] focus:border-[var(--brand)] focus:outline-none"
            />
          </label>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {MONTH_NAMES.map((name, i) => {
              const past = ymKey(view.y, i) < minKey;
              const sel = view.m === i && parts(start).y === view.y && parts(start).m === i;
              return (
                <button
                  key={name}
                  type="button"
                  disabled={past}
                  onClick={() => { setView({ y: view.y, m: i }); setFocusDs(`${view.y}-${String(i + 1).padStart(2, '0')}-01` < min ? min : `${view.y}-${String(i + 1).padStart(2, '0')}-01`); setMode('days'); }}
                  className={`min-h-[56px] rounded-xl text-base font-semibold transition-colors disabled:opacity-30 ${
                    sel ? 'bg-[var(--brand)] text-white' : view.m === i ? 'bg-[var(--brand-soft)] text-[var(--brand-strong)]' : 'bg-[var(--bg-surface)] text-[var(--text-strong)] hover:bg-[var(--brand-soft)]'}`}
                >
                  {name.slice(0, 3)}
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <>
          <div className="mt-1 grid grid-cols-7 text-center" aria-hidden>
            {WEEKDAYS.map((w) => <span key={w} className="py-1.5 text-xs font-bold text-[var(--text-muted)]">{w.slice(0, 2)}</span>)}
          </div>
          <div ref={grid} role="grid" aria-label={`${MONTH_NAMES[view.m]} ${view.y}`} onKeyDown={onGridKey} className="grid grid-cols-7 gap-y-1">
            {weeks.flat().map((c) => {
              if (!c.inMonth) return <span key={c.ds} aria-hidden />;
              const disabled = c.ds < min;
              const sel = c.ds === value;
              const inRange = !!rangeStart && !!rangeEnd && c.ds >= rangeStart && c.ds <= rangeEnd;
              const phase = phaseOf(c.ds);
              return (
                <button
                  key={c.ds}
                  type="button"
                  role="gridcell"
                  data-ds={c.ds}
                  tabIndex={c.ds === focusDs ? 0 : -1}
                  disabled={disabled}
                  aria-selected={sel}
                  aria-current={c.ds === today ? 'date' : undefined}
                  aria-label={`${c.day} ${MONTH_NAMES[view.m]} ${view.y}${phase === 'finalized' ? ', already finalized' : phase === 'in_talks' ? ', in talks' : ''}`}
                  onClick={() => onPick(c.ds)}
                  className={`relative mx-auto flex h-12 w-12 flex-col items-center justify-center rounded-full font-mono text-base font-semibold tabular-nums transition-colors disabled:opacity-30 ${
                    sel
                      ? 'bg-[var(--brand)] text-white shadow-[var(--shadow-1)]'
                      : inRange
                      ? 'bg-[var(--brand-soft)] text-[var(--brand-strong)]'
                      : 'text-[var(--text-strong)] hover:bg-[var(--bg-sunken)]'} ${c.ds === today && !sel ? 'ring-2 ring-inset ring-[var(--accent)]' : ''}`}
                >
                  {c.day}
                  {phase && (
                    <span
                      aria-hidden
                      className={`absolute bottom-1.5 h-1.5 w-1.5 rounded-full ${
                        phase === 'finalized'
                          ? sel ? 'bg-white' : 'bg-[var(--signal)]'
                          : sel ? 'border border-white' : 'border-[1.5px] border-[var(--accent-ink)]'}`}
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="mt-2 flex items-center justify-between gap-3 border-t border-[var(--line-subtle)] pt-2">
            <button
              type="button"
              disabled={today < min}
              onClick={() => onPick(today)}
              className="min-h-[48px] rounded-xl border-2 border-[var(--line-strong)] bg-[var(--bg-raised)] px-4 text-sm font-bold text-[var(--text-strong)] hover:bg-[var(--bg-sunken)] disabled:opacity-40"
            >
              <Calendar aria-hidden className="mr-1.5 inline h-4 w-4 align-[-2px]" />Today
            </button>
            <p className="text-xs leading-snug text-[var(--text-muted)]">
              <span aria-hidden className="mr-1 inline-block h-1.5 w-1.5 rounded-full bg-[var(--signal)] align-middle" />finalized
              <span aria-hidden className="ml-3 mr-1 inline-block h-1.5 w-1.5 rounded-full border-[1.5px] border-[var(--accent-ink)] align-middle" />in talks
            </p>
          </div>
        </>
      )}
    </div>
  );
}
