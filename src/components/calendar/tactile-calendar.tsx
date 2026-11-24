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
  Clock,
  Users,
  MapPin,
  CheckCircle2,
  List,
  LayoutGrid,
  Sparkles,
} from 'lucide-react';

// ─── Types ───────────────────────────────────────────────────────────────────

type ViewMode = 'month' | 'agenda';

interface PopoverState {
  event: CateringEvent;
  x: number;
  y: number;
}

// ─── Color helpers ────────────────────────────────────────────────────────────

const PHASE_COLORS: Record<string, { bg: string; border: string; text: string; dot: string; badge: string; badgeText: string }> = {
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

const MONTH_NAMES = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const DAY_NAMES   = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}
function getFirstDayOfWeek(year: number, month: number) {
  return new Date(year, month, 1).getDay();
}
function dateStr(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}
function todayStr() {
  const t = new Date();
  return dateStr(t.getFullYear(), t.getMonth(), t.getDate());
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
  const [currentYear, setCurrentYear] = useState(2026);
  const [currentMonth, setCurrentMonth] = useState(11); // December
  const [viewMode, setViewMode] = useState<ViewMode>('month');
  const [searchQuery, setSearchQuery] = useState('');
  const [popover, setPopover] = useState<PopoverState | null>(null);
  const [collisionWarning, setCollisionWarning] = useState<string | null>(null);
  const [hoveredDate, setHoveredDate] = useState<string | null>(null);

  const popoverRef = useRef<HTMLDivElement>(null);
  const calendarRef = useRef<HTMLDivElement>(null);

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

  // ── Close popover on outside click ──
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setPopover(null);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // ── Events for current view ──
  const getEventsForDate = useCallback((ds: string) => {
    return events.filter(evt => {
      if (calendarFilter !== 'ALL' && evt.bookingPhase !== calendarFilter) return false;
      if (searchQuery && !evt.eventName.toLowerCase().includes(searchQuery.toLowerCase())) return false;
      return ds >= evt.startDate && ds <= evt.endDate;
    });
  }, [events, calendarFilter, searchQuery]);

  // ── Date click handler ──
  const handleDateClick = (ds: string) => {
    soundEngine.playClick();
    setCollisionWarning(null);
    setPopover(null);
    if (!selectedDateRange.start || (selectedDateRange.start && selectedDateRange.end)) {
      setSelectedDateRange({ start: ds, end: null });
    } else {
      const [fs, fe] = new Date(selectedDateRange.start) <= new Date(ds)
        ? [selectedDateRange.start, ds]
        : [ds, selectedDateRange.start];
      const conflict = events.find(evt => {
        if (evt.bookingPhase !== 'finalized') return false;
        return new Date(fs) <= new Date(evt.endDate) && new Date(fe) >= new Date(evt.startDate);
      });
      if (conflict) {
        soundEngine.playThud();
        setCollisionWarning(`Schedule Collision! "${conflict.eventName}" is finalized on these dates.`);
      }
      setSelectedDateRange({ start: fs, end: fe });
    }
  };

  const isDateInRange = (ds: string) => {
    if (!selectedDateRange.start) return false;
    if (!selectedDateRange.end) return ds === selectedDateRange.start;
    return ds >= selectedDateRange.start && ds <= selectedDateRange.end;
  };

  // ── Popover open ──
  const openEventPopover = (e: React.MouseEvent, evt: CateringEvent) => {
    e.stopPropagation();
    soundEngine.playClick();
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const calRect = calendarRef.current?.getBoundingClientRect() ?? { left: 0, top: 0 };
    setPopover({ event: evt, x: rect.left - calRect.left, y: rect.bottom - calRect.top + 4 });
  };

  // ── Filter events for agenda ──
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
  const nextEvent = [...events].filter(e => e.startDate >= today).sort((a,b) => a.startDate.localeCompare(b.startDate))[0];

  // ── Month grid data ──
  const daysInMonth = getDaysInMonth(currentYear, currentMonth);
  const firstDow    = getFirstDayOfWeek(currentYear, currentMonth);
  const totalCells  = Math.ceil((firstDow + daysInMonth) / 7) * 7;

  // ── Mini calendar for sidebar ──
  const miniFirstDow   = getFirstDayOfWeek(currentYear, currentMonth);
  const miniDaysInMonth = getDaysInMonth(currentYear, currentMonth);

  return (
    <div className="flex gap-0 h-full min-h-[calc(100vh-120px)] bg-[var(--paper-dark)] rounded-2xl overflow-hidden border border-[#dfd1b5] shadow-xl" ref={calendarRef}>

      {/* ══════════════════════════════════════════════════════
          LEFT SIDEBAR
      ══════════════════════════════════════════════════════ */}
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

          {/* + New Booking CTA */}
          <button
            onClick={() => { soundEngine.playBrassChime(); setActiveTab('intake'); }}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[var(--ink)] text-[var(--paper)] text-sm font-bold hover:bg-[var(--color-vacant)] transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            New Booking
          </button>
        </div>

        {/* Mini Calendar Navigator */}
        <div className="p-4 border-b border-[#e9dfc9]">
          <div className="flex items-center justify-between mb-3">
            <button onClick={prevMonth} className="w-6 h-6 rounded flex items-center justify-center hover:bg-[#f4ebd9] transition-colors">
              <ChevronLeft className="w-3.5 h-3.5 text-[var(--ink-muted)]" />
            </button>
            <span className="text-xs font-bold text-[var(--ink)]">
              {MONTH_NAMES[currentMonth].slice(0,3)} {currentYear}
            </span>
            <button onClick={nextMonth} className="w-6 h-6 rounded flex items-center justify-center hover:bg-[#f4ebd9] transition-colors">
              <ChevronRight className="w-3.5 h-3.5 text-[var(--ink-muted)]" />
            </button>
          </div>

          {/* Mini grid */}
          <div className="grid grid-cols-7 gap-0.5 text-center">
            {DAY_NAMES.map(d => (
              <div key={d} className="text-[8px] font-black uppercase text-[var(--ink-muted)] py-1">{d[0]}</div>
            ))}
            {Array.from({ length: miniFirstDow }).map((_, i) => (
              <div key={`mg-e-${i}`} className="h-6" />
            ))}
            {Array.from({ length: miniDaysInMonth }).map((_, i) => {
              const day = i + 1;
              const ds  = dateStr(currentYear, currentMonth, day);
              const evts = getEventsForDate(ds);
              const isT  = ds === today;
              const isSel = isDateInRange(ds);
              return (
                <button
                  key={ds}
                  onClick={() => handleDateClick(ds)}
                  className={`h-6 w-6 mx-auto rounded-full text-[9px] font-bold transition-all flex items-center justify-center relative
                    ${isT ? 'bg-[var(--ink)] text-[var(--paper)]' : isSel ? 'bg-[var(--color-copper)] text-white' : 'hover:bg-[#f4ebd9] text-[var(--ink)]'}`}
                >
                  {day}
                  {evts.length > 0 && !isT && (
                    <span className={`absolute bottom-0 right-0 w-1.5 h-1.5 rounded-full ${PHASE_COLORS[evts[0].bookingPhase]?.dot ?? 'bg-gray-400'}`} />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Filter Legend */}
        <div className="p-4 border-b border-[#e9dfc9]">
          <p className="text-[10px] uppercase tracking-widest font-black text-[var(--ink-muted)] mb-2.5">Filter by Status</p>
          <div className="space-y-1.5">
            {(['ALL', 'vacant', 'in_talks', 'finalized', 'completed'] as const).map(f => (
              <button
                key={f}
                onClick={() => { soundEngine.playClick(); setCalendarFilter(f === 'ALL' ? 'ALL' : f as BookingPhase); }}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all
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
              </button>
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
                <button
                  key={evt.id}
                  onClick={() => { setActiveEventId(evt.id); setActiveTab('planner'); }}
                  className="w-full text-left p-3 rounded-xl bg-[var(--paper-dark)] hover:bg-[#eee4cf] border border-[#e2d6be] transition-all group"
                >
                  <div className="flex items-start justify-between gap-1">
                    <p className="text-xs font-bold text-[var(--ink)] leading-tight line-clamp-1 flex-1">{evt.eventName}</p>
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border flex-shrink-0 ${pc.badge} ${pc.badgeText}`}>
                      {PHASE_LABELS[evt.bookingPhase]}
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center gap-2 text-[10px] text-[var(--ink-muted)]">
                    <span className="flex items-center gap-0.5"><CalendarIcon className="w-2.5 h-2.5" /> {formatShortDate(evt.startDate)}</span>
                    <span className="flex items-center gap-0.5"><Users className="w-2.5 h-2.5" /> {evt.totalGuestCount} pax</span>
                  </div>
                </button>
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

      {/* ══════════════════════════════════════════════════════
          MAIN STAGE
      ══════════════════════════════════════════════════════ */}
      <main className="flex-1 flex flex-col min-w-0 relative">

        {/* ── Main Header ── */}
        <header className="flex items-center gap-3 px-6 py-4 bg-[var(--paper)] border-b border-[#e2d6be] flex-shrink-0">
          {/* Month Nav */}
          <div className="flex items-center gap-1">
            <button
              onClick={prevMonth}
              className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-[#f4ebd9] border border-[#e2d6be] transition-colors"
            >
              <ChevronLeft className="w-4 h-4 text-[var(--ink)]" />
            </button>
            <button
              onClick={nextMonth}
              className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-[#f4ebd9] border border-[#e2d6be] transition-colors"
            >
              <ChevronRight className="w-4 h-4 text-[var(--ink)]" />
            </button>
          </div>

          <h2 className="text-xl font-black text-[var(--ink)] font-clash tracking-tight">
            {MONTH_NAMES[currentMonth]} <span className="text-[var(--ink-muted)] font-bold">{currentYear}</span>
          </h2>

          <button
            onClick={goToday}
            className="px-3 py-1.5 rounded-lg border border-[#d6c7a8] text-xs font-bold text-[var(--ink)] hover:bg-[#f4ebd9] transition-colors"
          >
            Today
          </button>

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
              <button onClick={() => setSearchQuery('')} className="absolute right-2.5 top-1/2 -translate-y-1/2">
                <X className="w-3.5 h-3.5 text-[var(--ink-muted)]" />
              </button>
            )}
          </div>

          {/* View switcher */}
          <div className="flex items-center bg-[#f4ebd9] rounded-lg p-1 border border-[#dfd1b5]">
            <button
              onClick={() => setViewMode('month')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-all ${
                viewMode === 'month' ? 'bg-[var(--ink)] text-[var(--paper)] shadow-sm' : 'text-[var(--ink)] hover:bg-[#eae0cc]'
              }`}
            >
              <LayoutGrid className="w-3 h-3" /> Month
            </button>
            <button
              onClick={() => setViewMode('agenda')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-all ${
                viewMode === 'agenda' ? 'bg-[var(--ink)] text-[var(--paper)] shadow-sm' : 'text-[var(--ink)] hover:bg-[#eae0cc]'
              }`}
            >
              <List className="w-3 h-3" /> Agenda
            </button>
          </div>
        </header>

        {/* ── Collision Warning ── */}
        {collisionWarning && (
          <div className="mx-6 mt-3 bg-red-50 border-2 border-red-400 rounded-xl p-3 flex items-center justify-between gap-3 text-red-900 animate-shake">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-600 flex-shrink-0" />
              <p className="text-xs font-semibold">{collisionWarning}</p>
            </div>
            <button onClick={() => setCollisionWarning(null)} className="text-[10px] font-bold text-red-700 underline hover:text-red-900">
              Dismiss
            </button>
          </div>
        )}

        {/* ══ MONTH VIEW ══════════════════════════════════════ */}
        {viewMode === 'month' && (
          <div className="flex-1 flex flex-col p-4 overflow-auto">
            {/* Day-of-week headers */}
            <div className="grid grid-cols-7 gap-1 mb-1">
              {DAY_NAMES.map(d => (
                <div key={d} className="text-center text-[10px] font-black uppercase tracking-widest text-[var(--ink-muted)] py-2">
                  {d}
                </div>
              ))}
            </div>

            {/* Grid cells */}
            <div className="grid grid-cols-7 gap-1 flex-1">
              {Array.from({ length: totalCells }).map((_, idx) => {
                const cellDay = idx - firstDow + 1;
                const isCurrentMonth = cellDay >= 1 && cellDay <= daysInMonth;
                // For out-of-month cells
                let ds = '';
                if (!isCurrentMonth) {
                  if (idx < firstDow) {
                    // Prev month days
                    const prevMonthDays = getDaysInMonth(currentYear, currentMonth - 1 < 0 ? 11 : currentMonth - 1);
                    const prevDay = prevMonthDays - (firstDow - idx - 1);
                    const prevM = currentMonth - 1 < 0 ? 11 : currentMonth - 1;
                    const prevY = currentMonth - 1 < 0 ? currentYear - 1 : currentYear;
                    ds = dateStr(prevY, prevM, prevDay);
                  } else {
                    const nextDay = cellDay - daysInMonth;
                    const nextM = currentMonth + 1 > 11 ? 0 : currentMonth + 1;
                    const nextY = currentMonth + 1 > 11 ? currentYear + 1 : currentYear;
                    ds = dateStr(nextY, nextM, nextDay);
                  }
                } else {
                  ds = dateStr(currentYear, currentMonth, cellDay);
                }

                const cellEvents = getEventsForDate(ds);
                const isT    = ds === today;
                const isSel  = isDateInRange(ds);
                const isHov  = hoveredDate === ds;

                return (
                  <div
                    key={idx}
                    onClick={() => handleDateClick(ds)}
                    onMouseEnter={() => setHoveredDate(ds)}
                    onMouseLeave={() => setHoveredDate(null)}
                    className={`min-h-[110px] rounded-xl border flex flex-col p-1.5 cursor-pointer transition-all select-none
                      ${!isCurrentMonth ? 'bg-stone-50/60 border-stone-200/60 opacity-40' : isSel ? 'bg-[var(--color-copper)]/8 border-[var(--color-copper)] ring-1 ring-[var(--color-copper)]' : isHov ? 'bg-[#faf5eb] border-[#c9b98e]' : 'bg-white border-[#e8dfc8] hover:border-[#c9b98e]'}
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

                    {/* Event chips */}
                    <div className="space-y-0.5 flex-1">
                      {cellEvents.slice(0, 2).map(evt => {
                        const pc = PHASE_COLORS[evt.bookingPhase] ?? PHASE_COLORS.cancelled;
                        return (
                          <button
                            key={evt.id}
                            onClick={e => openEventPopover(e, evt)}
                            className={`w-full text-left rounded px-1.5 py-0.5 border-l-2 text-[10px] font-semibold truncate transition-all hover:brightness-95
                              ${pc.bg} ${pc.border} ${pc.text}`}
                          >
                            {evt.eventName.split(' ').slice(0, 2).join(' ')}
                          </button>
                        );
                      })}
                      {cellEvents.length > 2 && (
                        <button
                          onClick={e => { e.stopPropagation(); openEventPopover(e, cellEvents[2]); }}
                          className="w-full text-left text-[9px] text-[var(--ink-muted)] font-bold px-1.5 hover:text-[var(--ink)]"
                        >
                          +{cellEvents.length - 2} more
                        </button>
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
                  const isFirst = i === 0 || agendaEvents[i-1].startDate !== evt.startDate;
                  const duration = Math.ceil((new Date(evt.endDate).getTime() - new Date(evt.startDate).getTime()) / 86400000) + 1;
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
                        className={`group flex gap-4 p-4 rounded-2xl border border-[#e2d6be] bg-white hover:border-[var(--color-copper)] hover:shadow-md transition-all cursor-pointer`}
                        onClick={() => { setActiveEventId(evt.id); setActiveTab('planner'); }}
                      >
                        {/* Left: color strip + date */}
                        <div className={`w-1 rounded-full flex-shrink-0 ${pc.dot}`} />
                        <div className="w-16 flex-shrink-0 text-center hidden sm:flex flex-col items-center justify-center">
                          <span className="text-2xl font-black text-[var(--ink)]">
                            {evt.startDate.split('-')[2]}
                          </span>
                          <span className="text-[9px] font-bold uppercase text-[var(--ink-muted)]">
                            {MONTH_NAMES[parseInt(evt.startDate.split('-')[1]) - 1].slice(0,3)}
                          </span>
                          <span className="text-[9px] text-[var(--ink-muted)] mt-0.5">{duration}d</span>
                        </div>

                        {/* Middle: details */}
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

                        {/* Right: CTA */}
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

        {/* ── Date Range Action Bar ── */}
        {selectedDateRange.start && (
          <div className="border-t border-[#e2d6be] bg-[var(--ink)] px-6 py-4 flex items-center justify-between gap-4 flex-shrink-0">
            <div>
              <span className="text-[10px] uppercase tracking-widest font-extrabold text-[var(--color-talks)]">
                Selected Window
              </span>
              <h4 className="text-sm font-bold text-[var(--paper)] mt-0.5">
                {formatDisplayDate(selectedDateRange.start)}
                {selectedDateRange.end && selectedDateRange.end !== selectedDateRange.start && (
                  <span className="text-stone-400"> → {formatDisplayDate(selectedDateRange.end)}</span>
                )}
              </h4>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => { setSelectedDateRange({ start: null, end: null }); setCollisionWarning(null); }}
                className="px-3 py-2 rounded-lg border border-stone-600 text-xs font-bold text-stone-300 hover:bg-stone-700 transition-colors"
              >
                Clear
              </button>
              <button
                onClick={() => { soundEngine.playBrassChime(); setActiveTab('intake'); }}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--color-vacant)] text-white text-xs font-bold hover:brightness-110 transition-all shadow-sm"
              >
                Onboard Customer
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* ── Event Popover ── */}
        {popover && (
          <div
            ref={popoverRef}
            style={{ top: popover.y, left: Math.min(popover.x, (calendarRef.current?.offsetWidth ?? 500) - 320) }}
            className="absolute z-50 w-72 bg-[var(--paper)] border border-[#d6c7a8] rounded-2xl shadow-2xl overflow-hidden"
          >
            {/* Popover header */}
            {(() => {
              const pc = PHASE_COLORS[popover.event.bookingPhase] ?? PHASE_COLORS.cancelled;
              return (
                <>
                  <div className={`px-4 py-3 ${pc.bg} border-b border-[#e2d6be] flex items-start justify-between gap-2`}>
                    <div className="flex-1 min-w-0">
                      <span className={`text-[9px] font-bold uppercase tracking-widest ${pc.text}`}>
                        {PHASE_LABELS[popover.event.bookingPhase]}
                      </span>
                      <h4 className="text-sm font-black text-[var(--ink)] leading-tight mt-0.5 line-clamp-2">
                        {popover.event.eventName}
                      </h4>
                    </div>
                    <button
                      onClick={() => setPopover(null)}
                      className="w-6 h-6 rounded-lg flex items-center justify-center hover:bg-black/10 flex-shrink-0 mt-0.5"
                    >
                      <X className="w-3.5 h-3.5 text-[var(--ink)]" />
                    </button>
                  </div>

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

                  <div className="px-4 pb-4 flex gap-2">
                    <button
                      onClick={() => { setActiveEventId(popover.event.id); setActiveTab('planner'); setPopover(null); }}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-[var(--ink)] text-[var(--paper)] text-xs font-bold hover:bg-[var(--color-vacant)] transition-colors"
                    >
                      View in Planner <ArrowRight className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => { setActiveEventId(popover.event.id); setActiveTab('intake'); setPopover(null); }}
                      className="px-3 py-2 rounded-lg border border-[#d6c7a8] text-xs font-bold text-[var(--ink)] hover:bg-[#f4ebd9] transition-colors"
                    >
                      Intake
                    </button>
                  </div>
                </>
              );
            })()}
          </div>
        )}
      </main>
    </div>
  );
}
