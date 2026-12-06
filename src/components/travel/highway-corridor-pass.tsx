'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, useReducedMotion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { useChefStore } from '@/stores/chef-store';
import { soundEngine } from '@/lib/sound';
import { BookingPicker } from '@/components/planner/booking-picker';
import { ScriptNote, Stamp } from '@/components/calendar/calendar-visuals';
import { EventGlyph } from '@/components/calendar/event-visuals';
import { MapsIcon, WhatsAppIcon } from '@/components/calendar/brand-icons';
import { formatRange } from '@/components/calendar/calendar-dates';
import { inputClass } from '@/components/intake/intake-field';
import { InteractiveRouteMap } from './interactive-route-map';
import { buildEventRoutePlan, fetchRoadGeometry } from './route-waypoints';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  MapPin,
  MessageSquare,
  Navigation,
  Pencil,
  Phone,
  Send,
  Users,
  X,
} from 'lucide-react';

export function HighwayCorridorPass() {
  const { events, activeEventId, setActiveEventId, updateEventLogistics } = useChefStore();
  const reduce = useReducedMotion();

  const currentEvent = events.find((e) => e.id === activeEventId) || events[0];
  const routePlan = useMemo(
    () => (currentEvent ? buildEventRoutePlan(currentEvent) : null),
    [currentEvent],
  );

  const [roadCoords, setRoadCoords] = useState<[number, number][]>(
    () => routePlan?.fallbackPath ?? [],
  );
  const [distanceKm, setDistanceKm] = useState<number>(routePlan?.approxKm ?? 40);
  const [durationMin, setDurationMin] = useState<number | undefined>(undefined);
  const [isLiveRoad, setIsLiveRoad] = useState(false);

  const [editingNotes, setEditingNotes] = useState(false);
  const [copiedPass, setCopiedPass] = useState(false);
  const [showDriverModal, setShowDriverModal] = useState(false);
  const [driverDispatched, setDriverDispatched] = useState(false);
  const [isDispatching, setIsDispatching] = useState(false);

  // Fetch real drivable OSRM highway geometry whenever the booking route stops change
  useEffect(() => {
    if (!routePlan) return;
    setRoadCoords(routePlan.fallbackPath);
    setDistanceKm(routePlan.approxKm);
    setDurationMin(undefined);
    setIsLiveRoad(false);

    const controller = new AbortController();
    fetchRoadGeometry(routePlan.stops, controller.signal).then((res) => {
      if (controller.signal.aborted) return;
      setRoadCoords(res.coordinates);
      if (res.distanceKm) setDistanceKm(res.distanceKm);
      setDurationMin(res.durationMin);
      setIsLiveRoad(res.isLiveRoad);
    });

    return () => controller.abort();
  }, [routePlan]);

  if (!currentEvent || !routePlan) return null;

  const destinationQuery = encodeURIComponent(
    `${currentEvent.venueAddress} ${currentEvent.venueLandmark || ''}`.trim(),
  );
  const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${destinationQuery}`;

  const intermediatePlaces = routePlan.stops
    .filter((s) => s.kind === 'waypoint' || s.kind === 'bypass')
    .map((s) => s.name)
    .join(' -> ');

  const driverMessage = [
    `*CHEF-OS #TR-48H ROUTE PASS*`,
    `Event: *${currentEvent.eventName}* (${currentEvent.totalGuestCount} pax)`,
    `Date: ${currentEvent.startDate} (Report by 5:30 AM)`,
    ``,
    `*Highway Corridor:* ${currentEvent.macroRouteCorridor?.trim() || routePlan.corridorName}`,
    intermediatePlaces ? `*Places on Route:* ${intermediatePlaces}` : '',
    `*Bypass Rule:* ${currentEvent.bypassTown?.trim() || 'Avoid interior village shortcut roads'}`,
    `*Venue:* ${currentEvent.venueAddress}`,
    currentEvent.venueLandmark?.trim() ? `*Landmark:* ${currentEvent.venueLandmark.trim()}` : '',
    `*Host:* ${currentEvent.customer.fullName} (${currentEvent.customer.phoneNumber})`,
    ``,
    `Open in Google Maps:`,
    googleMapsUrl,
  ]
    .filter(Boolean)
    .join('\n');

  const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(driverMessage)}`;

  const handleCopyPass = async () => {
    soundEngine.playClick();
    try {
      await navigator.clipboard.writeText(driverMessage);
      setCopiedPass(true);
      setTimeout(() => setCopiedPass(false), 2000);
    } catch {
      setShowDriverModal(true);
    }
  };

  const handleConfirmDriverDispatch = () => {
    soundEngine.playClick();
    setIsDispatching(true);
    setTimeout(() => {
      setIsDispatching(false);
      setDriverDispatched(true);
      soundEngine.playBrassChime();
      try {
        confetti({ particleCount: 70, spread: 55, origin: { y: 0.7 } });
      } catch {}
    }, 800);
  };

  return (
    <div className="sm:-mx-2 lg:-mx-4 xl:-mx-8">
      {/* Header matching Menu & Live KOT */}
      <header className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 px-1 pb-4 pt-0 sm:px-0 lg:pb-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1.5">
            <h2 className="m-0 font-display text-[40px] font-bold leading-[1.1] tracking-[-0.03em] text-[var(--text-strong)] sm:text-[48px]">
              Chef <em className="font-semibold italic text-[var(--signal)]">route</em> map
            </h2>
            <ScriptNote className="text-xl leading-none sm:text-[22px]" tilt={-1.5}>
              live road &amp; places along the way
            </ScriptNote>
          </div>
          <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-base leading-snug text-[var(--text-default)]">
            <span>
              Host: <strong className="text-[var(--text-strong)]">{currentEvent.customer.fullName}</strong>
            </span>
            <span className="inline-flex items-center gap-1.5 text-[var(--text-muted)]">
              <Calendar className="h-4 w-4" aria-hidden />
              {formatRange(currentEvent.startDate, currentEvent.endDate)}
            </span>
            <span className="inline-flex items-center gap-1.5 text-[var(--text-muted)]">
              <Users className="h-4 w-4" aria-hidden />
              <strong className="text-[var(--text-strong)]">{currentEvent.totalGuestCount}</strong> guests
            </span>
          </p>
        </div>

        <BookingPicker
          events={events}
          currentEvent={currentEvent}
          onSelect={(id) => {
            setDriverDispatched(false);
            setEditingNotes(false);
            setActiveEventId(id);
          }}
        />
      </header>

      {/* Main Two-Column Map & Dispatch Ticket Layout */}
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,1fr)_clamp(350px,28vw,440px)] lg:pt-8">
        {/* LEFT COLUMN: Single Clean Frame — Map flush on top, Controls & Main Areas below */}
        <section
          aria-label="Interactive highway route map"
          className="overflow-hidden rounded-2xl border border-[var(--line-default)] bg-[var(--bg-surface)] shadow-[var(--shadow-2)]"
        >
          <InteractiveRouteMap
            eventId={currentEvent.id}
            corridorLabel={currentEvent.macroRouteCorridor?.trim() || routePlan.corridorName}
            stops={routePlan.stops}
            coordinates={roadCoords}
            isLiveRoad={isLiveRoad}
            distanceKm={distanceKm}
            durationMin={durationMin}
          />
        </section>

        {/* RIGHT COLUMN: Sticky Concise Route Pass Ticket */}
        <div className="lg:sticky lg:top-24 lg:flex lg:max-h-[calc(100dvh-7rem)] lg:min-h-0 lg:flex-col">
          <p className="mb-2 px-1 font-display text-lg italic leading-none text-[var(--signal)] lg:absolute lg:-top-8 lg:left-1 lg:mb-0 lg:whitespace-nowrap">
            Driver route pass, 48h prior
          </p>

          <motion.aside
            aria-label="Driver route dispatch ticket"
            initial={reduce ? false : { clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="paper-ticket rounded-t-2xl lg:flex lg:min-h-0 lg:flex-1 lg:flex-col"
          >
            {/* Ticket Top Header */}
            <div className="border-b-2 border-dashed border-[var(--line-default)] px-5 pb-4 pt-4 lg:flex-shrink-0">
              <div className="flex items-center justify-between gap-2">
                <Stamp phase={currentEvent.bookingPhase} />
                <span className="rounded-full border border-[var(--line-default)] bg-[var(--bg-sunken)] px-2.5 py-0.5 font-mono text-xs font-bold text-[var(--text-muted)]">
                  {distanceKm} km{durationMin ? ` · ${durationMin}m` : ''}
                </span>
              </div>

              <div className="mt-3 flex items-center gap-3">
                <span className="flex h-12 w-12 flex-shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[var(--line-subtle)] bg-white shadow-[var(--shadow-1)]">
                  <EventGlyph
                    name={currentEvent.eventName}
                    className="h-full w-full text-[var(--brand)]"
                  />
                </span>
                <div className="min-w-0">
                  <h3 className="truncate font-display text-xl font-semibold leading-tight text-[var(--text-strong)]">
                    {currentEvent.eventName}
                  </h3>
                  <p className="mt-0.5 truncate text-xs font-semibold text-[var(--color-copper)]">
                    <Clock className="mr-1 inline h-3.5 w-3.5" aria-hidden />
                    Report 5:30 AM · {currentEvent.startDate}
                  </p>
                </div>
              </div>
            </div>

            {/* Scannable Route Details */}
            <div className="scrollbar-none divide-y divide-dashed divide-[var(--line-default)] px-5 py-1 lg:min-h-0 lg:flex-1 lg:overflow-y-auto">
              <div className="py-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    Highway &amp; bypass rule
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setEditingNotes((v) => !v);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-xs font-semibold text-[var(--brand)] hover:bg-[var(--brand-soft)]"
                  >
                    <Pencil className="h-3 w-3" aria-hidden />
                    <span>{editingNotes ? 'Done' : 'Edit'}</span>
                  </button>
                </div>

                {editingNotes ? (
                  <div className="mt-2 space-y-2.5">
                    <input
                      type="text"
                      value={currentEvent.macroRouteCorridor ?? ''}
                      onChange={(e) =>
                        updateEventLogistics(currentEvent.id, { macroRouteCorridor: e.target.value })
                      }
                      placeholder="Highway corridor"
                      aria-label="Macro highway corridor"
                      className={`${inputClass} !min-h-[44px] text-sm`}
                    />
                    <input
                      type="text"
                      value={currentEvent.bypassTown ?? ''}
                      onChange={(e) =>
                        updateEventLogistics(currentEvent.id, { bypassTown: e.target.value })
                      }
                      placeholder="Bypass / shortcut to avoid"
                      aria-label="Bypass town instruction"
                      className={`${inputClass} !min-h-[44px] text-sm`}
                    />
                    <input
                      type="text"
                      value={currentEvent.venueLandmark ?? ''}
                      onChange={(e) =>
                        updateEventLogistics(currentEvent.id, { venueLandmark: e.target.value })
                      }
                      placeholder="Venue gate landmark"
                      aria-label="Venue landmark"
                      className={`${inputClass} !min-h-[44px] text-sm`}
                    />
                  </div>
                ) : (
                  <>
                    <p className="mt-0.5 text-[15px] font-bold leading-snug text-[var(--text-strong)]">
                      {currentEvent.macroRouteCorridor?.trim() || routePlan.corridorName}
                    </p>
                    <p className="mt-1 flex items-start gap-1.5 text-xs font-semibold text-[var(--signal-ink)]">
                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-[var(--signal)]" aria-hidden />
                      <span>
                        {currentEvent.bypassTown?.trim() || 'Avoid interior village shortcut roads'}
                      </span>
                    </p>
                  </>
                )}
              </div>

              <div className="py-3">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Destination &amp; gate landmark
                </span>
                <p className="mt-0.5 text-[15px] font-semibold leading-snug text-[var(--text-strong)]">
                  {currentEvent.venueAddress}
                </p>
                {currentEvent.venueLandmark?.trim() && (
                  <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-[var(--brand-strong)]">
                    <MapPin className="h-3.5 w-3.5 flex-shrink-0" aria-hidden />
                    <span>{currentEvent.venueLandmark.trim()}</span>
                  </p>
                )}
              </div>
            </div>

            {/* Ticket Action Buttons */}
            <div className="space-y-2.5 border-t-2 border-dashed border-[var(--line-default)] px-5 pb-7 pt-4 lg:flex-shrink-0">
              <a
                href={googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => soundEngine.playBrassChime()}
                className="inline-flex min-h-[56px] w-full items-center justify-center gap-2.5 rounded-xl bg-[var(--brand)] px-4 text-base font-semibold text-white shadow-[var(--shadow-2)] transition-[background-color,transform,box-shadow] hover:bg-[var(--brand-strong)] hover:shadow-[var(--shadow-3)] active:translate-y-px"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white">
                  <MapsIcon className="h-5 w-5" />
                </span>
                <span>Open in Google Maps</span>
                <ExternalLink className="h-4 w-4 opacity-80" aria-hidden />
              </a>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setShowDriverModal(true);
                  }}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border-2 border-[var(--whatsapp)] bg-[var(--whatsapp-soft)] px-3 text-sm font-bold text-[var(--whatsapp-ink)] shadow-[var(--shadow-1)] transition-[filter,transform] hover:brightness-95 active:translate-y-px"
                >
                  <WhatsAppIcon className="h-5 w-5" />
                  <span>Driver Pass</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyPass}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border-2 border-[var(--line-strong)] bg-[var(--bg-raised)] px-3 text-sm font-bold text-[var(--text-strong)] shadow-[var(--shadow-1)] transition-colors hover:border-[var(--brand)] hover:bg-[var(--brand-soft)] active:translate-y-px"
                >
                  {copiedPass ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 text-[var(--status-vacant)]" aria-hidden />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" aria-hidden />
                      <span>Copy Route</span>
                    </>
                  )}
                </button>
              </div>

              <a
                href={`tel:${currentEvent.customer.phoneNumber}`}
                onClick={() => soundEngine.playClick()}
                className="flex items-center justify-center gap-1.5 pt-1 text-xs font-semibold text-[var(--text-muted)] underline decoration-[var(--line-strong)] underline-offset-4 hover:text-[var(--brand)]"
              >
                <Phone className="h-3.5 w-3.5" aria-hidden />
                <span>Call Host ({currentEvent.customer.fullName})</span>
              </a>
            </div>
          </motion.aside>
        </div>
      </div>

      {/* WhatsApp Driver Route Pass Preview Modal */}
      {showDriverModal &&
        typeof document !== 'undefined' &&
        createPortal(
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
            <div
              role="dialog"
              aria-modal="true"
              aria-label="WhatsApp driver route pass preview"
              className="w-full max-w-md overflow-hidden rounded-2xl border-2 border-[var(--line-strong)] bg-[var(--bg-surface)] shadow-[var(--shadow-3)]"
            >
              <div className="flex items-center justify-between border-b border-[var(--line-default)] bg-[var(--brand)] px-5 py-4 text-white">
                <div className="flex items-center gap-2.5">
                  <MessageSquare className="h-5 w-5" aria-hidden />
                  <h4 className="font-display text-lg font-bold">
                    Driver WhatsApp Route Pass
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => setShowDriverModal(false)}
                  aria-label="Close driver dispatch modal"
                  className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-white/15"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-4 p-5">
                <div className="max-h-72 overflow-y-auto whitespace-pre-wrap rounded-xl border-2 border-[var(--line-default)] bg-[var(--bg-raised)] p-3.5 font-mono text-xs leading-relaxed text-[var(--text-strong)]">
                  {driverMessage}
                </div>

                {driverDispatched ? (
                  <div className="space-y-2 rounded-xl border-2 border-[var(--status-vacant)] bg-[var(--status-vacant-soft)] p-3.5 text-center">
                    <CheckCircle2 className="mx-auto h-7 w-7 text-[var(--status-vacant)]" />
                    <p className="font-bold text-[var(--status-vacant-ink)]">
                      48-Hour Driver Pass Dispatched!
                    </p>
                    <a
                      href={whatsappShareUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-[var(--whatsapp)] px-4 text-sm font-bold text-white shadow-sm hover:brightness-95"
                    >
                      <Navigation className="h-4 w-4" />
                      Open WhatsApp App
                    </a>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={handleConfirmDriverDispatch}
                      disabled={isDispatching}
                      className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-xl bg-[var(--whatsapp)] px-4 text-sm font-bold text-white shadow-[var(--shadow-1)] hover:brightness-95 disabled:opacity-60"
                    >
                      <Send className="h-4 w-4" />
                      <span>{isDispatching ? 'Sending…' : 'Mark Sent & Chime'}</span>
                    </button>
                    <a
                      href={whatsappShareUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-xl border-2 border-[var(--line-strong)] bg-[var(--bg-raised)] px-4 text-sm font-bold text-[var(--text-strong)] hover:border-[var(--brand)]"
                    >
                      <ExternalLink className="h-4 w-4" />
                      <span>Launch WhatsApp</span>
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
