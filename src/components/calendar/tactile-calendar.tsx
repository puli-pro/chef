'use client';

import React, { useState } from 'react';
import { useChefStore } from '@/stores/chef-store';
import { Button3D } from '@/components/ui/button-3d';
import { soundEngine } from '@/lib/sound';
import { Calendar as CalendarIcon, CheckCircle2, Clock, Lock, AlertTriangle, ArrowRight, Sparkles } from 'lucide-react';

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

  const [currentYear] = useState(2026);
  const [currentMonth] = useState(11); // December (0-indexed: 11)
  const [collisionWarning, setCollisionWarning] = useState<string | null>(null);

  // Generate 31 days of December 2026
  // Dec 1, 2026 is a Tuesday (offset 2)
  const daysInMonth = 31;
  const startDayOffset = 2; // Tuesday

  const getDateStr = (day: number) => {
    return `${currentYear}-12-${day.toString().padStart(2, '0')}`;
  };

  const getDayStatus = (dateStr: string) => {
    const targetDate = new Date(dateStr);

    for (const evt of events) {
      const s = new Date(evt.startDate);
      const e = new Date(evt.endDate);
      if (targetDate >= s && targetDate <= e) {
        return {
          status: evt.bookingPhase,
          event: evt,
        };
      }
    }
    return { status: 'vacant', event: null };
  };

  const handleDateClick = (day: number) => {
    const clickedDate = getDateStr(day);
    soundEngine.playClick();
    setCollisionWarning(null);

    if (!selectedDateRange.start || (selectedDateRange.start && selectedDateRange.end)) {
      // Start fresh selection
      setSelectedDateRange({ start: clickedDate, end: null });
    } else {
      // Complete range
      const start = selectedDateRange.start;
      const end = clickedDate;
      const [finalStart, finalEnd] = new Date(start) <= new Date(end) ? [start, end] : [end, start];

      // Check collision with finalized events
      const hasFinalizedConflict = events.find((evt) => {
        if (evt.bookingPhase !== 'finalized') return false;
        const eStart = new Date(evt.startDate);
        const eEnd = new Date(evt.endDate);
        const selStart = new Date(finalStart);
        const selEnd = new Date(finalEnd);
        return selStart <= eEnd && selEnd >= eStart;
      });

      if (hasFinalizedConflict) {
        soundEngine.playThud();
        setCollisionWarning(
          `Schedule Collision! ${finalStart} to ${finalEnd} overlaps with finalized event "${hasFinalizedConflict.eventName}".`
        );
      }

      setSelectedDateRange({ start: finalStart, end: finalEnd });
    }
  };

  const isDateSelected = (dateStr: string) => {
    if (!selectedDateRange.start) return false;
    if (selectedDateRange.start === dateStr) return true;
    if (selectedDateRange.end) {
      const cur = new Date(dateStr);
      const s = new Date(selectedDateRange.start);
      const e = new Date(selectedDateRange.end);
      return cur >= s && cur <= e;
    }
    return false;
  };

  // Stats
  const finalizedCount = events.filter((e) => e.bookingPhase === 'finalized').length;
  const inTalksCount = events.filter((e) => e.bookingPhase === 'in_talks').length;

  return (
    <div className="space-y-6">
      {/* Header & Filter Controls */}
      <div className="bg-[var(--paper)] p-6 rounded-2xl border border-[#e2d6be] shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <CalendarIcon className="w-5 h-5 text-[var(--color-copper)]" />
            <h2 className="text-2xl font-bold font-serif text-[var(--ink)]">
              Chef Availability Pegboard — December 2026
            </h2>
          </div>
          <p className="text-sm text-[var(--ink-muted)] mt-1">
            Tactile multi-date scheduler. Click any date or drag a range to inspect availability or onboard clients.
          </p>
        </div>

        {/* Filter Badges */}
        <div className="flex items-center gap-2 bg-[#f4ebd9] p-1.5 rounded-xl border border-[#dfd1b5] text-xs font-bold">
          {(['ALL', 'vacant', 'in_talks', 'finalized'] as const).map((filter) => (
            <button
              key={filter}
              onClick={() => {
                soundEngine.playClick();
                setCalendarFilter(filter);
              }}
              className={`px-3 py-1.5 rounded-lg capitalize transition-all ${
                calendarFilter === filter
                  ? 'bg-[var(--ink)] text-white shadow-sm'
                  : 'text-[var(--ink)]/70 hover:text-[var(--ink)] hover:bg-[#eae0cc]'
              }`}
            >
              {filter === 'ALL' ? 'Show All' : filter.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Collision Warning Banner */}
      {collisionWarning && (
        <div className="bg-red-50 border-2 border-red-400 p-4 rounded-xl flex items-center justify-between gap-3 text-red-900 animate-shake">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-6 h-6 text-red-600 flex-shrink-0" />
            <p className="text-sm font-semibold">{collisionWarning}</p>
          </div>
          <button
            onClick={() => setCollisionWarning(null)}
            className="text-xs font-bold text-red-700 underline hover:text-red-900"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* The Pegboard Grid */}
      <div className="bg-[var(--paper)] p-6 sm:p-8 rounded-3xl border-2 border-[#d6c7a8] shadow-xl relative">
        {/* Days of week header */}
        <div className="grid grid-cols-7 gap-2 sm:gap-4 mb-4 text-center">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
            <div key={day} className="text-xs font-black uppercase tracking-wider text-[var(--ink-muted)] py-1">
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Day Cells */}
        <div className="grid grid-cols-7 gap-2 sm:gap-4">
          {/* Empty offset days */}
          {Array.from({ length: startDayOffset }).map((_, i) => (
            <div key={`empty-${i}`} className="h-20 sm:h-24 rounded-2xl bg-black/5 opacity-30 border border-dashed border-[#d6c7a8]/50" />
          ))}

          {/* Real December days */}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const dayNum = i + 1;
            const dateStr = getDateStr(dayNum);
            const { status, event } = getDayStatus(dateStr);
            const isSelected = isDateSelected(dateStr);

            // Filter visibility
            const isDimmed = calendarFilter !== 'ALL' && calendarFilter !== status;

            return (
              <div
                key={dateStr}
                onClick={() => handleDateClick(dayNum)}
                className={`relative h-20 sm:h-24 rounded-2xl p-2 sm:p-2.5 transition-all duration-150 cursor-pointer flex flex-col justify-between border-2 select-none ${
                  isSelected
                    ? 'ring-4 ring-[var(--color-copper)] border-[var(--ink)] scale-[1.03] shadow-lg z-10'
                    : 'hover:scale-[1.02] shadow-sm'
                } ${isDimmed ? 'opacity-30' : 'opacity-100'} ${
                  status === 'vacant'
                    ? 'bg-[#f8fbf8] border-[#cbe6d4] hover:border-[#1f6b45]'
                    : status === 'in_talks'
                    ? 'bg-[#fffaf0] border-[#fce3ab] hover:border-[#f2b134]'
                    : 'bg-[#fff5f4] border-[#fbc9c4] hover:border-[#d83a2b]'
                }`}
              >
                {/* Top row: Day number and Status Indicator */}
                <div className="flex items-start justify-between">
                  <span className="font-mono text-sm sm:text-base font-bold text-[var(--ink)]">
                    {dayNum}
                  </span>

                  {status === 'vacant' && (
                    <span className="w-2.5 h-2.5 rounded-full bg-[var(--color-vacant)] animate-pulse" title="Vacant" />
                  )}
                  {status === 'in_talks' && (
                    <span title="In Talks">
                      <Clock className="w-3.5 h-3.5 text-[var(--color-talks)]" />
                    </span>
                  )}
                  {status === 'finalized' && (
                    <span className="w-5 h-5 rounded-full bg-[var(--color-booked)] text-white text-[9px] font-bold flex items-center justify-center shadow-sm" title="Finalized Booking">
                      <Lock className="w-2.5 h-2.5" />
                    </span>
                  )}
                </div>

                {/* Event Name or Vacant Label */}
                <div className="mt-auto">
                  {status === 'vacant' ? (
                    <span className="text-[10px] sm:text-xs text-[var(--color-vacant)] font-semibold flex items-center gap-1">
                      Vacant
                    </span>
                  ) : (
                    <div className="truncate">
                      <p
                        className={`text-[10px] sm:text-xs font-bold truncate ${
                          status === 'in_talks' ? 'text-amber-800' : 'text-red-900'
                        }`}
                      >
                        {event?.eventName.split(' ')[0]}...
                      </p>
                      <span className="text-[9px] text-[var(--ink-muted)] hidden sm:block">
                        {event?.totalGuestCount} Pax
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Legend */}
        <div className="mt-8 pt-6 border-t border-[#dfd1b5] flex flex-wrap items-center justify-between gap-4 text-xs font-medium text-[var(--ink)]">
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 rounded-full bg-[var(--color-vacant)]" />
              <span>Vacant (Free for Bookings)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 rounded-full bg-[var(--color-talks)]" />
              <span>In Talks (Hold Pending Advance)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 rounded-full bg-[var(--color-booked)]" />
              <span>Finalized (Locked Contract)</span>
            </div>
          </div>

          <div className="font-mono text-xs text-[var(--ink-muted)]">
            Active Bookings: <strong className="text-[var(--ink)]">{finalizedCount} Finalized</strong> ·{' '}
            <strong className="text-amber-700">{inTalksCount} In Talks</strong>
          </div>
        </div>
      </div>

      {/* Action Tray for Selected Range */}
      {selectedDateRange.start && (
        <div className="bg-[var(--ink)] text-[var(--paper)] p-6 rounded-2xl shadow-2xl flex flex-col md:flex-row items-center justify-between gap-4 border-2 border-[var(--color-copper)]">
          <div>
            <span className="text-xs uppercase font-extrabold tracking-widest text-[var(--color-talks)]">
              Selected Calendar Window
            </span>
            <h3 className="text-xl font-bold font-serif mt-0.5">
              {selectedDateRange.start} {selectedDateRange.end ? `to ${selectedDateRange.end}` : '(Single Date Selected)'}
            </h3>
            <p className="text-xs text-stone-300 mt-1">
              Select &quot;Onboard Customer&quot; to open the Banquet Intake Ledger with these dates pre-filled.
            </p>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            <Button3D
              variant="cream"
              onClick={() => setSelectedDateRange({ start: null, end: null })}
            >
              Clear
            </Button3D>
            <Button3D
              variant="vacant"
              className="flex-1 md:flex-initial"
              onClick={() => {
                soundEngine.playBrassChime();
                setActiveTab('intake');
              }}
            >
              <span>Onboard Customer for Dates</span>
              <ArrowRight className="w-4 h-4 ml-1" />
            </Button3D>
          </div>
        </div>
      )}
    </div>
  );
}
