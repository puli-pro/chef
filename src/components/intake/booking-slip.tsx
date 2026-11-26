'use client';

import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, ClipboardCheck, MapPin, Phone, Users } from 'lucide-react';
import type { BookingPhase } from '@/types/catering';
import { Stamp } from '@/components/calendar/calendar-visuals';
import { EventGlyph, eventKind } from '@/components/calendar/event-visuals';
import { dayCount, formatRange, plural } from '@/components/calendar/calendar-dates';
import { soundEngine } from '@/lib/sound';

export type Availability = { tone: 'open' | 'talks' | 'conflict' | 'invalid'; text: string };

const TONE: Record<Availability['tone'], string> = {
  open: 'border-[var(--status-vacant)] bg-[var(--status-vacant-soft)] text-[var(--status-vacant-ink)]',
  talks: 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--status-talks-ink)]',
  conflict: 'border-[var(--status-booked)] bg-[var(--status-booked-soft)] text-[var(--status-booked-ink)]',
  invalid: 'border-[var(--line-strong)] bg-[var(--bg-sunken)] text-[var(--text-default)]',
};

/**
 * The booking slip: a live preview of what the register entry will become on the calendar.
 * On laptops it is sized to be seen whole in one look, with the Save button pinned under it.
 * The handwritten caption sits outside the slip, above it.
 */
export function BookingSlip({
  eventName, phase, no, startDate, endDate, guests, venue, landmark, host, phone, languages, availability, problem, canSave,
}: {
  eventName: string;
  phase: BookingPhase;
  no: string;
  startDate: string;
  endDate: string;
  guests: number;
  venue: string;
  landmark: string;
  host: string;
  phone: string;
  languages: string[];
  availability: Availability;
  problem: string | null;
  canSave: boolean;
}) {
  const reduce = useReducedMotion();
  const kind = eventKind(eventName);
  const datesOk = !!startDate && !!endDate && endDate >= startDate;
  const days = datesOk ? dayCount(startDate, endDate) : 0;
  const Tone = availability.tone === 'open' ? CheckCircle2 : AlertTriangle;

  return (
    <div className="lg:sticky lg:top-24 lg:flex lg:max-h-[calc(100dvh-7rem)] lg:min-h-0 lg:flex-col">
      {/* On laptops the caption hangs above the slip's edge so the slip and the register start on one line */}
      <p className="mb-2 px-1 font-display text-lg italic leading-none text-[var(--signal)] lg:absolute lg:-top-8 lg:left-1 lg:mb-0 lg:whitespace-nowrap">Booking slip, filled as you write</p>

      <motion.aside
        aria-label="Booking slip"
        initial={reduce ? false : { clipPath: 'inset(0 0 100% 0)' }}
        animate={{ clipPath: 'inset(0 0 0% 0)' }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="paper-ticket rounded-t-2xl lg:flex lg:min-h-0 lg:flex-1 lg:flex-col"
      >
        <div className="scrollbar-none px-5 pb-3 pt-4 lg:min-h-0 lg:flex-1 lg:overflow-y-auto">
          {/* The occasion's full image, uncropped. On short screens it gets smaller but never disappears */}
          <div className="flex h-40 items-center justify-center overflow-hidden rounded-2xl bg-white shadow-[var(--shadow-1)] sm:h-44 lg:h-[clamp(72px,13vh,156px)]">
            <EventGlyph name={eventName} className="h-full w-full object-contain p-1.5 text-[var(--brand)]" />
          </div>

          <div className="mt-3 flex items-center gap-3">
            <Stamp phase={phase} />
            <span className="font-mono text-sm font-semibold text-[var(--text-muted)]">Booking #{no}</span>
          </div>
          <h3 className="mt-2 font-display text-xl font-semibold leading-tight tracking-tight text-[var(--text-strong)]">{eventName}</h3>
          <p className="mt-0.5 text-[15px] text-[var(--text-muted)]">
            {kind.label}
            {datesOk ? `, ${formatRange(startDate, endDate)}, ${plural(days, 'day')}` : ', dates to be chosen'}
          </p>

          <dl className="mt-3 space-y-2 text-[15px] leading-snug text-[var(--text-default)]">
            <div className="flex items-center gap-3">
              <dt><Users aria-label="Guests" className="h-5 w-5 text-[var(--text-muted)]" /></dt>
              <dd>
                <span className="font-bold text-[var(--text-strong)]">{guests.toLocaleString('en-IN')}</span> guests
                <span className="text-[var(--text-muted)]">, {languages.join(', ')}</span>
              </dd>
            </div>
            <div className="flex items-start gap-3">
              <dt><MapPin aria-label="Venue" className="mt-0.5 h-5 w-5 text-[var(--text-muted)]" /></dt>
              <dd className="min-w-0">
                {venue.trim() || <span className="text-[var(--text-muted)]">Venue address</span>}
                {landmark.trim() && <span className="block text-[var(--text-muted)]">{landmark.trim()}</span>}
              </dd>
            </div>
            <div className="flex items-center gap-3">
              <dt><Phone aria-label="Host phone" className="h-5 w-5 text-[var(--text-muted)]" /></dt>
              <dd className="min-w-0">
                <span className="font-bold text-[var(--text-strong)]">{host.trim() || 'Host name'}</span>
                {phone && <span className="ml-2 font-mono">+91 {phone}</span>}
              </dd>
            </div>
          </dl>
        </div>

        <div className="border-t-2 border-dashed border-[var(--line-default)] px-5 pb-7 pt-3 lg:flex-shrink-0">
          <p role="status" className={`mb-3 flex items-start gap-2.5 rounded-xl border-2 p-3 text-[15px] font-semibold leading-snug ${TONE[availability.tone]}`}>
            <Tone aria-hidden className="mt-0.5 h-5 w-5 flex-shrink-0" />
            <span>{availability.text}</span>
          </p>
          {problem && availability.tone !== 'conflict' && (
            <p role="alert" className="mb-3 flex items-start gap-2.5 rounded-xl border-2 border-[var(--status-talks)] bg-[var(--status-talks-soft)] p-3 text-[15px] font-semibold leading-snug text-[var(--status-talks-ink)]">
              <AlertTriangle aria-hidden className="mt-0.5 h-5 w-5 flex-shrink-0" />
              <span>{problem}</span>
            </p>
          )}
          <button
            type="submit"
            disabled={!canSave}
            onMouseDown={() => canSave && soundEngine.playClick()}
            className="inline-flex min-h-[60px] w-full items-center justify-center gap-3 rounded-xl bg-[var(--brand)] px-5 text-lg font-semibold text-white shadow-[var(--shadow-2)] transition-[background-color,transform,box-shadow] hover:bg-[var(--brand-strong)] hover:shadow-[var(--shadow-3)] active:translate-y-px active:shadow-[var(--shadow-1)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ClipboardCheck aria-hidden className="h-7 w-7" />
            {canSave ? 'Save booking' : 'Dates already booked'}
          </button>
        </div>
      </motion.aside>
    </div>
  );
}
