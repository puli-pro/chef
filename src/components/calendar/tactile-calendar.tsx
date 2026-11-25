'use client';

import React, { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useChefStore } from '@/stores/chef-store';
import { soundEngine } from '@/lib/sound';
import { Button3D } from '@/components/ui/button-3d';
import { CateringEvent, BookingPhase } from '@/types/catering';
import { MonthYearPicker, type MonthSummary } from './month-year-picker';
import { DayPanel } from './day-panel';
import { ScheduleRow } from './schedule-row';
import { EventGlyph, eventKind } from './event-visuals';
import { Mark, PenCircle, ScriptNote, TAPE_WEAVE_FINAL, TAPE_WEAVE_TALKS, tapeClip } from './calendar-visuals';
import { IconKey } from './icon-key';
import { AssetIcon } from '@/components/ui/asset-image';
import { ScheduleSide } from './schedule-side';
import { PHASE_LABEL, StatusMark, statusPillClass } from './calendar-status';
import {
  MONTH_NAMES, WEEKDAYS, addDays, buildWeeks, dayCount, formatRange, iso, localToday, longDate, parts, plural,
  relativeTiming, type Cell,
} from './calendar-dates';
import { AlertTriangle, ChevronDown, ChevronLeft, ChevronRight, HelpCircle, LayoutGrid, List, Plus, Search } from 'lucide-react';

// ─── Constants ───────────────────────────────────────────────────────────────

const MAX_LANES = 2;            // tapes shown per week before "+N more"
// Day-number row height is the CSS variable --day-row (44px, 68px from sm up so the event sticker never touches a booking name)
const LANE_PX = 96;             // height of one booking lane: a slim strip over a name that can wrap to two or three lines
const ACTIVE: BookingPhase[] = ['in_talks', 'finalized'];

type ViewMode = 'month' | 'schedule';

// ─── Tape layout: one continuous strip per booking per week ──────────────────

interface Segment {
  evt: CateringEvent;
  col0: number;
  col1: number;
  lane: number;
  startsHere: boolean;
  endsHere: boolean;
}

function layoutWeek(week: Cell[], events: CateringEvent[]) {
  const weekStart = week[0].ds;
  const weekEnd = week[6].ds;
  const sorted = events
    .filter((e) => e.startDate <= weekEnd && e.endDate >= weekStart)
    .sort((a, b) => a.startDate.localeCompare(b.startDate) || dayCount(b.startDate, b.endDate) - dayCount(a.startDate, a.endDate));

  const laneEnds: number[] = [];
  const segments: Segment[] = [];
  for (const evt of sorted) {
    const segStart = evt.startDate < weekStart ? weekStart : evt.startDate;
    const segEnd = evt.endDate > weekEnd ? weekEnd : evt.endDate;
    const col0 = week.findIndex((c) => c.ds === segStart);
    const col1 = week.findIndex((c) => c.ds === segEnd);
    let lane = laneEnds.findIndex((end) => end < col0);
    if (lane === -1) lane = laneEnds.push(col1) - 1;
    else laneEnds[lane] = col1;
    segments.push({ evt, col0, col1, lane, startsHere: evt.startDate >= weekStart, endsHere: evt.endDate <= weekEnd });
  }

  const visible = segments.filter((s) => s.lane < MAX_LANES);
  const hiddenPerCol = Array<number>(7).fill(0);
  for (const s of segments) {
    if (s.lane < MAX_LANES) continue;
    for (let c = s.col0; c <= s.col1; c++) hiddenPerCol[c]++;
  }
  return { visible, hiddenPerCol, laneCount: Math.min(laneEnds.length, MAX_LANES) };
}

/** The continuity strip: kumkum for finalized, marigold for in talks. The name sits below it. */
function stripClass(phase: BookingPhase) {
  switch (phase) {
    case 'finalized':
      return 'bg-[color-mix(in_srgb,var(--status-booked)_38%,var(--bg-raised))]';
    case 'in_talks':
      return 'bg-[color-mix(in_srgb,var(--status-talks)_42%,var(--bg-raised))]';
    default:
      return 'bg-[color-mix(in_srgb,var(--text-faint)_40%,var(--bg-raised))]';
  }
}
/** The name is the highlighted part: a solid marker on a light banner. */
function nameMarker(phase: BookingPhase) {
  if (phase === 'finalized') return 'bg-[var(--status-booked)] text-white';
  if (phase === 'in_talks') return 'bg-[var(--accent)] text-[var(--text-strong)]';
  return 'bg-[var(--text-muted)] text-white';
}

/** A day with a booking is lightly tinted; the tape and sticker carry the detail. */
function dayTint(phase: BookingPhase | null) {
  if (phase === 'finalized') return 'bg-[color-mix(in_srgb,var(--status-booked-soft)_65%,var(--bg-raised))]';
  if (phase === 'in_talks') return 'bg-[color-mix(in_srgb,var(--status-talks-soft)_75%,var(--bg-raised))]';
  if (phase) return 'bg-[var(--status-done-soft)]';
  return '';
}

function stickerClass(phase: BookingPhase): string {
  if (phase === 'finalized') return 'bg-[var(--status-booked)] text-white';
  if (phase === 'in_talks') return 'bg-[var(--status-talks-soft)] text-[var(--status-talks-ink)]';
  return 'bg-[var(--status-done-soft)] text-[var(--text-muted)]';
}

// ─── Segmented control with a sliding thumb ──────────────────────────────────

interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  icon?: React.ReactNode;
  mark?: React.ReactNode;
  count?: number;
}

function Segmented<T extends string>({
  label, value, options, onChange, layoutId, className = '',
}: {
  label: string;
  value: T;
  options: SegmentedOption<T>[];
  onChange: (v: T) => void;
  layoutId: string;
  className?: string;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className={`relative flex items-center gap-0.5 rounded-xl bg-[var(--bg-sunken)] p-1 shadow-[inset_0_1px_2px_rgb(60_40_10/0.1)] ${className}`}
    >
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(o.value)}
            className={`relative flex-shrink-0 min-h-[48px] rounded-lg px-3 inline-flex items-center gap-2 text-sm font-semibold whitespace-nowrap transition-colors ${
              active ? 'text-[var(--text-strong)]' : 'text-[var(--text-muted)] hover:text-[var(--text-strong)] active:bg-white/40'
            }`}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                aria-hidden
                transition={{ type: 'spring', visualDuration: 0.3, bounce: 0.12 }}
                className="absolute inset-0 rounded-lg bg-[var(--bg-raised)] shadow-[var(--shadow-1)]"
              />
            )}
            <span className="relative inline-flex items-center gap-2">
              {o.icon}
              {o.mark}
              {o.label}
              {o.count !== undefined && (
                <span className={`inline-flex h-6 min-w-[26px] items-center justify-center rounded-full px-1.5 font-mono text-[13px] font-bold tabular-nums ${active ? 'bg-[var(--brand)] text-white' : 'bg-[var(--text-strong)] text-[var(--bg-raised)]'}`}>{o.count}</span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}

// ─── Wide-screen detection (side panel on wide screens, bottom sheet otherwise) ──

function useWideScreen(): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const mq = window.matchMedia('(min-width: 1280px)');
      mq.addEventListener('change', onChange);
      return () => mq.removeEventListener('change', onChange);
    },
    () => window.matchMedia('(min-width: 1280px)').matches,
    () => false,
  );
}

// ─── Month board slide ───────────────────────────────────────────────────────

const boardVariants = {
  enter: (d: number) => ({ opacity: 0, x: d * 28 }),
  center: { opacity: 1, x: 0 },
  exit: (d: number) => ({ opacity: 0, x: d * -28 }),
};

// ─── Main component ──────────────────────────────────────────────────────────

export function TactileCalendar() {
  const {
    events, selectedDateRange, setSelectedDateRange, calendarFilter, setCalendarFilter,
    setActiveTab, setActiveEventId, checkDateCollision,
  } = useChefStore();

  const wide = useWideScreen();
  const [today, setToday] = useState<string | null>(null);   // set after mount: server and browser may disagree on the date
  const [year, setYear] = useState(() => new Date().getFullYear());
  const [month, setMonth] = useState(() => new Date().getMonth());
  const [direction, setDirection] = useState<1 | -1>(1);
  const [view, setView] = useState<ViewMode>('month');
  const [query, setQuery] = useState('');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [focusDay, setFocusDay] = useState<string | null>(null);   // the day shown in the ticket
  const [pendingFocus, setPendingFocus] = useState<string | null>(null);
  const [keyOpen, setKeyOpen] = useState(false);
  const [highlightId, setHighlightId] = useState<string | null>(null);   // booking just jumped to from the Schedule or search
  const [openMonths, setOpenMonths] = useState<Record<string, boolean>>({});
  const [notice, setNotice] = useState<{ kind: 'conflict' | 'error'; text: string } | null>(null);

  useEffect(() => setToday(localToday()), []);

  // The highlight fades after a few seconds
  useEffect(() => {
    if (!highlightId) return;
    const id = setTimeout(() => setHighlightId(null), 7000);
    return () => clearTimeout(id);
  }, [highlightId]);

  const closePicker = useCallback(() => setPickerOpen(false), []);

  // ── Navigation: previous / next, jump to any month, today ──
  const goTo = (y: number, m: number) => {
    const d = new Date(Date.UTC(y, m, 1));
    const ty = d.getUTCFullYear();
    const tm = d.getUTCMonth();
    if (ty === year && tm === month) return;
    setDirection(ty * 12 + tm > year * 12 + month ? 1 : -1);
    setYear(ty);
    setMonth(tm);
  };
  const goMonth = (delta: 1 | -1) => { soundEngine.playClick(); goTo(year, month + delta); };
  const goToday = () => { soundEngine.playClick(); const t = new Date(); goTo(t.getFullYear(), t.getMonth()); };
  const pickMonth = (y: number, m: number) => { soundEngine.playClick(); goTo(y, m); setPickerOpen(false); };

  // After a keyboard move into another month, focus the target day once that month has rendered
  useEffect(() => {
    if (!pendingFocus) return;
    const { y, m } = parts(pendingFocus);
    let tries = 0;
    const id = setInterval(() => {
      tries++;
      const el = document.querySelector<HTMLElement>(`[data-board="${y}-${m}"] [data-ds="${pendingFocus}"]`);
      if (el) { el.focus(); setPendingFocus(null); clearInterval(id); }
      else if (tries > 24) { setPendingFocus(null); clearInterval(id); }
    }, 50);
    return () => clearInterval(id);
  }, [pendingFocus]);

  // ── Data derived from the store ──
  const activeEventsOn = useCallback(
    (ds: string) => events.filter((e) => ACTIVE.includes(e.bookingPhase) && ds >= e.startDate && ds <= e.endDate),
    [events],
  );

  const q = query.trim().toLowerCase();
  const matchesQuery = useCallback(
    (e: CateringEvent) => !q || e.eventName.toLowerCase().includes(q) || e.customer.fullName.toLowerCase().includes(q),
    [q],
  );
  // The board keeps every booking of the chosen status; the search spotlights matches instead of hiding the rest
  const boardEvents = useMemo(
    () => events.filter((e) => calendarFilter !== 'vacant' && (calendarFilter === 'ALL' || e.bookingPhase === calendarFilter)),
    [events, calendarFilter],
  );
  const matches = useMemo(
    () => (q ? boardEvents.filter(matchesQuery).sort((a, b) => a.startDate.localeCompare(b.startDate)) : []),
    [boardEvents, matchesQuery, q],
  );
  const matchIds = useMemo(() => new Set(matches.map((m) => m.id)), [matches]);
  // The Schedule is a list, so there the search filters it
  const visibleEvents = useMemo(() => boardEvents.filter(matchesQuery), [boardEvents, matchesQuery]);

  const weeks = useMemo(() => buildWeeks(year, month), [year, month]);
  const monthStart = iso(Date.UTC(year, month, 1));
  const monthEnd = iso(Date.UTC(year, month + 1, 0));

  const vacantDays = useMemo(() => {
    const total = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
    return Array.from({ length: total }, (_, i) => iso(Date.UTC(year, month, i + 1)))
      .filter((ds) => (today ? ds >= today : true) && activeEventsOn(ds).length === 0);
  }, [year, month, today, activeEventsOn]);

  const vacantRanges = useMemo(() => {
    const out: { start: string; end: string }[] = [];
    for (const ds of vacantDays) {
      const last = out[out.length - 1];
      if (last && addDays(last.end, 1) === ds) last.end = ds;
      else out.push({ start: ds, end: ds });
    }
    return out;
  }, [vacantDays]);

  const monthBookings = events.filter((e) => ACTIVE.includes(e.bookingPhase) && e.startDate <= monthEnd && e.endDate >= monthStart).length;

  const counts: Record<string, number> = {
    ALL: events.length,
    vacant: vacantDays.length,
    in_talks: events.filter((e) => e.bookingPhase === 'in_talks').length,
    finalized: events.filter((e) => e.bookingPhase === 'finalized').length,
    completed: events.filter((e) => e.bookingPhase === 'completed').length,
    cancelled: events.filter((e) => e.bookingPhase === 'cancelled').length,
  };
  const filterOptions: SegmentedOption<string>[] = (['ALL', 'vacant', 'in_talks', 'finalized', 'completed', 'cancelled'] as const)
    .filter((f) => f === 'ALL' || f === 'vacant' || f === 'in_talks' || f === 'finalized' || counts[f] > 0)
    .map((f) => ({
      value: f,
      label: f === 'ALL' ? 'All' : PHASE_LABEL[f as BookingPhase],
      mark: f === 'ALL' ? undefined : <StatusMark phase={f as BookingPhase} />,
      count: counts[f],
    }));

  // For the month/year picker: how many bookings fall in a month and the strongest status
  const summarize = useCallback(
    (y: number, m: number): MonthSummary => {
      const s = iso(Date.UTC(y, m, 1));
      const e = iso(Date.UTC(y, m + 1, 0));
      const inMonth = events.filter((ev) => ACTIVE.includes(ev.bookingPhase) && ev.startDate <= e && ev.endDate >= s);
      return {
        count: inMonth.length,
        phase: inMonth.some((ev) => ev.bookingPhase === 'finalized') ? 'finalized' : inMonth.length ? 'in_talks' : null,
      };
    },
    [events],
  );

  // The next booking that has not finished yet: the calendar's one-line story
  const nextBooking = useMemo(
    () =>
      events
        .filter((e) => ACTIVE.includes(e.bookingPhase) && (!today || e.endDate >= today))
        .sort((a, b) => a.startDate.localeCompare(b.startDate))[0],
    [events, today],
  );

  // Schedule view: every booking in date order, grouped by month
  const scheduleGroups = useMemo(() => {
    const sorted = [...visibleEvents].sort((a, b) => a.startDate.localeCompare(b.startDate));
    const groups: { key: string; label: string; items: CateringEvent[] }[] = [];
    for (const e of sorted) {
      const { y, m } = parts(e.startDate);
      const key = `${y}-${m}`;
      let g = groups.find((x) => x.key === key);
      if (!g) { g = { key, label: `${MONTH_NAMES[m]} ${y}`, items: [] }; groups.push(g); }
      g.items.push(e);
    }
    return groups;
  }, [visibleEvents]);

  // Only the month of the next booking starts open; the others fold up to a one-line summary
  const currentKey = useMemo(() => {
    const g = scheduleGroups.find((x) => x.items.some((e) => !today || e.endDate >= today)) ?? scheduleGroups[scheduleGroups.length - 1];
    return g?.key ?? '';
  }, [scheduleGroups, today]);
  const monthIsOpen = (key: string) => !!q || (openMonths[key] ?? key === currentKey);

  // ── Selection ──
  const { start: selStart, end: selEnd } = selectedDateRange;
  const picking = !!selStart && !selEnd;
  const rangeComplete = !!selStart && !!selEnd;
  const rangeConflict = selStart && selEnd ? checkDateCollision(selStart, selEnd) : null;
  const inRange = (ds: string) => (!selStart ? false : !selEnd ? ds === selStart : ds >= selStart && ds <= selEnd);

  const clearSelection = useCallback(() => {
    setSelectedDateRange({ start: null, end: null });
    setFocusDay(null);
    setHighlightId(null);
    setNotice(null);
  }, [setSelectedDateRange]);

  const panelOpen = view === 'month' && !!(focusDay || selStart);

  const onDayClick = (cell: Cell) => {
    const booked = activeEventsOn(cell.ds);

    if (!picking) {
      if (booked.length) {
        soundEngine.playClick();
        // Tapping the open day again closes its ticket
        if (focusDay === cell.ds && !rangeComplete) { clearSelection(); return; }
        setSelectedDateRange({ start: null, end: null });
        setNotice(null);
        setFocusDay(cell.ds);
        return;
      }
      if (today && cell.ds < today) return;
      soundEngine.playClick();
      setNotice(null);
      setFocusDay(cell.ds);
      setSelectedDateRange({ start: cell.ds, end: null });
      return;
    }

    // Choosing the last day. Tapping an earlier day simply moves the start there.
    if (cell.ds < selStart!) {
      soundEngine.playClick();
      setNotice(null);
      if (booked.length) setSelectedDateRange({ start: null, end: null });
      else setSelectedDateRange({ start: cell.ds, end: null });
      setFocusDay(cell.ds);
      return;
    }
    soundEngine.playClick();
    const conflict = checkDateCollision(selStart!, cell.ds);
    setNotice(conflict ? { kind: 'conflict', text: `${conflict.eventName} is already finalized on ${formatRange(conflict.startDate, conflict.endDate)}.` } : null);
    if (conflict) soundEngine.playThud();
    setFocusDay(cell.ds);
    setSelectedDateRange({ start: selStart, end: cell.ds });
  };

  // Arrow keys move between days; a move past the edge of the month changes month
  const onDayKey = (e: React.KeyboardEvent, ds: string) => {
    const moves: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    if (!(e.key in moves)) return;
    e.preventDefault();
    const target = addDays(ds, moves[e.key]);
    const el = document.querySelector<HTMLElement>(`[data-board="${year}-${month}"] [data-ds="${target}"]:not([disabled])`);
    if (el) { el.focus(); return; }
    const { y, m } = parts(target);
    goTo(y, m);
    setPendingFocus(target);
  };

  const onSectionKey = (e: React.KeyboardEvent) => {
    const t = e.target as HTMLElement;
    if (e.key === 'Escape' && panelOpen && !pickerOpen && !t.matches('input')) {
      e.preventDefault();
      clearSelection();
      return;
    }
    if (t.closest('input, textarea, select, [role="dialog"]')) return;
    if (e.key !== 'PageUp' && e.key !== 'PageDown') return;
    e.preventDefault();
    const dir = e.key === 'PageUp' ? -1 : 1;
    if (e.shiftKey) goTo(year + dir, month);
    else goTo(year, month + dir);
  };

  const startIntake = () => {
    if (selStart && !selEnd) setSelectedDateRange({ start: selStart, end: selStart });
    else if (!selStart && focusDay) setSelectedDateRange({ start: focusDay, end: focusDay });
    soundEngine.playBrassChime();
    setActiveTab('intake');
  };

  const goPlanner = (id: string) => { setActiveEventId(id); setActiveTab('planner'); };
  const goRoute = (id: string) => { setActiveEventId(id); setActiveTab('travel'); };

  /** From the Schedule: jump to the month board with that booking's first day opened. */
  const showOnCalendar = (evt: CateringEvent) => {
    soundEngine.playClick();
    const p = parts(evt.startDate);
    setView('month');
    goTo(p.y, p.m);
    setSelectedDateRange({ start: null, end: null });
    setFocusDay(evt.startDate);
    setHighlightId(evt.id);
    setPendingFocus(evt.startDate);   // focusing the day scrolls it into view
  };

  const todayParts = today ? { year: parts(today).y, month: parts(today).m } : null;

  // Only one day is a keyboard tab stop; arrow keys move within the grid
  const tabStop =
    (focusDay && focusDay >= monthStart && focusDay <= monthEnd && focusDay) ||
    (today && today >= monthStart && today <= monthEnd && today) ||
    monthStart;

  const panel = (
    <DayPanel
      today={today}
      focusDay={focusDay}
      selStart={selStart}
      selEnd={selEnd}
      events={events}
      conflict={rangeConflict}
      onStartIntake={startIntake}
      onClear={clearSelection}
      onPlanner={goPlanner}
      onRoute={goRoute}
      onClose={clearSelection}
      compact={!wide}
    />
  );

  return (
    <section aria-label="Chef calendar" onKeyDown={onSectionKey} className="relative">
      <div className="flex items-start">
        <div className="min-w-0 flex-1">
          {/* ── Title: big serif month, year in kumkum italic, then one line that talks ── */}
          <header className="px-1 pb-4 pt-1 sm:px-0">
            <div className="flex flex-wrap items-end gap-x-4 gap-y-3">
              <div className="relative">
                <h2 className="m-0">
                  <button
                    type="button"
                    data-picker-trigger
                    aria-haspopup="dialog"
                    aria-expanded={pickerOpen}
                    onClick={() => { soundEngine.playClick(); setPickerOpen((o) => !o); }}
                    className="group -ml-2 flex min-h-[56px] items-center gap-3 rounded-2xl px-2 text-left transition-colors hover:bg-[var(--bg-sunken)] active:bg-[var(--brand-soft)]"
                  >
                    <span className="sr-only">Choose month and year. Showing </span>
                    <span className="font-display text-[44px] font-bold leading-none tracking-[-0.03em] text-[var(--text-strong)] sm:text-[40px] 2xl:text-[56px]">
                      {MONTH_NAMES[month]}{' '}
                      <em className="font-semibold italic text-[var(--signal)]">{year}</em>
                    </span>
                    <span aria-hidden className="mt-2 flex h-8 w-8 items-center justify-center rounded-full bg-[var(--bg-sunken)] text-[var(--text-muted)] transition-colors group-hover:bg-[var(--brand-soft)] group-hover:text-[var(--brand)]">
                      <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${pickerOpen ? 'rotate-180' : ''}`} />
                    </span>
                  </button>
                </h2>
                <AnimatePresence>
                  {pickerOpen && (
                    <MonthYearPicker year={year} month={month} today={todayParts} summarize={summarize} onSelect={pickMonth} onClose={closePicker} />
                  )}
                </AnimatePresence>
              </div>

              <div className="mb-1.5 flex items-center gap-2">
                <div className="inline-flex overflow-hidden rounded-xl border border-[var(--line-default)] bg-[var(--bg-raised)] shadow-[var(--shadow-1)]">
                  <button type="button" onClick={() => goMonth(-1)} aria-label="Previous month"
                    className="flex h-12 w-12 items-center justify-center border-r border-[var(--line-subtle)] text-[var(--text-strong)] transition-colors hover:bg-[var(--bg-sunken)] active:bg-[var(--brand-soft)]">
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button type="button" onClick={() => goMonth(1)} aria-label="Next month"
                    className="flex h-12 w-12 items-center justify-center text-[var(--text-strong)] transition-colors hover:bg-[var(--bg-sunken)] active:bg-[var(--brand-soft)]">
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </div>
                <button type="button" onClick={goToday}
                  className="min-h-[48px] rounded-xl border border-[var(--line-default)] bg-[var(--bg-raised)] px-4 text-sm font-semibold text-[var(--text-strong)] shadow-[var(--shadow-1)] transition-colors hover:bg-[var(--bg-sunken)] active:bg-[var(--brand-soft)]">
                  Today
                </button>
              </div>

              <div className="mb-1.5 ml-auto flex w-full flex-wrap items-center justify-end gap-2.5 sm:w-auto sm:flex-nowrap">
                <Segmented
                  label="Calendar view"
                  layoutId="view-thumb"
                  value={view}
                  onChange={(v) => { soundEngine.playClick(); setView(v); }}
                  options={[
                    { value: 'month', label: 'Month', icon: <LayoutGrid className="h-4 w-4" /> },
                    { value: 'schedule', label: 'Schedule', icon: <List className="h-4 w-4" /> },
                  ]}
                />
                <Button3D onClick={() => setActiveTab('intake')} sound="chime" className="min-w-0 flex-1 whitespace-nowrap !px-3 text-sm sm:flex-none">
                  <Plus className="h-4 w-4" /> New booking
                </Button3D>
              </div>
            </div>

            <p className="mt-3 max-w-3xl text-base leading-relaxed text-[var(--text-default)]">
              <strong className="font-semibold text-[var(--text-strong)]">{plural(vacantDays.length, 'day')} open</strong>,{' '}
              <strong className="font-semibold text-[var(--text-strong)]">{plural(monthBookings, 'booking')}</strong> in {MONTH_NAMES[month]}.
              {nextBooking && (
                <>
                  {' '}Next up:{' '}
                  <button
                    type="button"
                    onClick={() => showOnCalendar(nextBooking)}
                    className="rounded-md px-1 font-semibold text-[var(--brand)] underline decoration-[var(--brand-mid)] decoration-2 underline-offset-4 transition-colors hover:bg-[var(--brand-soft)]"
                  >
                    {nextBooking.eventName}, {relativeTiming(nextBooking.startDate, nextBooking.endDate, today).toLowerCase()}
                  </button>
                  .
                </>
              )}
            </p>
          </header>

          {/* ── Filters and search ── */}
          <div className="flex flex-wrap items-center gap-3 px-1 pb-4 sm:px-0">
            <Segmented
              label="Filter by status"
              layoutId="filter-thumb"
              value={calendarFilter}
              onChange={(f) => { soundEngine.playClick(); setCalendarFilter(f === 'ALL' ? 'ALL' : (f as BookingPhase)); }}
              options={filterOptions}
              className="max-w-full overflow-x-auto scrollbar-none"
            />
            <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
              <Search aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && matches.length) {
                    e.preventDefault();
                    const first = matches.find((m) => !today || m.endDate >= today) ?? matches[0];
                    showOnCalendar(first);
                  }
                }}
                aria-label="Search bookings by event or host name"
                placeholder="Search by event or host"
                className="min-h-[48px] w-full rounded-xl border border-[var(--line-default)] bg-[var(--bg-raised)] pl-10 pr-3 text-sm text-[var(--text-strong)] shadow-[inset_0_1px_2px_rgb(60_40_10/0.07)] placeholder:text-[var(--text-muted)] transition-colors hover:border-[var(--line-strong)] focus:border-[var(--brand)]"
              />
            </div>
            <button
              type="button"
              aria-expanded={keyOpen}
              onClick={() => { soundEngine.playClick(); setKeyOpen((o) => !o); }}
              className={`min-h-[48px] inline-flex items-center gap-2 rounded-xl border-2 border-[var(--line-default)] bg-[var(--bg-raised)] px-3.5 text-sm font-semibold text-[var(--text-strong)] shadow-[var(--shadow-1)] transition-colors hover:border-[var(--brand)] hover:bg-[var(--brand-soft)] ${view === 'schedule' ? 'xl:hidden' : ''}`}
            >
              <HelpCircle aria-hidden className="h-4 w-4 text-[var(--brand)]" /> Icon key
            </button>
            {view === 'month' && !panelOpen && (
              <ScriptNote className="ml-auto hidden text-lg sm:inline-block" tilt={-3}>tap a day to open it ↓</ScriptNote>
            )}
          </div>

          {/* ── Search results ── */}
          {q && (
            <div role="status" className="mb-4 flex flex-wrap items-center gap-2 px-1 sm:px-0">
              <span className="text-sm font-semibold text-[var(--text-strong)]">
                {matches.length === 0 ? `No booking matches "${query.trim()}".` : `${plural(matches.length, 'booking')} match${matches.length === 1 ? 'es' : ''}:`}
              </span>
              {matches.slice(0, 5).map((m) => (
                <button key={m.id} type="button" onClick={() => showOnCalendar(m)}
                  className="min-h-[44px] inline-flex items-center gap-2 rounded-full border-2 border-[var(--accent)] bg-[color-mix(in_srgb,var(--accent)_28%,var(--bg-raised))] px-3.5 text-sm font-semibold text-[var(--text-strong)] transition-colors hover:bg-[color-mix(in_srgb,var(--accent)_45%,var(--bg-raised))]">
                  <EventGlyph name={m.eventName} className="h-4 w-4" /> {m.eventName}, {formatRange(m.startDate, m.endDate)}
                </button>
              ))}
              {matches.length > 1 && <span className="text-sm text-[var(--text-muted)]">Press Enter to jump to the next one.</span>}
            </div>
          )}

          <AnimatePresence initial={false}>
            {keyOpen && (
              <motion.div key="key" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }} className={`overflow-hidden px-1 sm:px-0 ${view === 'schedule' ? 'xl:hidden' : ''}`}>
                <IconKey columns className="mb-4" />
              </motion.div>
            )}
          </AnimatePresence>

          {/* ── Messages ── */}
          <AnimatePresence initial={false}>
            {notice && (
              <motion.div key="notice" role="alert" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.18 }} className="overflow-hidden px-1 sm:px-0">
                <div className={`mb-4 flex items-center gap-3 rounded-xl border p-3.5 text-sm font-semibold ${
                  notice.kind === 'conflict'
                    ? 'border-[color-mix(in_srgb,var(--status-booked)_40%,transparent)] bg-[var(--status-booked-soft)] text-[var(--status-booked-ink)]'
                    : 'border-[color-mix(in_srgb,var(--status-talks)_45%,transparent)] bg-[var(--status-talks-soft)] text-[var(--status-talks-ink)]'}`}>
                  <AlertTriangle aria-hidden className="h-5 w-5 flex-shrink-0" />
                  <span className="flex-1">{notice.text}</span>
                  <button type="button" onClick={() => setNotice(null)} className="min-h-[40px] px-2 font-bold underline">Dismiss</button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ── Month board / schedule ── */}
          <div className="px-0 pb-6">
            <AnimatePresence mode="wait" initial={false} custom={direction}>
              {view === 'month' ? (
                <motion.div
                  key={`month-${year}-${month}`}
                  data-board={`${year}-${month}`}
                  custom={direction}
                  variants={boardVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.18, ease: 'easeOut' }}
                  onPanEnd={(e, info) => {
                    // Swipe between months on touch screens only
                    if ((e as PointerEvent).pointerType !== 'touch') return;
                    if (Math.abs(info.offset.x) > 70 && Math.abs(info.offset.x) > Math.abs(info.offset.y) * 1.5) goMonth(info.offset.x < 0 ? 1 : -1);
                  }}
                  style={{ touchAction: 'pan-y' }}
                  className="overflow-hidden rounded-[28px] bg-[var(--bg-raised)] shadow-[var(--shadow-3)] outline outline-1 outline-[color-mix(in_srgb,var(--frame)_28%,transparent)]"
                >
                  {/* The valance: a striped canopy with scalloped edge, the board's one bold gesture */}
                  <div
                    className="grid grid-cols-7 bg-[var(--frame)]"
                    style={{ backgroundImage: 'repeating-linear-gradient(90deg, transparent 0, transparent calc(100% / 7), rgb(255 255 255 / 0.07) calc(100% / 7), rgb(255 255 255 / 0.07) calc(200% / 7))' }}
                    aria-hidden
                  >
                    {WEEKDAYS.map((d, i) => (
                      <div key={d} className={`px-2 py-3 font-display text-sm font-semibold italic sm:px-4 ${i === 0 || i === 6 ? 'text-[var(--accent)]' : 'text-[var(--on-frame)]'} max-sm:text-center`}>
                        <span className="sm:hidden">{d[0]}</span><span className="hidden sm:inline">{d}</span>
                      </div>
                    ))}
                  </div>
                  <div
                    aria-hidden
                    className="h-4 bg-[var(--bg-raised)]"
                    style={{ backgroundImage: 'radial-gradient(circle at 50% 0, var(--frame) 13px, transparent 14px)', backgroundSize: '28px 16px', backgroundRepeat: 'repeat-x' }}
                  />

                  {weeks.map((week, wi) => {
                    const { visible, hiddenPerCol, laneCount } = layoutWeek(week, boardEvents);
                    return (
                      <div
                        key={week[0].ds}
                        className={`grid min-h-[88px] grid-cols-7 [--day-row:44px] sm:min-h-[124px] sm:[--day-row:68px] ${wi < weeks.length - 1 ? 'border-b border-[var(--grid-line)]' : ''}`}
                        style={{ gridTemplateRows: `var(--day-row) repeat(${laneCount}, ${LANE_PX}px) minmax(0, 1fr)` }}
                      >
                        {week.map((cell, ci) => {
                          const covering = boardEvents.filter((e) => cell.ds >= e.startDate && cell.ds <= e.endDate);
                          const strongest = covering.find((e) => e.bookingPhase === 'finalized') ?? covering.find((e) => e.bookingPhase === 'in_talks') ?? covering[0];
                          const isToday = cell.inMonth && cell.ds === today;
                          const isPast = cell.inMonth && !!today && cell.ds < today;
                          const bookedAny = activeEventsOn(cell.ds);
                          const selected = cell.inMonth && inRange(cell.ds);
                          const isStart = selected && cell.ds === selStart;
                          const isEnd = selected && !!selEnd && cell.ds === selEnd;
                          const showPen = cell.inMonth && focusDay === cell.ds && !rangeComplete;
                          const showVacant = calendarFilter === 'vacant' && cell.inMonth && !isPast && bookedAny.length === 0;
                          const inactive = isPast && bookedAny.length === 0;   // focusable, but does nothing
                          const canAdd = cell.inMonth && !isPast && bookedAny.length === 0 && !selected && !picking;
                          const showBooking = cell.inMonth && !!strongest;
                          const startingHere = covering.find((e) => e.startDate === cell.ds);   // one sticker per booking, on its first day
                          const joinsNext = ci < 6 && covering.some((e) => e.endDate >= week[ci + 1].ds);   // same booking continues: no divider
                          const hit = !!q && cell.inMonth && covering.some((e) => matchIds.has(e.id));
                          const lit = !!highlightId && cell.inMonth && covering.some((e) => e.id === highlightId);
                          const dim = !!q && cell.inMonth && !hit && !lit;
                          const label = !cell.inMonth
                            ? `${longDate(cell.ds)}, outside ${MONTH_NAMES[month]}`
                            : `${longDate(cell.ds)}${isToday ? ', today' : ''}, ${
                                bookedAny.length ? bookedAny.map((e) => `${PHASE_LABEL[e.bookingPhase]}: ${e.eventName}`).join('; ') : isPast ? 'past' : 'vacant'}${selected ? ', selected' : ''}`;

                          // Plain paper: only a booking, a selection or the vacant filter ever colours a cell.
                          // Other-month and past days carry no fill, no tint, no hover.
                          const bg = !cell.inMonth
                            ? ''
                            : selected
                              ? 'bg-[var(--brand-soft)] shadow-[inset_0_3px_0_var(--brand)]'
                              : hit || lit
                                ? 'bg-[color-mix(in_srgb,var(--accent)_26%,var(--bg-raised))]'
                                : showVacant
                                ? 'bg-[var(--status-vacant-soft)]'
                                : showBooking
                                  ? dayTint(strongest!.bookingPhase)
                                  : '';
                          const interactive = !cell.inMonth || inactive
                            ? ''
                            : !selected && !showBooking && !showVacant
                              ? 'hover:bg-[color-mix(in_srgb,var(--brand-soft)_70%,transparent)] active:bg-[var(--brand-soft)]'
                              : showBooking ? 'hover:brightness-[0.96] active:brightness-90' : '';

                          return (
                            <button
                              key={cell.ds}
                              type="button"
                              data-ds={cell.ds}
                              disabled={!cell.inMonth}
                              tabIndex={cell.ds === tabStop ? 0 : -1}
                              aria-label={label}
                              aria-pressed={selected || showPen}
                              aria-disabled={inactive || undefined}
                              aria-current={isToday ? 'date' : undefined}
                              onClick={() => onDayClick(cell)}
                              onKeyDown={(e) => onDayKey(e, cell.ds)}
                              style={{ gridColumn: ci + 1, gridRow: '1 / -1' }}
                              className={`group relative flex flex-col items-start justify-start p-1.5 text-left transition-colors duration-150 focus-visible:outline-offset-[-3px] sm:p-2.5 ${
                                ci < 6 ? (joinsNext ? 'border-r border-transparent' : 'border-r border-[var(--grid-line)]') : ''} ${bg} ${interactive} ${!cell.inMonth || inactive ? 'cursor-default' : ''} ${dim ? 'opacity-35' : ''}`}
                            >
                              <span className="flex items-center gap-2 max-sm:w-full max-sm:justify-center">
                                <span className="relative flex h-8 w-8 items-center justify-center">
                                  {showPen && <PenCircle className="left-1/2 top-1/2 h-[46px] w-[54px] -translate-x-1/2 -translate-y-1/2" />}
                                  <span className={`relative flex h-8 w-8 items-center justify-center rounded-full font-display text-[19px] font-semibold tabular-nums ${
                                    isStart || isEnd
                                      ? 'bg-[var(--brand)] text-white shadow-[var(--shadow-1)]'
                                      : isToday
                                        ? 'bg-[var(--accent)] text-[var(--text-strong)] shadow-[0_2px_6px_color-mix(in_srgb,var(--accent)_55%,transparent)]'
                                        : selected
                                          ? 'text-[var(--brand)]'
                                          : !cell.inMonth
                                            ? 'font-normal text-[var(--text-faint)] opacity-45'
                                            : isPast && !bookedAny.length
                                              ? 'font-medium text-[var(--text-faint)]'
                                              : 'text-[var(--text-strong)]'}`}>
                                    {cell.day}
                                  </span>
                                </span>
                                {isToday && <ScriptNote className="hidden text-[15px] sm:inline-block" tilt={-6}>today</ScriptNote>}
                              </span>

                              {/* Sticker: the event type, visible without clicking (wide cells) */}
                              {showBooking && startingHere && (
                                <span aria-hidden className="absolute right-1.5 top-1.5 hidden rotate-[8deg] sm:block">
                                  <span className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-white shadow-[0_1px_3px_rgb(60_40_10/0.35)]">
                                    <EventGlyph name={startingHere.eventName} className="h-full w-full" />
                                  </span>
                                </span>
                              )}
                              {showBooking && covering.length > 1 && (
                                <span aria-hidden className="absolute right-1 top-1 hidden h-4 min-w-4 items-center justify-center rounded-full bg-[var(--text-strong)] px-1 text-[10px] font-bold text-white sm:flex">
                                  {covering.length}
                                </span>
                              )}

                              {showVacant && (
                                <span className="absolute bottom-2 left-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--status-vacant-ink)]">
                                  <StatusMark phase="vacant" className="!h-2 !w-2" /> <span className="hidden sm:inline">Vacant</span>
                                </span>
                              )}
                              {canAdd && (
                                <span aria-hidden className="absolute bottom-2 right-2 hidden h-7 w-7 items-center justify-center rounded-full border-2 border-dashed border-[var(--brand)] text-[var(--brand)] opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 sm:flex">
                                  <Plus className="h-4 w-4" />
                                </span>
                              )}
                              {hiddenPerCol[ci] > 0 && (
                                <span className="absolute bottom-1.5 right-2 text-xs font-bold text-[var(--text-muted)]">+{hiddenPerCol[ci]}</span>
                              )}
                            </button>
                          );
                        })}

                        {visible.map((s) => (
                          <span
                            key={`bg-${s.evt.id}-${week[0].ds}`}
                            aria-hidden
                            className={`pointer-events-none relative z-[1] overflow-hidden transition-shadow duration-300 ${
                              s.evt.id === highlightId || (!!q && matchIds.has(s.evt.id))
                                ? 'rounded-lg shadow-[inset_0_0_0_3px_var(--accent)]'
                                : ''}`}
                            style={{ gridColumn: `${s.col0 + 1} / ${s.col1 + 2}`, gridRow: '1 / -1' }}
                          >
                            <AssetIcon
                              name={eventKind(s.evt.eventName).asset}
                              fallback={null}
                              className="absolute inset-y-2 right-2 h-[calc(100%-1rem)] w-auto max-w-[55%] object-contain object-right opacity-[0.26] mix-blend-multiply"
                            />
                          </span>
                        ))}

                        {visible.map((s, si) => {
                          const phase = s.evt.bookingPhase;
                          const spans = s.col1 - s.col0 + 1;
                          const lit = s.evt.id === highlightId;
                          const dimTape = !!q && !matchIds.has(s.evt.id) && !lit;
                          return (
                            <motion.button
                              key={`${s.evt.id}-${week[0].ds}`}
                              type="button"
                              tabIndex={-1}
                              aria-hidden
                              onClick={() => { soundEngine.playClick(); setSelectedDateRange({ start: null, end: null }); setNotice(null); setFocusDay(week[s.col0].ds); }}
                              initial={{ opacity: 0 }}
                              animate={{ opacity: dimTape ? 0.3 : 1, scale: lit ? [1, 1.05, 1] : 1 }}
                              transition={{ duration: 0.2, delay: dimTape ? 0 : 0.1 + si * 0.04 }}
                              style={{
                                gridColumn: `${s.col0 + 1} / ${s.col1 + 2}`,
                                gridRow: s.lane + 2,
                                marginLeft: s.startsHere ? 6 : 0,
                                marginRight: s.endsHere ? 6 : 0,
                              }}
                              className={`relative z-10 flex min-w-0 flex-col justify-start gap-0.5 overflow-hidden rounded-md text-left transition-[filter] duration-300 hover:brightness-95 active:brightness-90`}
                            >
                              <span className="flex min-w-0 pt-0.5">
                                <span className={`inline-flex min-w-0 items-start gap-1.5 rounded-md px-1.5 py-0.5 text-[12px] font-bold leading-[1.15] shadow-[var(--shadow-1)] ${spans >= 3 ? 'sm:text-[22px]' : spans === 2 ? 'sm:text-[19px]' : 'sm:text-[16px]'} ${nameMarker(phase)}`}>
                                  <EventGlyph name={s.evt.eventName} className="mt-px hidden h-8 w-8 flex-shrink-0 rounded-sm bg-white sm:block" />
                                  <span className="line-clamp-3 min-w-0 break-words sm:line-clamp-2"><Mark text={s.evt.eventName} query={query} /></span>
                                </span>
                              </span>
                              {(spans >= 2 || s.startsHere) && (
                                <span className="hidden min-w-0 items-center justify-between gap-3 text-[13px] font-semibold text-[var(--text-default)] sm:flex">
                                  <span className="truncate font-bold text-[var(--text-strong)]">{s.evt.customer.fullName}</span>
                                  <span className="flex-shrink-0 rounded-full bg-[var(--text-strong)] px-2 py-0.5 font-bold tabular-nums text-[var(--bg-raised)]">
                                    {s.evt.totalGuestCount.toLocaleString('en-IN')} guests
                                  </span>
                                </span>
                              )}
                              {/* The strip sits below the booking and only says "same booking, continuing" */}
                              <span
                                className={`mt-auto block h-[8px] w-full flex-shrink-0 rounded-[1px] ${stripClass(phase)}`}
                                style={{
                                  clipPath: tapeClip(s.startsHere, s.endsHere),
                                  backgroundImage: phase === 'finalized' ? TAPE_WEAVE_FINAL : phase === 'in_talks' ? TAPE_WEAVE_TALKS : undefined,
                                }}
                              />
                            </motion.button>
                          );
                        })}
                      </div>
                    );
                  })}
                </motion.div>
              ) : (
                <motion.div
                  key="schedule"
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}
                  className="space-y-8 px-1 sm:px-0"
                >
                  {calendarFilter === 'vacant' ? (
                    vacantRanges.length === 0 ? (
                      <p className="py-16 text-center text-sm font-semibold text-[var(--text-muted)]">No vacant days left in {MONTH_NAMES[month]}.</p>
                    ) : (
                      <section aria-label={`Vacant in ${MONTH_NAMES[month]}`} className="space-y-2">
                        <h3 className="font-display text-2xl font-semibold tracking-tight text-[var(--text-strong)]">Vacant in {MONTH_NAMES[month]}</h3>
                        {vacantRanges.map((r) => (
                          <div key={r.start} className="flex min-h-[56px] items-center gap-3 rounded-xl border border-[color-mix(in_srgb,var(--status-vacant)_30%,transparent)] bg-[var(--status-vacant-soft)] px-4 text-sm font-semibold text-[var(--status-vacant-ink)]">
                            <StatusMark phase="vacant" /> {formatRange(r.start, r.end)}
                            <span className="ml-auto font-normal">{plural(dayCount(r.start, r.end), 'day')}</span>
                          </div>
                        ))}
                      </section>
                    )
                  ) : scheduleGroups.length === 0 ? (
                    <div className="py-16 text-center">
                      <p className="font-display text-xl font-semibold text-[var(--text-strong)]">No bookings match</p>
                      <p className="mt-1 text-sm text-[var(--text-muted)]">Clear the search or choose a different status.</p>
                    </div>
                  ) : (
                    scheduleGroups.map((g) => {
                      const open = monthIsOpen(g.key);
                      return (
                        <section key={g.key} aria-label={g.label} className="space-y-3">
                          <h3 className="sticky top-[84px] z-10 -mx-1 bg-[color-mix(in_srgb,var(--bg-canvas)_92%,transparent)] px-1 py-1 backdrop-blur sm:mx-0 sm:px-0">
                            <button
                              type="button"
                              aria-expanded={open}
                              disabled={!!q}
                              onClick={() => { soundEngine.playClick(); setOpenMonths((m) => ({ ...m, [g.key]: !open })); }}
                              className="flex min-h-[56px] w-full flex-wrap items-center gap-x-3 rounded-xl px-1 text-left transition-colors hover:bg-[var(--bg-sunken)] disabled:cursor-default disabled:hover:bg-transparent"
                            >
                              <span className="font-display text-2xl font-semibold tracking-tight text-[var(--text-strong)]">{g.label}</span>
                              <span className="inline-flex h-7 min-w-[28px] items-center justify-center rounded-full bg-[var(--text-strong)] px-2 font-mono text-sm font-bold text-[var(--bg-raised)]">{g.items.length}</span>
                              {!q && <ChevronDown aria-hidden className={`ml-auto h-5 w-5 flex-shrink-0 text-[var(--text-muted)] transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />}
                              {!open && (
                                <span className="order-last flex w-full flex-wrap gap-2 pb-2">
                                  {g.items.map((e) => (
                                    <span key={e.id} className={`inline-flex min-h-[44px] max-w-full items-center gap-2 rounded-full px-3 text-base font-bold ${statusPillClass(e.bookingPhase)}`}>
                                      <EventGlyph name={e.eventName} className="h-8 w-8 flex-shrink-0 rounded bg-white" />
                                      <span className="truncate">{e.eventName}</span>
                                      <span className="flex-shrink-0 font-semibold opacity-80">{formatRange(e.startDate, e.endDate)}</span>
                                    </span>
                                  ))}
                                </span>
                              )}
                            </button>
                          </h3>
                          <AnimatePresence initial={false}>
                            {open && (
                              <motion.div
                                key="rows"
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.22, ease: 'easeOut' }}
                                className="space-y-3 overflow-hidden px-1 py-1"
                              >
                                {g.items.map((evt) => (
                                  <ScheduleRow key={evt.id} evt={evt} today={today} query={query} onShowOnCalendar={showOnCalendar} onPlanner={goPlanner} onRoute={goRoute} />
                                ))}
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </section>
                      );
                    })
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* ── The ticket: only on screen once a day is selected; closes with ✕, Esc or tapping the day again ── */}
        <AnimatePresence initial={false}>
          {wide && (view === 'schedule' || panelOpen) && (
            <motion.aside
              key="ticket"
              aria-label="Day details"
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 392, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="sticky top-28 flex-shrink-0 self-start overflow-hidden pb-4"
            >
              <div className="scrollbar-none ml-4 max-h-[calc(100vh-8rem)] w-[376px] overflow-y-auto pb-10 [mask-image:linear-gradient(to_bottom,black_calc(100%-36px),transparent)]">{view === 'schedule' ? <ScheduleSide events={events} today={today} onJump={showOnCalendar} /> : panel}</div>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>

      {/* ── Phones and tablets: the ticket is a bottom sheet ── */}
      {!wide && <div aria-hidden className={panelOpen ? 'h-72' : 'hidden'} />}
      <AnimatePresence>
        {!wide && panelOpen && (
          <motion.div
            key="sheet"
            role="dialog"
            aria-label="Day details"
            initial={{ opacity: 0, y: 64 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 64 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="scrollbar-none fixed inset-x-0 bottom-0 z-40 max-h-[62vh] overflow-y-auto rounded-t-3xl border-t-2 border-[var(--frame)] bg-[var(--bg-canvas)] shadow-[var(--shadow-3)]"
          >
            <div aria-hidden className="mx-auto mt-2 h-1.5 w-10 rounded-full bg-[var(--line-strong)]" />
            <div className="p-3 pt-2 pb-5">{panel}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
