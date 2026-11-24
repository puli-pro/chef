'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useChefStore } from '@/stores/chef-store';
import { soundEngine } from '@/lib/sound';
import { CateringEvent, BookingPhase } from '@/types/catering';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Search,
  Plus,
  X,
  ArrowRight,
  AlertTriangle,
  Users,
  MapPin,
  List,
  LayoutGrid,
  Sparkles,
} from 'lucide-react';

// ─── Types ───────────────────────────────────────────────────────────────────

type ViewMode = 'month' | 'agenda';

interface PopoverState {
  event: CateringEvent;
  anchorRect: DOMRect;
}

// ─── Color helpers ────────────────────────────────────────────────────────────

const PHASE_COLORS: Record<string, {
  bg: string; border: string; text: string; dot: string; badge: string; badgeText: string;
}> = {
  vacant:    { bg: 'bg-emerald-50',  border: 'border-l-emerald-500',  text: 'text-emerald-800', dot: 'bg-emerald-500',  badge: 'bg-emerald-100 border-emerald-300',  badgeText: 'text-emerald-800' },
  in_talks:  { bg: 'bg-amber-50',    border: 'border-l-amber-500',    text: 'text-amber-800',   dot: 'bg-amber-500',    badge: 'bg-amber-100 border-amber-300',      badgeText: 'text-amber-800'   },
  finalized: { bg: 'bg-rose-50',     border: 'border-l-rose-500',     text: 'text-rose-800',    dot: 'bg-rose-500',     badge: 'bg-rose-100 border-rose-300',        badgeText: 'text-rose-800'    },
  completed: { bg: 'bg-stone-50',    border: 'border-l-stone-400',    text: 'text-stone-700',   dot: 'bg-stone-400',    badge: 'bg-stone-100 border-stone-300',      badgeText: 'text-stone-700'   },
  cancelled: { bg: 'bg-gray-50',     border: 'border-l-gray-400',     text: 'text-gray-500',    dot: 'bg-gray-400',     badge: 'bg-gray-100 border-gray-300',        badgeText: 'text-gray-600'    },
};

const PHASE_LABELS: Record<string, string> = {
  vacant: 'Vacant', in_talks: 'In Talks', finalized: 'Finalized', completed: 'Completed', cancelled: 'Cancelled',
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

const MONTH_NAMES = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December',
];
const DAY_NAMES = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}
function getFirstDayOfWeek(year: number, month: number) {
  return new Date(year, month, 1).getDay();
}
function mkDate(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}
function todayStr() {
  const t = new Date();
  return mkDate(t.getFullYear(), t.getMonth(), t.getDate());
}
function formatDisplayDate(isoStr: string) {
  if (!isoStr) return '';
  const [y, m, d] = isoStr.split('-');
  return `${d} ${MONTH_NAMES[parseInt(m) - 1]} ${y}`;
}
function formatShortDate(isoStr: string) {
  if (!isoStr) return '';
  const [, m, d] = isoStr.split('-');
  return `${MONTH_NAMES[parseInt(m) - 1].slice(0, 3)} ${d}`;
}

// ─── Event Chip (not a <button> to avoid nested button violations) ────────────

function EventChip({
  evt,
  onClick,
}: {
  evt: CateringEvent;
  onClick: (e: React.MouseEvent<HTMLDivElement>) => void;
}) {
  const pc = PHASE_COLORS[evt.bookingPhase] ?? PHASE_COLORS.cancelled;
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') onClick(e as unknown as React.MouseEvent<HTMLDivElement>); }}
      className={`w-full text-left rounded px-1.5 py-0.5 border-l-2 text-[10px] font-semibold truncate cursor-pointer transition-all hover:brightness-95
        ${pc.bg} ${pc.border} ${pc.text}`}
    >
      {evt.eventName.split(' ').slice(0, 2).join(' ')}
    </div>
  );
}

function MoreChip({
  count,
  onClick,
}: {
  count: number;
  onClick: (e: React.MouseEvent<HTMLDivElement>) => void;
}) {
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') onClick(e as unknown as React.MouseEvent<HTMLDivElement>); }}
      className="w-full text-left text-[9px] text-[var(--ink-muted)] font-bold px-1.5 cursor-pointer hover:text-[var(--ink)]"
    >
      +{count} more
    </div>
  );
}

// ─── Popover (rendered via portal-like fixed position) ───────────────────────

function EventPopover({
  popover,
  onClose,
  onPlanner,
  onIntake,
}: {
  popover: PopoverState;
  onClose: () => void;
  onPlanner: (id: string) => void;
  onIntake: (id: string) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const pc = PHASE_COLORS[popover.event.bookingPhase] ?? PHASE_COLORS.cancelled;

  // Compute position: appear below the chip, clamped to viewport
  const r = popover.anchorRect;
  const popW = 288;
  const popH = 260; // approximate
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1200;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800;

  let left = r.left;
  let top  = r.bottom + 6;
  if (left + popW > vw - 8) left = vw - popW - 8;
  if (left < 8) left = 8;
  if (top + popH > vh - 8) top = r.top - popH - 6; // flip above

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    // slight delay so the same click that opened it doesn't close it
    const tid = setTimeout(() => document.addEventListener('mousedown', handler), 50);
    return () => { clearTimeout(tid); document.removeEventListener('mousedown', handler); };
  }, [onClose]);

  return (
    <div
      ref={ref}
      style={{ position: 'fixed', top, left, zIndex: 9999, width: popW }}
      className="bg-[var(--paper)] border border-[#d6c7a8] rounded-2xl shadow-2xl overflow-hidden"
    >
      {/* Header */}
      <div className={`px-4 py-3 ${pc.bg} border-b border-[#e2d6be] flex items-start justify-between gap-2`}>
        <div className="flex-1 min-w-0">
          <span className={`text-[9px] font-bold uppercase tracking-widest ${pc.text}`}>
            {PHASE_LABELS[popover.event.bookingPhase]}
          </span>
          <h4 className="text-sm font-black text-[var(--ink)] leading-tight mt-0.5 line-clamp-2">
            {popover.event.eventName}
          </h4>
        </div>
        <div
          role="button"
          tabIndex={0}
          onClick={onClose}
          onKeyDown={e => { if (e.key === 'Enter') onClose(); }}
          className="w-6 h-6 rounded-lg flex items-center justify-center hover:bg-black/10 flex-shrink-0 mt-0.5 cursor-pointer"
        >
          <X className="w-3.5 h-3.5 text-[var(--ink)]" />
        </div>
      </div>

      {/* Body */}
      <div className="p-4 space-y-2.5">
        <div className="flex items-center gap-2 text-xs text-[var(--ink)]">
          <CalendarIcon className="w-3.5 h-3.5 text-[var(--ink-muted)] flex-shrink-0" />
          <span>
            {formatDisplayDate(popover.event.startDate)}
            {popover.event.endDate !== popover.event.startDate && (
              <> → {formatDisplayDate(popover.event.endDate)}</>
            )}
          </span>
        </div>
        <div className="flex items-center gap-2 text-xs text-[var(--ink)]">
          <Users className="w-3.5 h-3.5 text-[var(--ink-muted)] flex-shrink-0" />
          <span>{popover.event.totalGuestCount} guests</span>
        </div>
        {popover.event.venueAddress && (
          <div className="flex items-start gap-2 text-xs text-[var(--ink)]">
            <MapPin className="w-3.5 h-3.5 text-[var(--ink-muted)] flex-shrink-0 mt-0.5" />
            <span className="line-clamp-2">{popover.event.venueAddress}</span>
          </div>
        )}
        {popover.event.customer?.fullName && (
          <div className="flex items-center gap-2 text-xs text-[var(--ink)]">
            <Sparkles className="w-3.5 h-3.5 text-[var(--ink-muted)] flex-shrink-0" />
            <span>Host: {popover.event.customer.fullName}</span>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="px-4 pb-4 flex gap-2">
        <div
          role="button"
          tabIndex={0}
          onClick={() => onPlanner(popover.event.id)}
          onKeyDown={e => { if (e.key === 'Enter') onPlanner(popover.event.id); }}
          className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-[var(--ink)] text-[var(--paper)] text-xs font-bold hover:bg-[var(--color-vacant)] transition-colors cursor-pointer"
        >
          View in Planner <ArrowRight className="w-3 h-3" />
        </div>
        <div
          role="button"
          tabIndex={0}
          onClick={() => onIntake(popover.event.id)}
          onKeyDown={e => { if (e.key === 'Enter') onIntake(popover.event.id); }}
          className="px-3 py-2 rounded-lg border border-[#d6c7a8] text-xs font-bold text-[var(--ink)] hover:bg-[#f4ebd9] transition-colors cursor-pointer"
        >
          Intake
        </div>
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function TactileCalendar() {
  const {
    events,
    selectedDateRange,
    setSelectedDateRange,
    calendarFilter,
    setCalendarFilter,
    setActiveTab,
    setActiveEventId,
  } = useChefStore();

  const today = todayStr();
  const [currentYear, setCurrentYear]       = useState(2026);
  const [currentMonth, setCurrentMonth]     = useState(11);        // December
  const [viewMode, setViewMode]             = useState<ViewMode>('month');
  const [searchQuery, setSearchQuery]       = useState('');
  const [popover, setPopover]               = useState<PopoverState | null>(null);
  const [collisionWarning, setCollisionWarning] = useState<string | null>(null);
  const [dateError, setDateError]           = useState<string | null>(null);
  const [hoveredDate, setHoveredDate]       = useState<string | null>(null);

  // ── Month navigation ──
  const prevMonth = () => {
    soundEngine.playClick();
    if (currentMonth === 0) { setCurrentMonth(11); setCurrentYear(y => y - 1); }
    else setCurrentMonth(m => m - 1);
    setPopover(null);
  };
  const nextMonth = () => {
    soundEngine.playClick();
    if (currentMonth === 11) { setCurrentMonth(0); setCurrentYear(y => y + 1); }
    else setCurrentMonth(m => m + 1);
    setPopover(null);
  };
  const goToday = () => {
    soundEngine.playClick();
    const t = new Date();
    setCurrentMonth(t.getMonth());
    setCurrentYear(t.getFullYear());
    setPopover(null);
  };

  // ── Events for a given date ──
  const getEventsForDate = useCallback((ds: string) => {
    return events.filter(evt => {
      if (calendarFilter !== 'ALL' && evt.bookingPhase !== calendarFilter) return false;
      if (searchQuery && !evt.eventName.toLowerCase().includes(searchQuery.toLowerCase())) return false;
      return ds >= evt.startDate && ds <= evt.endDate;
    });
  }, [events, calendarFilter, searchQuery]);

  // ── Date click handler with end-date validation ──
  const handleDateClick = (ds: string) => {
    soundEngine.playClick();
    setCollisionWarning(null);
    setDateError(null);
    setPopover(null);

    // No start selected or already have a full range → start fresh
    if (!selectedDateRange.start || (selectedDateRange.start && selectedDateRange.end)) {
      setSelectedDateRange({ start: ds, end: null });
      return;
    }

    // We have a start, user is picking the end
    const startD = new Date(selectedDateRange.start);
    const endD   = new Date(ds);

    if (endD < startD) {
      // End date is before start → reject with error
      soundEngine.playThud();
      setDateError(`End date (${formatDisplayDate(ds)}) cannot be before start date (${formatDisplayDate(selectedDateRange.start)}). Click a later date.`);
      return;
    }

    const fs = selectedDateRange.start;
    const fe = ds;

    // Collision check with finalized events
    const conflict = events.find(evt => {
      if (evt.bookingPhase !== 'finalized') return false;
      return new Date(fs) <= new Date(evt.endDate) && new Date(fe) >= new Date(evt.startDate);
    });
    if (conflict) {
      soundEngine.playThud();
      setCollisionWarning(`Schedule Collision! "${conflict.eventName}" is finalized on these dates.`);
    }

    setSelectedDateRange({ start: fs, end: fe });
  };

  const isDateInRange = (ds: string) => {
    if (!selectedDateRange.start) return false;
    if (!selectedDateRange.end)   return ds === selectedDateRange.start;
    return ds >= selectedDateRange.start && ds <= selectedDateRange.end;
  };

  // ── Popover open ──
  const openEventPopover = (e: React.MouseEvent, evt: CateringEvent) => {
    e.stopPropagation();
    soundEngine.playClick();
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    setPopover({ event: evt, anchorRect: rect });
  };

  // ── Agenda events ──
  const agendaEvents = events
    .filter(evt => {
      if (calendarFilter !== 'ALL' && evt.bookingPhase !== calendarFilter) return false;
      if (searchQuery && !evt.eventName.toLowerCase().includes(searchQuery.toLowerCase())) return false;
      return true;
    })
    .sort((a, b) => a.startDate.localeCompare(b.startDate));

  // ── Stats ──
  const finalizedCount = events.filter(e => e.bookingPhase === 'finalized').length;
  const inTalksCount   = events.filter(e => e.bookingPhase === 'in_talks').length;

  // ── Month grid ──
  const daysInMonth      = getDaysInMonth(currentYear, currentMonth);
  const firstDow         = getFirstDayOfWeek(currentYear, currentMonth);
  const totalCells       = Math.ceil((firstDow + daysInMonth) / 7) * 7;
  const miniFirstDow     = firstDow;
  const miniDaysInMonth  = daysInMonth;

  // ── Planner / Intake navigation from popover ──
  const handlePopoverPlanner = (id: string) => {
    setActiveEventId(id);
    setActiveTab('planner');
    setPopover(null);
  };
  const handlePopoverIntake = (id: string) => {
    setActiveEventId(id);
    setActiveTab('intake');
    setPopover(null);
  };

  return (
    <>
      <div className="flex gap-0 h-full min-h-[calc(100vh-120px)] bg-[var(--paper-dark)] rounded-2xl overflow-hidden border border-[#dfd1b5] shadow-xl">

        {/* ════════════════════════════════
            LEFT SIDEBAR
        ════════════════════════════════ */}
        <aside className="w-72 flex-shrink-0 bg-[var(--paper)] border-r border-[#e2d6be] flex flex-col">

          {/* Sidebar Header */}
          <div className="p-5 border-b border-[#e9dfc9]">
            <div className="flex items-center gap-2 mb-4">
              <span className="w-8 h-8 rounded-lg bg-[var(--ink)] flex items-center justify-center">
                <CalendarIcon className="w-4 h-4 text-[var(--color-copper)]" />
              </span>
              <div>
                <p className="text-[10px] uppercase tracking-widest font-bold text-[var(--ink-muted)]">Chef Calendar</p>
                <p className="text-xs font-semibold text-[var(--ink)]">Availability Planner</p>
              </div>
            </div>

            {/* + New Booking */}
            <div
              role="button"
              tabIndex={0}
              onClick={() => { soundEngine.playBrassChime(); setActiveTab('intake'); }}
              onKeyDown={e => { if (e.key === 'Enter') { soundEngine.playBrassChime(); setActiveTab('intake'); } }}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[var(--ink)] text-[var(--paper)] text-sm font-bold hover:bg-[var(--color-vacant)] transition-colors shadow-sm cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              New Booking
            </div>
          </div>

          {/* Mini Calendar Navigator */}
          <div className="p-4 border-b border-[#e9dfc9]">
            <div className="flex items-center justify-between mb-3">
              <div
                role="button"
                tabIndex={0}
                onClick={prevMonth}
                onKeyDown={e => { if (e.key === 'Enter') prevMonth(); }}
                className="w-6 h-6 rounded flex items-center justify-center hover:bg-[#f4ebd9] transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5 text-[var(--ink-muted)]" />
              </div>
              <span className="text-xs font-bold text-[var(--ink)]">
                {MONTH_NAMES[currentMonth].slice(0, 3)} {currentYear}
              </span>
              <div
                role="button"
                tabIndex={0}
                onClick={nextMonth}
                onKeyDown={e => { if (e.key === 'Enter') nextMonth(); }}
                className="w-6 h-6 rounded flex items-center justify-center hover:bg-[#f4ebd9] transition-colors cursor-pointer"
              >
                <ChevronRight className="w-3.5 h-3.5 text-[var(--ink-muted)]" />
              </div>
            </div>

            {/* Mini grid — uses <div role="button"> to avoid nested button */}
            <div className="grid grid-cols-7 gap-0.5 text-center">
              {DAY_NAMES.map(d => (
                <div key={d} className="text-[8px] font-black uppercase text-[var(--ink-muted)] py-1">
                  {d[0]}
                </div>
              ))}
              {Array.from({ length: miniFirstDow }).map((_, i) => (
                <div key={`mg-e-${i}`} className="h-6" />
              ))}
              {Array.from({ length: miniDaysInMonth }).map((_, i) => {
                const day  = i + 1;
                const ds   = mkDate(currentYear, currentMonth, day);
                const evts = getEventsForDate(ds);
                const isT  = ds === today;
                const isSel = isDateInRange(ds);
                return (
                  <div
                    key={ds}
                    role="button"
                    tabIndex={0}
                    onClick={() => handleDateClick(ds)}
                    onKeyDown={e => { if (e.key === 'Enter') handleDateClick(ds); }}
                    className={`h-6 w-6 mx-auto rounded-full text-[9px] font-bold transition-all flex items-center justify-center relative cursor-pointer
                      ${isT ? 'bg-[var(--ink)] text-[var(--paper)]' : isSel ? 'bg-[var(--color-copper)] text-white' : 'hover:bg-[#f4ebd9] text-[var(--ink)]'}`}
                  >
                    {day}
                    {evts.length > 0 && !isT && (
                      <span className={`absolute bottom-0 right-0 w-1.5 h-1.5 rounded-full ${PHASE_COLORS[evts[0].bookingPhase]?.dot ?? 'bg-gray-400'}`} />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Filter Legend */}
          <div className="p-4 border-b border-[#e9dfc9]">
            <p className="text-[10px] uppercase tracking-widest font-black text-[var(--ink-muted)] mb-2.5">Filter by Status</p>
            <div className="space-y-1.5">
              {(['ALL', 'vacant', 'in_talks', 'finalized', 'completed'] as const).map(f => (
                <div
                  key={f}
                  role="button"
                  tabIndex={0}
                  onClick={() => { soundEngine.playClick(); setCalendarFilter(f === 'ALL' ? 'ALL' : f as BookingPhase); }}
                  onKeyDown={e => { if (e.key === 'Enter') { soundEngine.playClick(); setCalendarFilter(f === 'ALL' ? 'ALL' : f as BookingPhase); } }}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer
                    ${calendarFilter === f ? 'bg-[var(--ink)] text-[var(--paper)]' : 'hover:bg-[#f4ebd9] text-[var(--ink)]'}`}
                >
                  {f === 'ALL'
                    ? <span className="w-2 h-2 rounded-full bg-[var(--ink-muted)]" />
                    : <span className={`w-2 h-2 rounded-full ${PHASE_COLORS[f]?.dot ?? 'bg-gray-400'}`} />
                  }
                  {f === 'ALL' ? 'Show All' : PHASE_LABELS[f]}
                  <span className={`ml-auto font-mono text-[10px] ${calendarFilter === f ? 'text-stone-300' : 'text-[var(--ink-muted)]'}`}>
                    {f === 'ALL' ? events.length : events.filter(e => e.bookingPhase === f).length}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Upcoming Events */}
          <div className="p-4 flex-1 overflow-y-auto">
            <p className="text-[10px] uppercase tracking-widest font-black text-[var(--ink-muted)] mb-2.5">Upcoming</p>
            <div className="space-y-2">
              {agendaEvents.slice(0, 4).map(evt => {
                const pc = PHASE_COLORS[evt.bookingPhase] ?? PHASE_COLORS.cancelled;
                return (
                  <div
                    key={evt.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => { setActiveEventId(evt.id); setActiveTab('planner'); }}
                    onKeyDown={e => { if (e.key === 'Enter') { setActiveEventId(evt.id); setActiveTab('planner'); } }}
                    className="w-full text-left p-3 rounded-xl bg-[var(--paper-dark)] hover:bg-[#eee4cf] border border-[#e2d6be] transition-all cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-1">
                      <p className="text-xs font-bold text-[var(--ink)] leading-tight line-clamp-1 flex-1">{evt.eventName}</p>
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border flex-shrink-0 ${pc.badge} ${pc.badgeText}`}>
                        {PHASE_LABELS[evt.bookingPhase]}
                      </span>
                    </div>
                    <div className="mt-1.5 flex items-center gap-2 text-[10px] text-[var(--ink-muted)]">
                      <span className="flex items-center gap-0.5">
                        <CalendarIcon className="w-2.5 h-2.5" /> {formatShortDate(evt.startDate)}
                      </span>
                      <span className="flex items-center gap-0.5">
                        <Users className="w-2.5 h-2.5" /> {evt.totalGuestCount} pax
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Stats Footer */}
          <div className="p-4 border-t border-[#e9dfc9] bg-[#f8f3e9]">
            <div className="grid grid-cols-2 gap-2">
              <div className="text-center p-2 rounded-lg bg-rose-50 border border-rose-200">
                <p className="text-lg font-black text-rose-700">{finalizedCount}</p>
                <p className="text-[9px] font-bold text-rose-600 uppercase tracking-wide">Finalized</p>
              </div>
              <div className="text-center p-2 rounded-lg bg-amber-50 border border-amber-200">
                <p className="text-lg font-black text-amber-700">{inTalksCount}</p>
                <p className="text-[9px] font-bold text-amber-600 uppercase tracking-wide">In Talks</p>
              </div>
            </div>
          </div>
        </aside>

        {/* ════════════════════════════════
            MAIN STAGE
        ════════════════════════════════ */}
        <main className="flex-1 flex flex-col min-w-0 relative overflow-hidden">

          {/* Main Header */}
          <header className="flex items-center gap-3 px-6 py-4 bg-[var(--paper)] border-b border-[#e2d6be] flex-shrink-0">
            <div className="flex items-center gap-1">
              <div
                role="button"
                tabIndex={0}
                onClick={prevMonth}
                onKeyDown={e => { if (e.key === 'Enter') prevMonth(); }}
                className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-[#f4ebd9] border border-[#e2d6be] transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4 text-[var(--ink)]" />
              </div>
              <div
                role="button"
                tabIndex={0}
                onClick={nextMonth}
                onKeyDown={e => { if (e.key === 'Enter') nextMonth(); }}
                className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-[#f4ebd9] border border-[#e2d6be] transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4 text-[var(--ink)]" />
              </div>
            </div>

            <h2 className="text-xl font-black text-[var(--ink)] font-clash tracking-tight">
              {MONTH_NAMES[currentMonth]} <span className="text-[var(--ink-muted)] font-bold">{currentYear}</span>
            </h2>

            <div
              role="button"
              tabIndex={0}
              onClick={goToday}
              onKeyDown={e => { if (e.key === 'Enter') goToday(); }}
              className="px-3 py-1.5 rounded-lg border border-[#d6c7a8] text-xs font-bold text-[var(--ink)] hover:bg-[#f4ebd9] transition-colors cursor-pointer"
            >
              Today
            </div>

            {/* Search */}
            <div className="flex-1 relative max-w-xs ml-auto">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[var(--ink-muted)]" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search bookings…"
                className="w-full pl-9 pr-4 py-2 text-xs rounded-lg border border-[#d6c7a8] bg-[var(--paper-dark)] text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--color-copper)] focus:ring-1 focus:ring-[var(--color-copper)]"
              />
              {searchQuery && (
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5 text-[var(--ink-muted)]" />
                </div>
              )}
            </div>

            {/* View switcher */}
            <div className="flex items-center bg-[#f4ebd9] rounded-lg p-1 border border-[#dfd1b5]">
              <div
                role="button"
                tabIndex={0}
                onClick={() => setViewMode('month')}
                onKeyDown={e => { if (e.key === 'Enter') setViewMode('month'); }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer
                  ${viewMode === 'month' ? 'bg-[var(--ink)] text-[var(--paper)] shadow-sm' : 'text-[var(--ink)] hover:bg-[#eae0cc]'}`}
              >
                <LayoutGrid className="w-3 h-3" /> Month
              </div>
              <div
                role="button"
                tabIndex={0}
                onClick={() => setViewMode('agenda')}
                onKeyDown={e => { if (e.key === 'Enter') setViewMode('agenda'); }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer
                  ${viewMode === 'agenda' ? 'bg-[var(--ink)] text-[var(--paper)] shadow-sm' : 'text-[var(--ink)] hover:bg-[#eae0cc]'}`}
              >
                <List className="w-3 h-3" /> Agenda
              </div>
            </div>
          </header>

          {/* Warnings */}
          {collisionWarning && (
            <div className="mx-6 mt-3 bg-red-50 border-2 border-red-400 rounded-xl p-3 flex items-center justify-between gap-3 text-red-900 animate-shake">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-600 flex-shrink-0" />
                <p className="text-xs font-semibold">{collisionWarning}</p>
              </div>
              <div
                role="button"
                tabIndex={0}
                onClick={() => setCollisionWarning(null)}
                className="text-[10px] font-bold text-red-700 underline hover:text-red-900 cursor-pointer"
              >
                Dismiss
              </div>
            </div>
          )}

          {dateError && (
            <div className="mx-6 mt-3 bg-orange-50 border-2 border-orange-400 rounded-xl p-3 flex items-center justify-between gap-3 text-orange-900">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-orange-500 flex-shrink-0" />
                <p className="text-xs font-semibold">{dateError}</p>
              </div>
              <div
                role="button"
                tabIndex={0}
                onClick={() => setDateError(null)}
                className="text-[10px] font-bold text-orange-700 underline hover:text-orange-900 cursor-pointer"
              >
                Dismiss
              </div>
            </div>
          )}

          {/* Pending start-date indicator */}
          {selectedDateRange.start && !selectedDateRange.end && (
            <div className="mx-6 mt-3 px-4 py-2 bg-[var(--color-copper)]/10 border border-[var(--color-copper)] rounded-xl text-xs font-semibold text-[var(--ink)]">
              📅 Start: <strong>{formatDisplayDate(selectedDateRange.start)}</strong> — now click an <strong>end date</strong> (must be same or later)
            </div>
          )}

          {/* ══ MONTH VIEW ══════════════════════════════════════ */}
          {viewMode === 'month' && (
            <div className="flex-1 flex flex-col p-4 overflow-auto">
              <div className="grid grid-cols-7 gap-1 mb-1">
                {DAY_NAMES.map(d => (
                  <div key={d} className="text-center text-[10px] font-black uppercase tracking-widest text-[var(--ink-muted)] py-2">
                    {d}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1 flex-1">
                {Array.from({ length: totalCells }).map((_, idx) => {
                  const cellDay = idx - firstDow + 1;
                  const isCurrentMonth = cellDay >= 1 && cellDay <= daysInMonth;
                  let ds = '';
                  if (!isCurrentMonth) {
                    if (idx < firstDow) {
                      const prevMonthDays = getDaysInMonth(currentYear, currentMonth - 1 < 0 ? 11 : currentMonth - 1);
                      const prevDay = prevMonthDays - (firstDow - idx - 1);
                      const prevM = currentMonth - 1 < 0 ? 11 : currentMonth - 1;
                      const prevY = currentMonth - 1 < 0 ? currentYear - 1 : currentYear;
                      ds = mkDate(prevY, prevM, prevDay);
                    } else {
                      const nextDay = cellDay - daysInMonth;
                      const nextM = currentMonth + 1 > 11 ? 0 : currentMonth + 1;
                      const nextY = currentMonth + 1 > 11 ? currentYear + 1 : currentYear;
                      ds = mkDate(nextY, nextM, nextDay);
                    }
                  } else {
                    ds = mkDate(currentYear, currentMonth, cellDay);
                  }

                  const cellEvents = getEventsForDate(ds);
                  const isT   = ds === today;
                  const isSel = isDateInRange(ds);
                  const isHov = hoveredDate === ds;

                  return (
                    // Day cell: a plain <div> — no <button> wrapper to avoid nesting
                    <div
                      key={idx}
                      onClick={() => isCurrentMonth && handleDateClick(ds)}
                      onMouseEnter={() => setHoveredDate(ds)}
                      onMouseLeave={() => setHoveredDate(null)}
                      className={`min-h-[110px] rounded-xl border flex flex-col p-1.5 select-none
                        ${isCurrentMonth ? 'cursor-pointer' : 'cursor-default'}
                        transition-all
                        ${!isCurrentMonth
                          ? 'bg-stone-50/60 border-stone-200/60 opacity-40'
                          : isSel
                          ? 'bg-amber-50/40 border-[var(--color-copper)] ring-1 ring-[var(--color-copper)]'
                          : isHov
                          ? 'bg-[#faf5eb] border-[#c9b98e]'
                          : 'bg-white border-[#e8dfc8] hover:border-[#c9b98e]'}
                      `}
                    >
                      {/* Day number */}
                      <div className="flex items-center justify-between mb-1">
                        <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black transition-all
                          ${isT ? 'bg-[var(--ink)] text-[var(--paper)]' : isSel ? 'bg-[var(--color-copper)] text-white' : 'text-[var(--ink)]'}`}>
                          {isCurrentMonth ? cellDay : ''}
                        </span>
                        {cellEvents.length > 0 && (
                          <span className={`w-1.5 h-1.5 rounded-full ${PHASE_COLORS[cellEvents[0].bookingPhase]?.dot ?? 'bg-gray-400'}`} />
                        )}
                      </div>

                      {/* Event chips — <div role="button"> not <button> */}
                      <div className="space-y-0.5 flex-1">
                        {cellEvents.slice(0, 2).map(evt => (
                          <EventChip
                            key={evt.id}
                            evt={evt}
                            onClick={e => openEventPopover(e, evt)}
                          />
                        ))}
                        {cellEvents.length > 2 && (
                          <MoreChip
                            count={cellEvents.length - 2}
                            onClick={e => { e.stopPropagation(); openEventPopover(e, cellEvents[2]); }}
                          />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ══ AGENDA VIEW ═════════════════════════════════════ */}
          {viewMode === 'agenda' && (
            <div className="flex-1 overflow-y-auto p-6">
              {agendaEvents.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-64 text-center">
                  <CalendarIcon className="w-12 h-12 text-[#d6c7a8] mb-3" />
                  <p className="text-sm font-bold text-[var(--ink-muted)]">No bookings found</p>
                  <p className="text-xs text-[var(--ink-muted)] mt-1">Adjust filters or search to see events</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {agendaEvents.map((evt, i) => {
                    const pc = PHASE_COLORS[evt.bookingPhase] ?? PHASE_COLORS.cancelled;
                    const isFirst = i === 0 || agendaEvents[i - 1].startDate !== evt.startDate;
                    const duration = Math.ceil(
                      (new Date(evt.endDate).getTime() - new Date(evt.startDate).getTime()) / 86400000
                    ) + 1;
                    return (
                      <div key={evt.id}>
                        {isFirst && (
                          <div className="flex items-center gap-3 mb-2 mt-4 first:mt-0">
                            <span className="text-xs font-black text-[var(--ink-muted)] uppercase tracking-widest">
                              {formatDisplayDate(evt.startDate)}
                            </span>
                            <div className="flex-1 h-px bg-[#e2d6be]" />
                          </div>
                        )}
                        <div
                          role="button"
                          tabIndex={0}
                          onClick={() => { setActiveEventId(evt.id); setActiveTab('planner'); }}
                          onKeyDown={e => { if (e.key === 'Enter') { setActiveEventId(evt.id); setActiveTab('planner'); } }}
                          className="group flex gap-4 p-4 rounded-2xl border border-[#e2d6be] bg-white hover:border-[var(--color-copper)] hover:shadow-md transition-all cursor-pointer"
                        >
                          <div className={`w-1 rounded-full flex-shrink-0 ${pc.dot}`} />
                          <div className="w-16 flex-shrink-0 text-center hidden sm:flex flex-col items-center justify-center">
                            <span className="text-2xl font-black text-[var(--ink)]">
                              {evt.startDate.split('-')[2]}
                            </span>
                            <span className="text-[9px] font-bold uppercase text-[var(--ink-muted)]">
                              {MONTH_NAMES[parseInt(evt.startDate.split('-')[1]) - 1].slice(0, 3)}
                            </span>
                            <span className="text-[9px] text-[var(--ink-muted)] mt-0.5">{duration}d</span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start gap-2 flex-wrap">
                              <h3 className="text-sm font-black text-[var(--ink)] leading-tight">{evt.eventName}</h3>
                              <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${pc.badge} ${pc.badgeText} flex-shrink-0`}>
                                {PHASE_LABELS[evt.bookingPhase]}
                              </span>
                            </div>
                            <div className="mt-2 flex flex-wrap items-center gap-3 text-[10px] text-[var(--ink-muted)]">
                              <span className="flex items-center gap-1">
                                <CalendarIcon className="w-3 h-3" />
                                {formatShortDate(evt.startDate)} → {formatShortDate(evt.endDate)}
                              </span>
                              <span className="flex items-center gap-1">
                                <Users className="w-3 h-3" />
                                {evt.totalGuestCount} guests
                              </span>
                              {evt.venueAddress && (
                                <span className="flex items-center gap-1 max-w-[200px] truncate">
                                  <MapPin className="w-3 h-3 flex-shrink-0" />
                                  {evt.venueAddress.split(',')[0]}
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="flex-shrink-0 self-center">
                            <span className="hidden group-hover:flex items-center gap-1 text-[10px] font-bold text-[var(--color-copper)]">
                              Open <ArrowRight className="w-3 h-3" />
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Date Range Action Bar */}
          {selectedDateRange.start && selectedDateRange.end && (
            <div className="border-t border-[#e2d6be] bg-[var(--ink)] px-6 py-4 flex items-center justify-between gap-4 flex-shrink-0">
              <div>
                <span className="text-[10px] uppercase tracking-widest font-extrabold text-[var(--color-talks)]">
                  Selected Window
                </span>
                <h4 className="text-sm font-bold text-[var(--paper)] mt-0.5">
                  {formatDisplayDate(selectedDateRange.start)}
                  {selectedDateRange.end !== selectedDateRange.start && (
                    <span className="text-stone-400"> → {formatDisplayDate(selectedDateRange.end)}</span>
                  )}
                </h4>
              </div>
              <div className="flex items-center gap-2">
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => { setSelectedDateRange({ start: null, end: null }); setCollisionWarning(null); setDateError(null); }}
                  onKeyDown={e => { if (e.key === 'Enter') { setSelectedDateRange({ start: null, end: null }); setCollisionWarning(null); setDateError(null); } }}
                  className="px-3 py-2 rounded-lg border border-stone-600 text-xs font-bold text-stone-300 hover:bg-stone-700 transition-colors cursor-pointer"
                >
                  Clear
                </div>
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => { soundEngine.playBrassChime(); setActiveTab('intake'); }}
                  onKeyDown={e => { if (e.key === 'Enter') { soundEngine.playBrassChime(); setActiveTab('intake'); } }}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--color-vacant)] text-white text-xs font-bold hover:brightness-110 transition-all shadow-sm cursor-pointer"
                >
                  Onboard Customer
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Popover rendered outside the calendar div to avoid z-index / overflow issues */}
      {popover && (
        <EventPopover
          popover={popover}
          onClose={() => setPopover(null)}
          onPlanner={handlePopoverPlanner}
          onIntake={handlePopoverIntake}
        />
      )}
    </>
  );
}
