'use client';

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CalendarSearch, ChevronDown, MapPin, Phone, Route, User, UtensilsCrossed, Users } from 'lucide-react';
import type { CateringEvent } from '@/types/catering';
import {
  PHASE_LABEL, StatusMark, dateTileClass, scheduleRowClass, scheduleStripeStyle, statusPillClass,
} from './calendar-status';
import { EventGlyph, eventKind } from './event-visuals';
import { Mark } from './calendar-visuals';
import { MapsIcon, WhatsAppIcon } from './brand-icons';
import { dayCount, formatRange, parts, plural, relativeTiming, weekdayOf } from './calendar-dates';
import { directionsUrl, phoneDigits } from './day-panel';

const LANGUAGES: Record<string, string> = { hi: 'Hindi', gu: 'Gujarati', te: 'Telugu', ta: 'Tamil', mr: 'Marathi', en: 'English' };
const SERVICE: Record<string, string> = {
  buffet_self_service: 'Buffet, self service',
  plated_thali: 'Plated thali',
  live_food_counters: 'Live food counters',
};

const quickBtn =
  'hidden h-14 w-14 items-center justify-center rounded-xl text-[var(--brand)] transition-transform duration-150 hover:scale-110 active:scale-95 sm:flex';
// Questions in kumkum, answers in strong ink
const label = 'font-semibold text-[var(--signal)]';
const value = 'font-semibold leading-snug text-[var(--text-strong)]';
const actBtn =
  'inline-flex min-h-[60px] items-center justify-center gap-2.5 rounded-xl border-2 px-4 text-base font-semibold shadow-[var(--shadow-1)] transition-[filter,transform] hover:brightness-95 active:translate-y-px';
// Each action has its own colour
const tone = {
  calendar: 'border-[var(--brand)] bg-[var(--brand-soft)] text-[var(--brand-strong)]',
  call: 'border-[var(--brand)] bg-[color-mix(in_srgb,var(--brand)_18%,var(--bg-raised))] text-[var(--brand-strong)]',
  whatsapp: 'border-[var(--whatsapp)] bg-[var(--whatsapp-soft)] text-[var(--whatsapp-ink)]',
  planner: 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--status-talks-ink)]',
  route: 'border-[var(--signal)] bg-[var(--signal-soft)] text-[var(--status-booked-ink)]',
};

/** One booking in the Schedule. The row expands in place to show intake details and actions. */
export function ScheduleRow({
  evt, today, query, onShowOnCalendar, onPlanner, onRoute,
}: {
  evt: CateringEvent;
  today: string | null;
  query: string;
  onShowOnCalendar: (evt: CateringEvent) => void;
  onPlanner: (id: string) => void;
  onRoute: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const sp = parts(evt.startDate);
  const rel = relativeTiming(evt.startDate, evt.endDate, today);
  const days = dayCount(evt.startDate, evt.endDate);
  const kind = eventKind(evt.eventName);
  const cancelled = evt.bookingPhase === 'cancelled';
  const venueShort = evt.venueAddress.split(',')[0];
  const panelId = `sched-${evt.id}`;

  return (
    <article
      aria-label={evt.eventName}
      className={`relative overflow-hidden rounded-2xl border-2 shadow-[var(--shadow-1)] transition-shadow duration-150 hover:shadow-[var(--shadow-2)] ${scheduleRowClass(evt.bookingPhase)}`}
    >
      <span aria-hidden className="absolute inset-y-0 left-0 w-2.5" style={scheduleStripeStyle(evt.bookingPhase)} />

      <div className="flex items-center gap-2 py-1.5 pl-6 pr-2">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((o) => !o)}
          className="group flex min-h-[84px] min-w-0 flex-1 items-center gap-4 rounded-xl text-left"
        >
          <span className={`flex h-14 w-14 flex-shrink-0 flex-col items-center justify-center rounded-xl leading-none ${dateTileClass(evt.bookingPhase)}`}>
            <span className="text-[11px] font-semibold opacity-85">{weekdayOf(evt.startDate)}</span>
            <span className="mt-0.5 font-display text-2xl font-semibold tabular-nums">{sp.d}</span>
          </span>

          <span className="min-w-0 flex-1">
            <span className={`flex items-center gap-2 font-display text-lg font-semibold leading-snug tracking-tight text-[var(--text-strong)] ${cancelled ? 'line-through' : ''}`}>
              <span className="flex h-16 w-16 flex-shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white shadow-[var(--shadow-1)]">
                <EventGlyph name={evt.eventName} className="h-full w-full text-[var(--brand)]" />
              </span>
              <span className="truncate"><Mark text={evt.eventName} query={query} /></span>
            </span>
            <span className="mt-0.5 block truncate text-sm text-[var(--text-muted)]">
              {kind.label}, {formatRange(evt.startDate, evt.endDate)}{days > 1 ? `, ${plural(days, 'day')}` : ''}
            </span>
            <span className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-[var(--text-default)]">
              <span className="inline-flex items-center gap-1.5"><Users aria-hidden className="h-3.5 w-3.5 text-[var(--text-muted)]" />{evt.totalGuestCount.toLocaleString('en-IN')}</span>
              {venueShort && <span className="inline-flex min-w-0 items-center gap-1.5"><MapPin aria-hidden className="h-3.5 w-3.5 flex-shrink-0 text-[var(--text-muted)]" /><span className="truncate">{venueShort}</span></span>}
              <span className="hidden items-center gap-1.5 md:inline-flex"><User aria-hidden className="h-3.5 w-3.5 text-[var(--text-muted)]" /><Mark text={evt.customer.fullName} query={query} /></span>
            </span>
          </span>

          <span className="flex flex-shrink-0 flex-col items-end gap-1.5">
            <span className={`inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-xs font-bold ${statusPillClass(evt.bookingPhase)}`}>
              <StatusMark phase={evt.bookingPhase} /> {PHASE_LABEL[evt.bookingPhase]}
            </span>
            {rel && <span className="text-xs font-semibold text-[var(--text-muted)]">{rel}</span>}
          </span>
        </button>

        {/* One-tap shortcuts */}
        <a href={directionsUrl(evt)} target="_blank" rel="noopener noreferrer" aria-label={`Directions to ${evt.eventName}`} title="Directions in Google Maps" className={quickBtn}>
          <MapsIcon className="h-12 w-12" />
        </a>
        <a href={`tel:${evt.customer.phoneNumber}`} aria-label={`Call ${evt.customer.fullName}`} title="Call host" className={`${quickBtn} lg:flex`}>
          <Phone aria-hidden strokeWidth={2.4} className="h-10 w-10" />
        </a>
        <a href={`https://wa.me/${phoneDigits(evt.customer.phoneNumber)}`} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp ${evt.customer.fullName}`} title="WhatsApp host" className={quickBtn}>
          <WhatsAppIcon className="h-12 w-12" />
        </a>
        <button
          type="button"
          aria-label={open ? 'Hide details' : 'Show details'}
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((o) => !o)}
          className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-sunken)] hover:text-[var(--text-strong)] active:bg-[var(--brand-soft)]"
        >
          <ChevronDown aria-hidden className={`h-5 w-5 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
        </button>
      </div>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={panelId}
            key="details"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="overflow-hidden"
          >
            <div className="ml-6 border-t-2 border-dashed border-[var(--line-default)] px-4 pb-4 pt-4 sm:pr-5">
              <div className="grid gap-6 md:grid-cols-2">
                <div>
                  <h4 className="font-display text-xl font-semibold text-[var(--text-strong)]">Intake details</h4>
                  <dl className="mt-3 grid grid-cols-[auto_1fr] items-baseline gap-x-5 gap-y-2.5 text-lg">
                    <dt className={label}>Host</dt>
                    <dd className={value}>{evt.customer.fullName}</dd>
                    <dt className={label}>Phone</dt>
                    <dd className={`${value} font-mono`}>{evt.customer.phoneNumber}</dd>
                    {evt.customer.alternatePhone && (
                      <>
                        <dt className={label}>Alternate</dt>
                        <dd className={`${value} font-mono`}>{evt.customer.alternatePhone}</dd>
                      </>
                    )}
                    <dt className={label}>Languages</dt>
                    <dd className={value}>{evt.customer.preferredLanguages.map((l) => LANGUAGES[l] ?? l).join(', ')}</dd>
                    <dt className={label}>Service</dt>
                    <dd className={value}>{SERVICE[evt.serviceMode] ?? evt.serviceMode}</dd>
                  </dl>
                </div>
                <div>
                  <h4 className="font-display text-xl font-semibold text-[var(--text-strong)]">Venue</h4>
                  <dl className="mt-3 grid grid-cols-[auto_1fr] items-baseline gap-x-5 gap-y-2.5 text-lg">
                    <dt className={label}>Address</dt>
                    <dd className={value}>{evt.venueAddress}</dd>
                    {evt.venueLandmark && (
                      <>
                        <dt className={label}>Landmark</dt>
                        <dd className={value}>{evt.venueLandmark}</dd>
                      </>
                    )}
                    {evt.macroRouteCorridor && (
                      <>
                        <dt className={label}>Route</dt>
                        <dd className={value}>{evt.macroRouteCorridor}</dd>
                      </>
                    )}
                  </dl>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                <a href={directionsUrl(evt)} target="_blank" rel="noopener noreferrer"
                  className="inline-flex min-h-[60px] items-center gap-2.5 rounded-xl bg-[var(--brand)] px-5 text-sm font-semibold text-white shadow-[var(--shadow-2)] transition-colors hover:bg-[var(--brand-strong)] active:translate-y-px">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white"><MapsIcon className="h-8 w-8" /></span> Directions
                </a>
                <button type="button" onClick={() => onShowOnCalendar(evt)} className={`${actBtn} ${tone.calendar}`}>
                  <CalendarSearch aria-hidden className="h-7 w-7" /> Show on calendar
                </button>
                <button type="button" onClick={() => onPlanner(evt.id)} className={`${actBtn} ${tone.planner}`}>
                  <UtensilsCrossed aria-hidden className="h-7 w-7" /> Menu planner
                </button>
                <button type="button" onClick={() => onRoute(evt.id)} className={`${actBtn} ${tone.route}`}>
                  <Route aria-hidden className="h-7 w-7" /> Route pass
                </button>
                <a href={`tel:${evt.customer.phoneNumber}`} className={`${actBtn} ${tone.call} lg:hidden`}>
                  <Phone aria-hidden className="h-7 w-7" /> Call
                </a>
                <a href={`https://wa.me/${phoneDigits(evt.customer.phoneNumber)}`} target="_blank" rel="noopener noreferrer" className={`${actBtn} ${tone.whatsapp} sm:hidden`}>
                  <WhatsAppIcon className="h-8 w-8" /> WhatsApp
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </article>
  );
}
