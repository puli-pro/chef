'use client';

import React from 'react';
import { useChefStore } from '@/stores/chef-store';
import { Button3D } from '@/components/ui/button-3d';
import { soundEngine } from '@/lib/sound';
import { Navigation, MapPin, AlertTriangle, ShieldCheck, Clock, ExternalLink, Truck, Compass, CheckCircle2 } from 'lucide-react';

export function HighwayCorridorPass() {
  const { events, activeEventId, setActiveEventId } = useChefStore();

  const currentEvent = events.find((e) => e.id === activeEventId) || events[0];

  const destinationQuery = encodeURIComponent(
    `${currentEvent?.venueAddress} ${currentEvent?.venueLandmark || ''}`
  );
  const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${destinationQuery}`;

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-[var(--paper)] p-6 rounded-2xl border border-[var(--line-subtle)] shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs uppercase font-extrabold tracking-widest text-[var(--color-copper)]">
            Feature 5: 48-Hour Macro Route Guidance
          </span>
          <h2 className="text-2xl font-bold font-serif text-[var(--ink)] mt-0.5">
            Automated Chef Route Pass & Highway Corridor
          </h2>
          <p className="text-sm text-[var(--ink-muted)]">
            Dispatched to the Head Chef 2 days prior to ensure kitchen trucks follow validated national/state highway bypasses.
          </p>
        </div>

        {/* Switch Event */}
        <select
          value={currentEvent?.id}
          onChange={(e) => {
            soundEngine.playClick();
            setActiveEventId(e.target.value);
          }}
          className="bg-[var(--bg-raised)] border-2 border-[var(--line-default)] rounded-xl px-3 py-2 text-xs font-bold text-[var(--ink)] outline-none focus:border-[var(--color-copper)]"
        >
          {events.map((evt) => (
            <option key={evt.id} value={evt.id}>
              {evt.eventName} ({evt.startDate})
            </option>
          ))}
        </select>
      </div>

      {/* The Transit Pass Card */}
      <div className="bg-[var(--ink)] text-[var(--bg-surface)] rounded-3xl p-6 sm:p-10 border-4 border-[var(--color-copper)] shadow-2xl relative overflow-hidden">
        {/* Pass Top Ribbon */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-white/15">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[var(--color-copper)] flex items-center justify-center text-white shadow-lg">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-black tracking-widest text-[var(--color-talks)]">
                CHEF LOGISTICS TRANSIT PASS #TR-48H
              </span>
              <h3 className="text-xl sm:text-2xl font-black font-sans text-white">
                {currentEvent?.eventName}
              </h3>
            </div>
          </div>

          <div className="bg-[var(--color-vacant)] text-white text-xs font-bold px-3 py-1.5 rounded-xl flex items-center gap-1.5 shadow-sm">
            <Clock className="w-4 h-4" />
            <span>Reminder Trigger: 48h Prior</span>
          </div>
        </div>

        {/* Big Highway Corridor Banner */}
        <div className="my-8 bg-[var(--ink-soft)] border-2 border-[var(--color-talks)] rounded-2xl p-6 shadow-inner space-y-3">
          <div className="flex items-center gap-2 text-[var(--color-talks)] text-xs font-black uppercase tracking-wider">
            <Compass className="w-4 h-4 animate-spin-slow" />
            <span>Recommended Macro Highway Corridor</span>
          </div>

          {currentEvent?.macroRouteCorridor ? (
            <p className="text-2xl sm:text-3xl font-black font-sans text-white tracking-tight">
              {currentEvent.macroRouteCorridor}
            </p>
          ) : (
            <div className="space-y-1">
              <p className="text-xl sm:text-2xl font-black font-sans text-white tracking-tight">
                Route corridor not calculated yet
              </p>
              <p className="text-xs text-amber-200/80">
                It is worked out from your kitchen to this venue when the 48-hour reminder is prepared. Until then, use the
                Google Maps link below and follow the venue landmark.
              </p>
            </div>
          )}

          {currentEvent?.bypassTown && (
            <div className="flex items-center gap-2 text-xs sm:text-sm text-amber-200/90 font-medium bg-black/20 p-3 rounded-xl border border-white/10">
              <ShieldCheck className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <span>
                <strong>Bypass Town Guidance:</strong> {currentEvent.bypassTown}
              </span>
            </div>
          )}
        </div>

        {/* Hazard Warning / Rural Road Caution Ribbon */}
        <div className="bg-amber-950/70 border border-amber-600/60 p-4 rounded-xl flex items-start gap-3 text-amber-200 text-xs mb-8">
          <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
          <div>
            <strong className="block text-amber-300 font-bold mb-0.5">
              Kitchen Transport Hazard Warning:
            </strong>
            Do NOT take unpaved rural interior shortcut roads suggested by generic consumer GPS apps. Heavy grocery and tandoor trucks risk getting stuck in narrow village alleys. Stick to the state highway corridor.
          </div>
        </div>

        {/* Destination & Timing Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pb-8 border-b border-white/15 text-xs">
          <div className="space-y-1.5">
            <span className="text-[10px] uppercase font-bold tracking-wider text-amber-200/60 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-[var(--color-booked)]" />
              Final Venue & Landmark
            </span>
            <p className="text-sm font-bold text-white">
              {currentEvent?.venueAddress}
            </p>
            {currentEvent?.venueLandmark && (
              <p className="text-amber-200/80 font-serif italic text-xs">
                Landmark: {currentEvent.venueLandmark}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <span className="text-[10px] uppercase font-bold tracking-wider text-amber-200/60 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-emerald-400" />
              Reporting Schedule & Headcount
            </span>
            <p className="text-sm font-bold text-white">
              Event Start: {currentEvent?.startDate}
            </p>
            <p className="text-xs text-stone-300">
              Kitchen Prep Crew Target: <strong>5:30 AM Sharp</strong> for ~{currentEvent?.totalGuestCount} Pax
            </p>
          </div>
        </div>

        {/* 1-Tap Google Maps Launcher */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs text-stone-400 text-center sm:text-left">
            <span>Direct Deep-Link to exact venue coordinates with live traffic.</span>
          </div>

          {/* A styled link (not a button inside a link) keeps the HTML valid */}
          <a
            href={googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => soundEngine.playBrassChime()}
            className="kbtn kbtn-vacant w-full sm:w-auto py-4 px-8 text-base font-black shadow-lg"
          >
            <Navigation className="w-5 h-5 mr-1" />
            <span>Open in Google Maps Navigation</span>
            <ExternalLink className="w-4 h-4 ml-1 opacity-70" />
          </a>
        </div>
      </div>
    </div>
  );
}
