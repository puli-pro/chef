'use client';

import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight, CalendarSearch, ChevronDown, ClipboardList, MapPin, Phone, Plus, Route, UtensilsCrossed, Users, X,
} from 'lucide-react';
import type { BookingPhase, CateringEvent } from '@/types/catering';
import { Stamp } from './calendar-visuals';
import { EventGlyph, eventKind } from './event-visuals';
import { MapsIcon, WhatsAppIcon } from './brand-icons';
import {
  MONTH_NAMES, addDays, dayCount, dayRelative, formatRange, longDate, parts, plural, relativeTiming, weekdayOf,
} from './calendar-dates';

const ACTIVE: BookingPhase[] = ['in_talks', 'finalized'];

const LANGUAGES: Record<string, string> = {
  hi: 'Hindi', gu: 'Gujarati', te: 'Telugu', ta: 'Tamil', mr: 'Marathi', en: 'English',
};
const SERVICE: Record<string, string> = {
  buffet_self_service: 'Buffet, self service',
  plated_thali: 'Plated thali',
  live_food_counters: 'Live food counters',
};
const WEEKDAY_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export interface DayPanelProps {
  today: string | null;
  /** The day the user clicked (Month view). */
  focusDay: string | null;
  selStart: string | null;
  selEnd: string | null;
  /** A booking opened from the Schedule: the ticket shows it directly. */
  eventFocus?: CateringEvent | null;
  events: CateringEvent[];
  /** Set when the selected range overlaps a finalized booking. */
  conflict: CateringEvent | null;
  onStartIntake: () => void;
  onClear: () => void;
  onPlanner: (id: string) => void;
  onRoute: (id: string) => void;
  /** Offered when the ticket was opened from the Schedule. */
  onShowOnCalendar?: (evt: CateringEvent) => void;
  /** Closes the panel (the ✕ button). */
  onClose: () => void;
  /** Phone sheet: start with the intake details collapsed so the board stays visible. */
  compact?: boolean;
}

// Every action is a real button: filled for the main two, bordered with a soft fill for the rest.
const btnPrimary =
  'min-h-[56px] inline-flex items-center justify-center gap-2.5 rounded-xl bg-[var(--brand)] px-4 text-base font-semibold text-white shadow-[var(--shadow-2)] transition-[background-color,transform,box-shadow] hover:bg-[var(--brand-strong)] hover:shadow-[var(--shadow-3)] active:translate-y-px active:shadow-[var(--shadow-1)] disabled:cursor-not-allowed disabled:opacity-50';
const btnSecondary =
  'min-h-[56px] inline-flex items-center justify-center gap-2.5 rounded-xl border-2 border-[var(--brand)] bg-[var(--bg-raised)] px-4 text-base font-semibold text-[var(--brand)] shadow-[var(--shadow-1)] transition-[background-color,transform] hover:bg-[var(--brand-soft)] active:translate-y-px';
const btnSoft =
  'min-h-[60px] inline-flex items-center justify-center gap-2 rounded-xl border-2 px-3 text-sm font-semibold shadow-[var(--shadow-1)] transition-[filter,transform] hover:brightness-95 active:translate-y-px';
// Each action has its own colour
const toneCall = 'border-[var(--brand)] bg-[color-mix(in_srgb,var(--brand)_18%,var(--bg-raised))] text-[var(--brand-strong)]';
const toneWhatsApp = 'border-[var(--whatsapp)] bg-[var(--whatsapp-soft)] text-[var(--whatsapp-ink)]';
const tonePlanner = 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--status-talks-ink)]';
const toneRoute = 'border-[var(--signal)] bg-[var(--signal-soft)] text-[var(--status-booked-ink)]';
const toneCalendar = 'border-[var(--brand)] bg-[var(--brand-soft)] text-[var(--brand-strong)]';
const dashed = 'border-t-2 border-dashed border-[var(--line-default)]';

export function directionsUrl(evt: CateringEvent) {
  const q = [evt.venueAddress, evt.venueLandmark].filter(Boolean).join(' ');
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(q)}`;
}
export const phoneDigits = (phone: string) => phone.replace(/\D/g, '');

function BookingCard({
  evt, no, defaultOpen, onPlanner, onRoute, onShowOnCalendar,
}: {
  evt: CateringEvent;
  no: string;
  defaultOpen: boolean;
  onPlanner: (id: string) => void;
  onRoute: (id: string) => void;
  onShowOnCalendar?: (evt: CateringEvent) => void;
}) {
  const [intakeOpen, setIntakeOpen] = useState(defaultOpen);
  const kind = eventKind(evt.eventName);
  const days = dayCount(evt.startDate, evt.endDate);
  const langs = evt.customer.preferredLanguages.map((l) => LANGUAGES[l] ?? l).join(', ');

  return (
    <article aria-label={evt.eventName}>
      {/* The event's full image, uncropped */}
      <div className="mb-4 flex h-36 items-center justify-center sm:h-56 overflow-hidden rounded-2xl bg-white shadow-[var(--shadow-1)]">
        <EventGlyph name={evt.eventName} className="h-full w-full object-contain p-2 text-[var(--brand)]" />
      </div>

      {/* Status stamp, with the booking number to its right */}
      <div className="flex items-center gap-3">
        <Stamp phase={evt.bookingPhase} />
        <span className="font-mono text-sm font-semibold text-[var(--text-muted)]">Booking #{no}</span>
      </div>

      <h4 className="mt-3 font-display text-2xl font-semibold leading-tight tracking-tight text-[var(--text-strong)]">
        {evt.eventName}
      </h4>
      <p className="mt-1 text-sm text-[var(--text-muted)]">
        {kind.label}, {formatRange(evt.startDate, evt.endDate)}
        {days > 1 ? `, ${plural(days, 'day')}` : ''}
      </p>

      <dl className="mt-4 space-y-2.5 text-sm text-[var(--text-default)]">
        <div className="flex items-center gap-3">
          <dt><Users aria-label="Guests" className="h-4 w-4 text-[var(--text-muted)]" /></dt>
          <dd><span className="font-semibold text-[var(--text-strong)]">{evt.totalGuestCount.toLocaleString('en-IN')}</span> guests</dd>
        </div>
        {evt.venueAddress && (
          <div className="flex items-start gap-3">
            <dt><MapPin aria-label="Venue" className="mt-0.5 h-4 w-4 text-[var(--text-muted)]" /></dt>
            <dd>
              {evt.venueAddress}
              {evt.venueLandmark && <span className="block text-[var(--text-muted)]">Landmark: {evt.venueLandmark}</span>}
            </dd>
          </div>
        )}
      </dl>

      {/* Actions */}
      <div className={`mt-4 pt-4 ${dashed}`}>
        <div className="grid grid-cols-2 gap-2">
          <a href={directionsUrl(evt)} target="_blank" rel="noopener noreferrer" className={btnPrimary}>
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white"><MapsIcon className="h-8 w-8" /></span>
            Directions
          </a>
          <button type="button" aria-expanded={intakeOpen} onClick={() => setIntakeOpen((o) => !o)} className={btnSecondary}>
            <ClipboardList aria-hidden className="h-7 w-7" />
            Intake
            <ChevronDown aria-hidden className={`h-4 w-4 transition-transform duration-200 ${intakeOpen ? 'rotate-180' : ''}`} />
          </button>
        </div>

        {intakeOpen && (
          <div className="mt-4 rounded-xl bg-[var(--bg-sunken)] p-4 text-sm">
            <h5 className="font-display text-base font-semibold text-[var(--text-strong)]">Intake details</h5>
            <dl className="mt-2 grid grid-cols-[auto_1fr] items-baseline gap-x-4 gap-y-2 text-base">
              <dt className="font-semibold text-[var(--signal)]">Host</dt>
              <dd className="font-semibold text-[var(--text-strong)]">{evt.customer.fullName}</dd>
              <dt className="font-semibold text-[var(--signal)]">Phone</dt>
              <dd className="font-mono font-semibold text-[var(--text-strong)]">{evt.customer.phoneNumber}</dd>
              {evt.customer.alternatePhone && (
                <>
                  <dt className="font-semibold text-[var(--signal)]">Alternate</dt>
                  <dd className="font-mono font-semibold text-[var(--text-strong)]">{evt.customer.alternatePhone}</dd>
                </>
              )}
              <dt className="font-semibold text-[var(--signal)]">Languages</dt>
              <dd className="font-semibold text-[var(--text-strong)]">{langs}</dd>
              <dt className="font-semibold text-[var(--signal)]">Service</dt>
              <dd className="font-semibold text-[var(--text-strong)]">{SERVICE[evt.serviceMode] ?? evt.serviceMode}</dd>
            </dl>
          </div>
        )}

        <div className="mt-2 grid grid-cols-2 gap-2">
          <a href={`tel:${evt.customer.phoneNumber}`} className={`${btnSoft} ${toneCall}`}>
            <Phone aria-hidden className="h-7 w-7" /> Call host
          </a>
          <a href={`https://wa.me/${phoneDigits(evt.customer.phoneNumber)}`} target="_blank" rel="noopener noreferrer" className={`${btnSoft} ${toneWhatsApp}`}>
            <WhatsAppIcon className="h-8 w-8" /> WhatsApp
          </a>
          <button type="button" onClick={() => onPlanner(evt.id)} className={`${btnSoft} ${tonePlanner}`}>
            <UtensilsCrossed aria-hidden className="h-7 w-7" /> Menu planner
          </button>
          <button type="button" onClick={() => onRoute(evt.id)} className={`${btnSoft} ${toneRoute}`}>
            <Route aria-hidden className="h-7 w-7" /> Route pass
          </button>
          {onShowOnCalendar && (
            <button type="button" onClick={() => onShowOnCalendar(evt)} className={`${btnSoft} ${toneCalendar} col-span-2`}>
              <CalendarSearch aria-hidden className="h-7 w-7" /> Show on calendar
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

export function DayPanel(p: DayPanelProps) {
  const reduce = useReducedMotion();
  const active = p.events.filter((e) => ACTIVE.includes(e.bookingPhase));
  const ordered = [...p.events].sort((a, b) => a.startDate.localeCompare(b.startDate));
  const ev = p.eventFocus ?? null;
  const range = !ev && p.selStart && p.selEnd ? { start: p.selStart, end: p.selEnd } : null;
  const day = ev ? ev.startDate : range ? null : (p.focusDay ?? p.selStart);
  const dayEvents = ev ? [ev] : day ? active.filter((e) => day >= e.startDate && day <= e.endDate) : [];
  const isPast = !ev && !!day && !!p.today && day < p.today && dayEvents.length === 0;
  const picking = !ev && !!p.selStart && !p.selEnd;

  const headerDate = range ? range.start : day;
  const hp = headerDate ? parts(headerDate) : null;
  const weekdayIdx = headerDate ? WEEKDAY_LONG.findIndex((w) => w.startsWith(weekdayOf(headerDate))) : 0;
  const numberOf = (id: string) => String(ordered.findIndex((e) => e.id === id) + 1).padStart(3, '0');

  // Context for a vacant day: how long the free window is and what is on either side
  let freeText = '';
  if (day && !ev && dayEvents.length === 0 && !isPast) {
    const before = active.filter((e) => e.endDate < day).sort((a, b) => b.endDate.localeCompare(a.endDate))[0];
    const after = active.filter((e) => e.startDate > day).sort((a, b) => a.startDate.localeCompare(b.startDate))[0];
    const freeFrom = before ? addDays(before.endDate, 1) : null;
    const freeTo = after ? addDays(after.startDate, -1) : null;
    if (freeFrom && freeTo) freeText = `Free ${formatRange(freeFrom, freeTo)}, ${plural(dayCount(freeFrom, freeTo), 'day')} between ${before.eventName} and ${after.eventName}.`;
    else if (freeTo) freeText = `Free until ${formatRange(freeTo, freeTo)}. ${after!.eventName} starts after.`;
    else if (freeFrom) freeText = `Free since ${formatRange(freeFrom, freeFrom)}. Nothing is booked after this date.`;
    else freeText = 'Nothing else is booked around this date.';
  }

  const kicker = range
    ? 'New booking'
    : dayEvents.length === 1
      ? eventKind(dayEvents[0].eventName).label
      : dayEvents.length > 1
        ? `${dayEvents.length} bookings`
        : isPast ? 'Past date' : 'Open date';

  let title = '';
  let sub = '';
  if (hp && headerDate) {
    if (range) { title = formatRange(range.start, range.end); sub = plural(dayCount(range.start, range.end), 'day'); }
    else if (ev) {
      title = formatRange(ev.startDate, ev.endDate);
      const n = dayCount(ev.startDate, ev.endDate);
      sub = `${plural(n, 'day')}${p.today ? `, ${relativeTiming(ev.startDate, ev.endDate, p.today).toLowerCase()}` : ''}`;
    } else {
      title = `${WEEKDAY_LONG[weekdayIdx]}, ${MONTH_NAMES[hp.m]}`;
      sub = `${hp.y}${p.today ? `, ${dayRelative(headerDate, p.today).toLowerCase()}` : ''}`;
    }
  }

  return (
    <motion.div
      // The ticket prints in from the top, like the order slip on the benchmark
      initial={reduce ? false : { clipPath: 'inset(0 0 100% 0)' }}
      animate={{ clipPath: 'inset(0 0 0% 0)' }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="paper-ticket rounded-t-2xl"
    >
      {/* Header */}
      <div className="flex items-start gap-4 px-5 pb-4 pt-4">
        {hp && headerDate && (
          <>
            <p className="font-display text-[64px] font-bold leading-[0.9] tracking-[-0.04em] tabular-nums text-[var(--text-strong)]">{hp.d}</p>
            <div className="min-w-0 flex-1 pt-1">
              <p className="text-sm font-semibold text-[var(--brand)]">{kicker}</p>
              <h3 className="mt-0.5 font-display text-xl font-semibold leading-tight tracking-tight text-[var(--text-strong)]">{title}</h3>
              <p className="mt-0.5 text-sm text-[var(--text-muted)]">{sub}</p>
            </div>
          </>
        )}
        <button type="button" onClick={p.onClose} aria-label="Close details"
          className="-mr-2 -mt-1 flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl border border-transparent text-[var(--text-muted)] transition-colors hover:border-[var(--line-default)] hover:bg-[var(--bg-sunken)] hover:text-[var(--text-strong)] active:bg-[var(--brand-soft)]">
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className={`space-y-4 px-5 pb-6 pt-4 ${dashed}`}>
        {/* A range was chosen */}
        {range && (
          <>
            {p.conflict ? (
              <p role="alert" className="font-semibold text-[var(--status-booked-ink)]">
                {p.conflict.eventName} is already finalized on {formatRange(p.conflict.startDate, p.conflict.endDate)}. Choose different dates.
              </p>
            ) : (
              <p className="font-semibold text-[var(--status-vacant-ink)]">All {plural(dayCount(range.start, range.end), 'day')} are vacant.</p>
            )}
            <div className="grid grid-cols-[1fr_auto] gap-2">
              <button type="button" disabled={!!p.conflict} onClick={p.onStartIntake} className={btnPrimary}>
                {p.conflict ? 'Dates already booked' : <>Start intake <ArrowRight aria-hidden className="h-5 w-5" /></>}
              </button>
              <button type="button" onClick={p.onClear} className={`${btnSecondary} px-5`}>Clear</button>
            </div>
          </>
        )}

        {/* One vacant day */}
        {!range && !ev && day && dayEvents.length === 0 && !isPast && (
          <>
            <p className="font-semibold text-[var(--status-vacant-ink)]">{longDate(day)} is vacant.</p>
            <p className="text-sm leading-relaxed text-[var(--text-default)]">{freeText}</p>
            {picking && (
              <p className="flex items-start gap-2 text-sm text-[var(--text-muted)]">
                <Plus aria-hidden className="mt-0.5 h-4 w-4 flex-shrink-0" />
                Tap another day to book more than one day.
              </p>
            )}
            <div className={`grid gap-2 ${picking ? 'grid-cols-[1fr_auto]' : ''}`}>
              <button type="button" onClick={p.onStartIntake} className={btnPrimary}>
                Start intake <ArrowRight aria-hidden className="h-5 w-5" />
              </button>
              {picking && <button type="button" onClick={p.onClear} className={`${btnSecondary} px-5`}>Clear</button>}
            </div>
          </>
        )}

        {/* A past vacant day */}
        {!range && !ev && day && isPast && (
          <p className="text-sm leading-relaxed text-[var(--text-muted)]">{longDate(day)} has passed with no booking. Pick a later date to start a booking.</p>
        )}

        {/* Bookings on the chosen day, or the booking chosen in the Schedule */}
        {!range && dayEvents.length > 0 &&
          dayEvents.map((evt, i) => (
            <div key={evt.id} className={i > 0 ? `pt-4 ${dashed}` : ''}>
              <BookingCard
                evt={evt}
                no={numberOf(evt.id)}
                defaultOpen={dayEvents.length === 1 && !p.compact}
                onPlanner={p.onPlanner}
                onRoute={p.onRoute}
                onShowOnCalendar={p.onShowOnCalendar}
              />
            </div>
          ))}
      </div>
    </motion.div>
  );
}
