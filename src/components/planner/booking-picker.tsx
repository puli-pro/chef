'use client';

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Calendar, Check, ChevronDown, Users } from 'lucide-react';
import type { CateringEvent } from '@/types/catering';
import { EventGlyph, eventKind } from '@/components/calendar/event-visuals';
import { PHASE_LABEL, StatusMark } from '@/components/calendar/calendar-status';
import { formatRange } from '@/components/calendar/calendar-dates';
import { soundEngine } from '@/lib/sound';

interface BookingPickerProps {
  events: CateringEvent[];
  currentEvent: CateringEvent | undefined;
  onSelect: (eventId: string) => void;
}

/**
 * Tactile booking switcher modelled on Chef Calendar's MonthYearPicker:
 * displays Event Type + Customer Name in Fraunces display/italic pairing,
 * opening a popover grouped by Event Types with Customer cards underneath.
 */
export function BookingPicker({ events, currentEvent, onSelect }: BookingPickerProps) {
  const [open, setOpen] = useState(false);
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const reduce = useReducedMotion();
  const dialogId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);

  const close = useCallback(() => {
    setOpen(false);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        close();
        triggerRef.current?.focus();
      }
    };
    const onDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (
        boxRef.current &&
        !boxRef.current.contains(target) &&
        !triggerRef.current?.contains(target)
      ) {
        close();
      }
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onDown);
    };
  }, [open, close]);

  const typeGroups = useMemo(() => {
    const map = new Map<string, { label: string; sampleName: string; count: number }>();
    for (const evt of events) {
      const kind = eventKind(evt.eventName);
      const existing = map.get(kind.label);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(kind.label, { label: kind.label, sampleName: evt.eventName, count: 1 });
      }
    }
    return Array.from(map.values());
  }, [events]);

  const filteredEvents = useMemo(() => {
    if (typeFilter === 'ALL') return events;
    return events.filter((evt) => eventKind(evt.eventName).label === typeFilter);
  }, [events, typeFilter]);

  if (!currentEvent) return null;

  const currentKind = eventKind(currentEvent.eventName);

  const handleToggle = () => {
    soundEngine.playClick();
    setOpen((prev) => {
      if (!prev) setTypeFilter('ALL');
      return !prev;
    });
  };

  const handleChoose = (eventId: string) => {
    soundEngine.playClick();
    onSelect(eventId);
    setOpen(false);
    triggerRef.current?.focus();
  };

  return (
    <div className="relative w-full sm:w-auto sm:min-w-[310px]">
      <span id={`${dialogId}-label`} className="sr-only">
        Selected booking
      </span>
      <button
        ref={triggerRef}
        id="planner-event-select"
        type="button"
        data-booking-picker-trigger
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? dialogId : undefined}
        aria-labelledby={`${dialogId}-label ${dialogId}-value`}
        onClick={handleToggle}
        className="group flex min-h-[60px] w-full items-center justify-between gap-3 rounded-2xl border-2 border-[var(--line-default)] bg-[var(--bg-raised)] px-3 py-2 text-left shadow-[var(--shadow-1)] transition-colors hover:border-[var(--brand-mid)] hover:bg-[var(--bg-sunken)] active:bg-[var(--brand-soft)]"
      >
        <span className="flex min-w-0 items-center gap-3">
          <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[var(--line-subtle)] bg-white shadow-[var(--shadow-1)]">
            <EventGlyph
              name={currentEvent.eventName}
              className="h-full w-full text-[var(--brand)]"
            />
          </span>
          <span id={`${dialogId}-value`} className="min-w-0">
            <span className="block truncate font-display text-xl font-bold leading-tight tracking-[-0.02em] text-[var(--text-strong)] sm:text-[22px]">
              {currentKind.label}{' '}
              <em className="font-semibold italic text-[var(--signal)]">
                {currentEvent.customer.fullName}
              </em>
            </span>
            <span className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-medium text-[var(--text-muted)]">
              <StatusMark phase={currentEvent.bookingPhase} />
              <span className="truncate font-semibold text-[var(--text-default)]">
                {currentEvent.eventName}
              </span>
              <span aria-hidden>·</span>
              <span className="tabular-nums whitespace-nowrap">
                {formatRange(currentEvent.startDate, currentEvent.endDate)}
              </span>
            </span>
          </span>
        </span>

        <span
          aria-hidden
          className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-[var(--bg-sunken)] text-[var(--text-muted)] transition-colors group-hover:bg-[var(--brand-soft)] group-hover:text-[var(--brand)]"
        >
          <ChevronDown
            className={`h-4 w-4 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
          />
        </span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            ref={boxRef}
            id={dialogId}
            role="dialog"
            aria-label="Choose booking by event type and customer"
            initial={reduce ? false : { opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? undefined : { opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            style={{ originY: 0, originX: 1 }}
            className="absolute right-0 top-full z-50 mt-2 w-full min-w-[300px] rounded-2xl border-2 border-[var(--line-default)] bg-[var(--bg-raised)] p-3.5 shadow-[var(--shadow-3)] sm:w-[25rem]"
          >
            {/* Top section: Event Types */}
            <div>
              <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)]">
                Event type
              </p>
              <div role="group" aria-label="Filter bookings by event type" className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  aria-pressed={typeFilter === 'ALL'}
                  onClick={() => {
                    soundEngine.playClick();
                    setTypeFilter('ALL');
                  }}
                  className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border-2 px-2.5 text-xs font-semibold transition-colors ${
                    typeFilter === 'ALL'
                      ? 'border-[var(--brand)] bg-[var(--brand)] text-white shadow-[var(--shadow-1)]'
                      : 'border-[var(--line-default)] bg-[var(--bg-surface)] text-[var(--text-strong)] hover:border-[var(--brand-mid)] hover:bg-[var(--brand-soft)]'
                  }`}
                >
                  <span>All</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold tabular-nums ${
                      typeFilter === 'ALL'
                        ? 'bg-white/20 text-white'
                        : 'bg-[var(--bg-sunken)] text-[var(--text-muted)]'
                    }`}
                  >
                    {events.length}
                  </span>
                </button>

                {typeGroups.map((group) => {
                  const active = typeFilter === group.label;
                  return (
                    <button
                      key={group.label}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        soundEngine.playClick();
                        setTypeFilter(group.label);
                      }}
                      className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border-2 px-2.5 text-xs font-semibold transition-colors ${
                        active
                          ? 'border-[var(--brand)] bg-[var(--brand)] text-white shadow-[var(--shadow-1)]'
                          : 'border-[var(--line-default)] bg-[var(--bg-surface)] text-[var(--text-strong)] hover:border-[var(--brand-mid)] hover:bg-[var(--brand-soft)]'
                      }`}
                    >
                      <span className="flex h-5 w-5 items-center justify-center overflow-hidden rounded-md bg-white p-0.5">
                        <EventGlyph
                          name={group.sampleName}
                          className="h-full w-full text-[var(--brand)]"
                        />
                      </span>
                      <span>{group.label}</span>
                      <span
                        className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold tabular-nums ${
                          active
                            ? 'bg-white/20 text-white'
                            : 'bg-[var(--bg-sunken)] text-[var(--text-muted)]'
                        }`}
                      >
                        {group.count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Bottom section: Customer & Booking List */}
            <div className="mt-3 border-t-2 border-dashed border-[var(--line-default)] pt-3">
              <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)]">
                Customer &amp; booking
              </p>
              <div className="max-h-[320px] space-y-2 overflow-y-auto pr-0.5">
                {filteredEvents.map((evt) => {
                  const selected = evt.id === currentEvent.id;
                  const kind = eventKind(evt.eventName);
                  return (
                    <button
                      key={evt.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => handleChoose(evt.id)}
                      className={`flex w-full items-center gap-3 rounded-xl border-2 px-3 py-2.5 text-left transition-colors ${
                        selected
                          ? 'border-[var(--brand)] bg-[var(--brand)] text-white shadow-[var(--shadow-1)]'
                          : 'border-[var(--line-default)] bg-[var(--bg-surface)] text-[var(--text-strong)] hover:border-[var(--brand-mid)] hover:bg-[var(--brand-soft)]'
                      }`}
                    >
                      <span className="flex h-12 w-12 flex-shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-0.5 shadow-[var(--shadow-1)]">
                        <EventGlyph
                          name={evt.eventName}
                          className="h-full w-full text-[var(--brand)]"
                        />
                      </span>

                      <span className="min-w-0 flex-1">
                        <span className="flex items-baseline justify-between gap-2">
                          <span className="truncate font-display text-base font-bold leading-snug">
                            {kind.label}{' '}
                            <em
                              className={`font-semibold italic ${
                                selected ? 'text-white/95' : 'text-[var(--signal)]'
                              }`}
                            >
                              {evt.customer.fullName}
                            </em>
                          </span>
                          {selected && <Check className="h-4 w-4 flex-shrink-0" aria-hidden />}
                        </span>

                        <span
                          className={`mt-0.5 block truncate text-xs font-semibold ${
                            selected ? 'text-white/90' : 'text-[var(--text-default)]'
                          }`}
                        >
                          {evt.eventName}
                        </span>

                        <span
                          className={`mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] tabular-nums ${
                            selected ? 'text-white/80' : 'text-[var(--text-muted)]'
                          }`}
                        >
                          <span className="inline-flex items-center gap-1 font-semibold">
                            <StatusMark
                              phase={evt.bookingPhase}
                              className={selected ? 'ring-1 ring-white/70' : ''}
                            />
                            {PHASE_LABEL[evt.bookingPhase]}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="h-3 w-3" aria-hidden />
                            {formatRange(evt.startDate, evt.endDate)}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Users className="h-3 w-3" aria-hidden />
                            {evt.totalGuestCount} guests
                          </span>
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
