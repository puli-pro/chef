'use client';

import React, { useEffect, useMemo, useState } from 'react';
import type { LngLatBoundsLike, StyleSpecification } from 'maplibre-gl';
import {
  Map,
  MapControls,
  MapGeoJSON,
  MapMarker,
  MapPopup,
  MapRoute,
  MarkerContent,
  MarkerTooltip,
  RouteMarker,
  RouteProgress,
  useMap,
} from '@/components/ui/map';
import { soundEngine } from '@/lib/sound';
import { buildAreaHighlightsGeoJson, type RouteStop } from './route-waypoints';
import {
  Clock,
  Layers,
  Maximize2,
  MapPin,
  Pause,
  Play,
  RotateCcw,
  Satellite,
  ShieldAlert,
  Truck,
  Warehouse,
} from 'lucide-react';

type BasemapMode = 'street' | 'satellite';

/** Rich Google Maps-inspired street basemap (colorful highways, parks, water, cities). */
const GOOGLE_LIKE_STREET_STYLE = 'https://tiles.openfreemap.org/styles/bright';

/** Satellite imagery + city/highway reference overlay. */
const SATELLITE_STYLE: StyleSpecification = {
  version: 8,
  sources: {
    'esri-imagery': {
      type: 'raster',
      tiles: [
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      ],
      tileSize: 256,
      attribution: 'Tiles © Esri',
    },
    'esri-labels': {
      type: 'raster',
      tiles: [
        'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
      ],
      tileSize: 256,
    },
  },
  layers: [
    { id: 'satellite-base', type: 'raster', source: 'esri-imagery' },
    { id: 'satellite-places', type: 'raster', source: 'esri-labels' },
  ],
};

interface InteractiveRouteMapProps {
  eventId: string;
  corridorLabel: string;
  stops: RouteStop[];
  coordinates: [number, number][];
  isLiveRoad: boolean;
  distanceKm: number;
  durationMin?: number;
}

/** Keeps the MapLibre viewport centered squarely on the active route and zooms smoothly on stop clicks. */
function ViewportSync({
  eventId,
  bounds,
  focusedStop,
  fitTrigger,
}: {
  eventId: string;
  bounds: LngLatBoundsLike;
  focusedStop: RouteStop | null;
  fitTrigger: number;
}) {
  const { map, isLoaded } = useMap();

  useEffect(() => {
    if (!map || !isLoaded) return;
    map.resize();
    map.fitBounds(bounds, {
      padding: { top: 64, bottom: 72, left: 64, right: 64 },
      maxZoom: 12.5,
      duration: fitTrigger === 0 ? 0 : 650,
    });
  }, [map, isLoaded, eventId, bounds, fitTrigger]);

  useEffect(() => {
    if (!map || !isLoaded || !focusedStop) return;
    map.flyTo({
      center: [focusedStop.lng, focusedStop.lat],
      zoom: 11.6,
      duration: 650,
    });
  }, [map, isLoaded, focusedStop]);

  return null;
}

function formatDurationBadge(distanceKm: number, durationMin?: number): string {
  const mins = durationMin ?? Math.max(25, Math.round((distanceKm / 55) * 60));
  if (mins >= 60) {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return m > 0 ? `${h} hr ${m} min · ${distanceKm} km` : `${h} hr · ${distanceKm} km`;
  }
  return `${mins} min · ${distanceKm} km`;
}

export function InteractiveRouteMap({
  eventId,
  corridorLabel,
  stops,
  coordinates,
  isLiveRoad,
  distanceKm,
  durationMin,
}: InteractiveRouteMapProps) {
  const [basemap, setBasemap] = useState<BasemapMode>('street');
  const [selectedStopId, setSelectedStopId] = useState<string | null>(null);
  const [focusedStop, setFocusedStop] = useState<RouteStop | null>(null);
  const [fitTrigger, setFitTrigger] = useState(0);
  const [progress, setProgress] = useState(0.35);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    setSelectedStopId(null);
    setFocusedStop(null);
    setProgress(0.35);
    setPlaying(false);
  }, [eventId]);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setProgress((prev) => {
        const next = prev + 0.008;
        if (next >= 1) {
          setPlaying(false);
          return 1;
        }
        return next;
      });
    }, 60);
    return () => window.clearInterval(id);
  }, [playing]);

  // Compute exact route bounding box across all stops + road points so the road always sits center-stage
  const routeBounds = useMemo<LngLatBoundsLike>(() => {
    const pts: [number, number][] = [
      ...stops.map((s) => [s.lng, s.lat] as [number, number]),
      ...coordinates,
    ];
    if (!pts.length) {
      return [
        [76.25, 27.85],
        [77.2, 28.58],
      ];
    }
    const lngs = pts.map((p) => p[0]);
    const lats = pts.map((p) => p[1]);
    return [
      [Math.min(...lngs), Math.min(...lats)],
      [Math.max(...lngs), Math.max(...lats)],
    ];
  }, [stops, coordinates]);

  const mapStyles = useMemo(
    () => ({
      light: basemap === 'street' ? GOOGLE_LIKE_STREET_STYLE : SATELLITE_STYLE,
    }),
    [basemap],
  );

  const areaHighlights = useMemo(() => buildAreaHighlightsGeoJson(stops), [stops]);
  const selectedStop = stops.find((s) => s.id === selectedStopId) ?? null;

  const activeMilestone = useMemo(() => {
    let best = stops[0];
    for (const s of stops) {
      if (progress >= s.progress - 0.04) best = s;
    }
    return best;
  }, [stops, progress]);

  const handleSelectStop = (stop: RouteStop) => {
    soundEngine.playClick();
    setPlaying(false);
    setSelectedStopId(stop.id);
    setFocusedStop(stop);
    setProgress(stop.progress);
  };

  const handleFitAll = () => {
    soundEngine.playClick();
    setFocusedStop(null);
    setSelectedStopId(null);
    setFitTrigger((n) => n + 1);
  };

  const routeDurationLabel = formatDurationBadge(distanceKm, durationMin);

  return (
    <div>
      {/* 1. Edge-to-Edge Flush Interactive Map (Zero Double Borders) */}
      <div className="relative h-[400px] w-full overflow-hidden border-b border-[var(--line-default)] bg-[#e8ece5] sm:h-[470px]">
        <Map
          theme="light"
          styles={mapStyles}
          bounds={routeBounds}
          fitBoundsOptions={{ padding: 64, maxZoom: 12.5 }}
          className="h-full w-full"
        >
          <ViewportSync
            eventId={eventId}
            bounds={routeBounds}
            focusedStop={focusedStop}
            fitTrigger={fitTrigger}
          />

          <MapControls position="top-right" showZoom showCompass showFullscreen />

          {/* Highlighted Main Area Zones along the highway */}
          <MapGeoJSON
            id={`main-areas-${eventId}`}
            data={areaHighlights}
            promoteId="stopId"
            fillPaint={{
              'fill-color': ['get', 'zoneColor'],
              'fill-opacity': basemap === 'satellite' ? 0.22 : 0.14,
            }}
            linePaint={{
              'line-color': ['get', 'zoneColor'],
              'line-width': 2,
              'line-opacity': 0.72,
              'line-dasharray': [3, 2],
            }}
            fillHoverPaint={{
              'fill-opacity': 0.28,
            }}
            onClick={(e) => {
              const sid = e.feature.properties?.stopId as string | undefined;
              const match = stops.find((s) => s.id === sid);
              if (match) handleSelectStop(match);
            }}
          />

          {/* Outer dark-blue Google Maps style road casing */}
          <MapRoute
            id={`chef-road-casing-${eventId}`}
            coordinates={coordinates}
            color="#174EA6"
            width={10}
            opacity={0.92}
            interactive={false}
          />

          {/* Vibrant Google Blue road + darker driven progress + Floating ETA callout + Moving Truck */}
          <MapRoute
            id={`chef-road-${eventId}`}
            coordinates={coordinates}
            color="#4285F4"
            width={6}
            opacity={1}
            progress={progress}
          >
            <RouteProgress color="#0B57D0" width={6} opacity={1} />

            {/* Floating Drive Time & Distance pill directly on the route */}
            <RouteMarker at={0.5}>
              <div className="pointer-events-none inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#1A73E8] bg-white px-2.5 py-1 text-xs font-bold text-[#174EA6] shadow-lg">
                <Clock className="h-3.5 w-3.5 text-[#1A73E8]" aria-hidden />
                <span>{routeDurationLabel}</span>
              </div>
            </RouteMarker>

            {/* Animated Convoy Truck marker along the highway */}
            <RouteMarker at="progress">
              <div
                title="Kitchen convoy position"
                className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-[#1E8E3E] text-white shadow-[0_6px_16px_rgb(0_0_0/0.35)] ring-4 ring-[#1E8E3E]/30"
              >
                <Truck className="h-4 w-4" aria-hidden />
              </div>
            </RouteMarker>
          </MapRoute>

          {/* Main Area & Waypoint Pins with Visible Area Labels */}
          {stops.map((stop) => {
            const isSelected = selectedStop?.id === stop.id;
            return (
              <MapMarker
                key={stop.id}
                longitude={stop.lng}
                latitude={stop.lat}
                onClick={() => handleSelectStop(stop)}
              >
                <MarkerContent>
                  <div className="relative flex flex-col items-center">
                    {stop.kind === 'destination' ? (
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-full border-[3px] border-white bg-[#EA4335] text-white shadow-lg transition-transform ${
                          isSelected ? 'scale-125 ring-4 ring-[#EA4335]/35' : 'hover:scale-110'
                        }`}
                      >
                        <MapPin className="h-5 w-5" aria-hidden />
                      </div>
                    ) : stop.kind === 'origin' ? (
                      <div
                        className={`flex h-9 w-9 items-center justify-center rounded-full border-[3px] border-white bg-[#1E8E3E] text-white shadow-lg transition-transform ${
                          isSelected ? 'scale-125 ring-4 ring-[#1E8E3E]/35' : 'hover:scale-110'
                        }`}
                      >
                        <Warehouse className="h-4 w-4" aria-hidden />
                      </div>
                    ) : stop.kind === 'bypass' ? (
                      <div
                        className={`flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-[#F9AB00] text-[#202124] shadow-md transition-transform ${
                          isSelected ? 'scale-125 ring-4 ring-[#F9AB00]/40' : 'hover:scale-110'
                        }`}
                      >
                        <ShieldAlert className="h-4 w-4" aria-hidden />
                      </div>
                    ) : (
                      <div
                        className={`flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-[#1A73E8] font-mono text-xs font-bold text-white shadow-md transition-transform ${
                          isSelected ? 'scale-125 ring-4 ring-[#1A73E8]/35' : 'hover:scale-110'
                        }`}
                      >
                        {stop.order}
                      </div>
                    )}

                    <span
                      className={`mt-1 whitespace-nowrap rounded-md border px-2 py-0.5 text-[11px] font-bold shadow-sm ${
                        stop.kind === 'destination'
                          ? 'border-[#EA4335] bg-[#EA4335] text-white'
                          : stop.kind === 'origin'
                            ? 'border-[#1E8E3E] bg-[#1E8E3E] text-white'
                            : stop.kind === 'bypass'
                              ? 'border-[#E37400] bg-[#FEF7E0] text-[#B06000]'
                              : isSelected
                                ? 'border-[#1A73E8] bg-[#1A73E8] text-white'
                                : 'border-[#dadce0] bg-white/95 text-[#202124]'
                      }`}
                    >
                      {stop.areaLabel}
                    </span>
                  </div>
                </MarkerContent>
                <MarkerTooltip>
                  <span className="font-semibold">{stop.name}</span>
                  <span className="ml-1.5 opacity-85">· {stop.role}</span>
                </MarkerTooltip>
              </MapMarker>
            );
          })}

          {selectedStop && (
            <MapPopup
              key={selectedStop.id}
              longitude={selectedStop.lng}
              latitude={selectedStop.lat}
              closeButton
              offset={28}
              onClose={() => setSelectedStopId(null)}
            >
              <div className="space-y-1 pr-4">
                <span className="inline-block rounded-full bg-[#E8F0FE] px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-[#174EA6]">
                  {selectedStop.kind === 'origin'
                    ? 'Origin Kitchen'
                    : selectedStop.kind === 'destination'
                      ? 'Event Venue'
                      : selectedStop.kind === 'bypass'
                        ? 'Main Bypass Area'
                        : `Main Area · Stop ${selectedStop.order}`}
                </span>
                <p className="font-display text-sm font-bold leading-snug text-[var(--text-strong)]">
                  {selectedStop.name}
                </p>
                <p className="text-xs font-semibold text-[#1A73E8]">
                  {selectedStop.role}
                </p>
                <p className="text-xs leading-snug text-[var(--text-muted)]">
                  {selectedStop.note}
                </p>
              </div>
            </MapPopup>
          )}
        </Map>

        {/* Top-Left Clean Corridor Summary Pill */}
        <div className="pointer-events-none absolute left-3 top-3 z-10 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/95 px-3.5 py-1.5 text-xs font-bold text-[#202124] shadow-md backdrop-blur-sm">
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                isLiveRoad ? 'bg-[#1E8E3E]' : 'bg-[#F9AB00]'
              }`}
            />
            <span className="max-w-[200px] truncate sm:max-w-xs">{corridorLabel}</span>
            <span className="text-[#5f6368]">· {routeDurationLabel}</span>
          </span>
        </div>

        {/* Bottom-Left Controls: Map / Satellite Toggle + Show Full Road */}
        <div className="absolute bottom-3 left-3 z-10 flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Map style"
            className="inline-flex overflow-hidden rounded-xl bg-white/95 p-0.5 shadow-md backdrop-blur-sm"
          >
            <button
              type="button"
              aria-pressed={basemap === 'street'}
              onClick={() => {
                soundEngine.playClick();
                setBasemap('street');
              }}
              className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-bold transition-colors ${
                basemap === 'street'
                  ? 'bg-[#1A73E8] text-white'
                  : 'text-[#3c4043] hover:bg-[#f1f3f4]'
              }`}
            >
              <Layers className="h-3.5 w-3.5" aria-hidden />
              <span>Map</span>
            </button>
            <button
              type="button"
              aria-pressed={basemap === 'satellite'}
              onClick={() => {
                soundEngine.playClick();
                setBasemap('satellite');
              }}
              className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-bold transition-colors ${
                basemap === 'satellite'
                  ? 'bg-[#1A73E8] text-white'
                  : 'text-[#3c4043] hover:bg-[#f1f3f4]'
              }`}
            >
              <Satellite className="h-3.5 w-3.5" aria-hidden />
              <span>Satellite</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleFitAll}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-white/95 px-3 text-xs font-bold text-[#202124] shadow-md backdrop-blur-sm transition-colors hover:bg-[#f8f9fa]"
          >
            <Maximize2 className="h-3.5 w-3.5 text-[#1A73E8]" aria-hidden />
            <span>Show full road</span>
          </button>
        </div>
      </div>

      {/* 2. Seamless Interactive Road Control Strip (No Inner Double Box) */}
      <div className="flex flex-wrap items-center gap-3 border-b border-[var(--line-subtle)] bg-[var(--bg-sunken)]/45 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              if (progress >= 0.99) setProgress(0);
              setPlaying((p) => !p);
            }}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#1A73E8] px-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#174EA6] active:translate-y-px"
          >
            {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            <span>{playing ? 'Pause' : 'Drive route'}</span>
          </button>

          <button
            type="button"
            aria-label="Reset convoy to kitchen"
            onClick={() => {
              soundEngine.playClick();
              setPlaying(false);
              setProgress(0);
              handleFitAll();
            }}
            className="flex h-[42px] w-[42px] items-center justify-center rounded-xl border border-[var(--line-default)] bg-[var(--bg-raised)] text-[var(--text-strong)] hover:border-[#1A73E8]"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>

        <div className="min-w-[180px] flex-1">
          <div className="mb-1 flex items-center justify-between text-xs font-semibold">
            <span className="text-[var(--text-muted)]">
              Near area: <strong className="text-[var(--text-strong)]">{activeMilestone?.name}</strong>
            </span>
            <span className="font-mono tabular-nums text-[#174EA6]">
              {Math.round(progress * distanceKm)} / {distanceKm} km
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(progress * 100)}
            onChange={(e) => {
              setPlaying(false);
              setProgress(Number(e.target.value) / 100);
            }}
            aria-label="Move convoy along highway route"
            className="kslider !h-8"
            style={{ '--fill': `${Math.round(progress * 100)}%` } as React.CSSProperties}
          />
        </div>
      </div>

      {/* 3. Main Areas Highlighted Along the Route */}
      <div className="p-4 sm:p-6">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h3 className="font-display text-lg font-semibold text-[var(--text-strong)]">
            Main areas on this route
          </h3>
          <span className="text-xs font-medium text-[var(--text-muted)]">
            Click any highlighted area to zoom on map
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
          {stops.map((stop) => {
            const selected = selectedStop?.id === stop.id;
            const dotTone =
              stop.kind === 'origin'
                ? 'bg-[#1E8E3E] text-white'
                : stop.kind === 'destination'
                  ? 'bg-[#EA4335] text-white'
                  : stop.kind === 'bypass'
                    ? 'bg-[#F9AB00] text-[#202124]'
                    : 'bg-[#1A73E8] text-white';

            return (
              <button
                key={stop.id}
                type="button"
                aria-pressed={selected}
                onClick={() => handleSelectStop(stop)}
                className={`flex items-start gap-3 rounded-xl border p-3 text-left transition-[border-color,background-color,box-shadow,transform] active:translate-y-px ${
                  selected
                    ? 'border-[#1A73E8] bg-[#E8F0FE]/70 ring-2 ring-[#1A73E8]/25'
                    : 'border-[var(--line-default)] bg-[var(--bg-raised)] hover:border-[#1A73E8]/60 hover:shadow-sm'
                }`}
              >
                <span
                  className={`mt-0.5 flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full font-mono text-xs font-bold shadow-sm ${dotTone}`}
                >
                  {stop.kind === 'origin' ? (
                    <Warehouse className="h-3.5 w-3.5" />
                  ) : stop.kind === 'destination' ? (
                    <MapPin className="h-3.5 w-3.5" />
                  ) : stop.kind === 'bypass' ? (
                    <ShieldAlert className="h-3.5 w-3.5" />
                  ) : (
                    stop.order
                  )}
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-bold text-[var(--text-strong)]">
                    {stop.areaLabel}
                  </span>
                  <span className="block truncate text-xs font-semibold text-[#174EA6]">
                    {stop.role}
                  </span>
                  <span className="mt-0.5 line-clamp-1 block text-xs text-[var(--text-muted)]">
                    {stop.note}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
