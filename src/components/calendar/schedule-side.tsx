import React from 'react';
import { ArrowRight } from 'lucide-react';
import type { BookingPhase, CateringEvent } from '@/types/catering';
import { PHASE_LABEL, StatusMark, statusPillClass } from './calendar-status';
import { EventGlyph } from './event-visuals';
import { IconKey } from './icon-key';
import { formatRange, plural, relativeTiming } from './calendar-dates';

const PHASES: BookingPhase[] = ['finalized', 'in_talks', 'completed', 'cancelled'];

/** The Schedule's side column: what is coming up, what each colour means, and what each icon means. */
export function ScheduleSide({
  events, today, onJump,
}: {
  events: CateringEvent[];
  today: string | null;
  onJump: (evt: CateringEvent) => void;
}) {
  const upcoming = events
    .filter((e) => (e.bookingPhase === 'finalized' || e.bookingPhase === 'in_talks') && (!today || e.endDate >= today))
    .sort((a, b) => a.startDate.localeCompare(b.startDate))
    .slice(0, 4);

  return (
    <div className="space-y-4">
      <section aria-label="Coming up" className="rounded-2xl border-2 border-[var(--line-strong)] bg-[var(--bg-raised)] p-5 shadow-[var(--shadow-2)]">
        <h3 className="font-display text-xl font-semibold text-[var(--text-strong)]">Coming up</h3>
        {upcoming.length === 0 ? (
          <p className="mt-2 text-base text-[var(--text-default)]">No upcoming bookings.</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {upcoming.map((e) => (
              <li key={e.id}>
                <button
                  type="button"
                  onClick={() => onJump(e)}
                  className={`flex min-h-[96px] w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition-[filter,transform] hover:brightness-95 active:translate-y-px ${statusPillClass(e.bookingPhase)}`}
                >
                  <span className="flex h-20 w-20 flex-shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white shadow-[var(--shadow-1)]"><EventGlyph name={e.eventName} className="h-full w-full" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-base font-bold">{e.eventName}</span>
                    <span className="block text-sm">{formatRange(e.startDate, e.endDate)}, {relativeTiming(e.startDate, e.endDate, today).toLowerCase()}</span>
                  </span>
                  <ArrowRight aria-hidden className="h-4 w-4 flex-shrink-0" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-label="Status colours" className="rounded-2xl border-2 border-[var(--line-strong)] bg-[var(--bg-raised)] p-5 shadow-[var(--shadow-2)]">
        <h3 className="font-display text-xl font-semibold text-[var(--text-strong)]">Status colours</h3>
        <ul className="mt-3 flex flex-wrap gap-2">
          {PHASES.map((p) => {
            const n = events.filter((e) => e.bookingPhase === p).length;
            return (
              <li key={p} className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-bold ${statusPillClass(p)}`}>
                <StatusMark phase={p} /> {PHASE_LABEL[p]}, {plural(n, 'booking')}
              </li>
            );
          })}
        </ul>
      </section>

      <IconKey />
    </div>
  );
}
