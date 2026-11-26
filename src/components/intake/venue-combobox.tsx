'use client';

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { Building2, Bus, Fuel, Hospital, Info, Landmark as LandmarkIcon, Loader2, LocateFixed, MapPin, Navigation2, ShoppingBag, TrainFront, WifiOff } from 'lucide-react';
import { inputClass } from './intake-field';
import { detectCity, landmarkIdeas, queryTokens, suggestVenues, type PlaceSuggestion } from '@/services/venue-suggestions';
import {
  COARSE_M, getBestCoords, landmarksNear, locationAlreadyAllowed, nearbyVenues, reversePlace, searchPlaces,
  type Coords, type GeoFailure, type Landmark, type LandmarkType,
} from '@/services/places-client';
import { distanceM, formatDistance } from '@/services/places-normalize';
import { MapsIcon } from '@/components/calendar/brand-icons';

/** Bold the typed words inside a suggestion. */
function Highlight({ text, tokens }: { text: string; tokens: string[] }) {
  if (!tokens.length) return <>{text}</>;
  const re = new RegExp(`(${tokens.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'ig');
  return (
    <>
      {text.split(re).map((part, i) =>
        tokens.some((t) => part.toLowerCase() === t)
          ? <mark key={i} className="rounded-[3px] bg-[color-mix(in_srgb,var(--accent)_55%,transparent)] px-0.5 text-inherit">{part}</mark>
          : <React.Fragment key={i}>{part}</React.Fragment>,
      )}
    </>
  );
}

const GEO_MESSAGE: Record<GeoFailure, string> = {
  denied: 'Location is blocked for this site. Allow it from the lock icon in the address bar, or type the address.',
  unavailable: 'Your device could not work out where you are. Try again outdoors, or type the address.',
  timeout: 'Finding your location took too long. Try again, or type the address.',
  unsupported: 'This browser cannot share its location. Type the address instead.',
};

const LANDMARK_ICON: Record<LandmarkType, React.ComponentType<{ className?: string }>> = {
  worship: LandmarkIcon, station: TrainFront, bus: Bus, fuel: Fuel, hospital: Hospital, mall: ShoppingBag,
};

type Option = { type: 'locate' } | { type: 'heading'; text: string } | { type: 'place'; place: PlaceSuggestion };
type Geo =
  | { state: 'idle' }
  | { state: 'locating' }
  | { state: 'found'; title: string; accuracy: number; lat: number; lon: number }
  | { state: 'coarse'; accuracy: number; area: PlaceSuggestion | null }
  | { state: 'unnamed'; lat: number; lon: number }
  | { state: 'error'; message: string };

/**
 * Venue address: live place search for anywhere in India, an accurate current-location fix,
 * venues near you with distances, a Google Maps check, and landmark ideas.
 * A rough position (a laptop with no GPS reports kilometres) is never turned into a street address:
 * it only gives the area and biases the search. Whatever is typed is always accepted as written.
 */
export function VenueFields({
  address, landmark, onAddress, onLandmark,
}: {
  address: string;
  landmark: string;
  onAddress: (v: string) => void;
  onLandmark: (v: string) => void;
}) {
  const listId = useId();
  const wrap = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [justPicked, setJustPicked] = useState(false);

  const [live, setLive] = useState<PlaceSuggestion[] | null>(null);   // null: nothing asked yet or the search failed
  const [loading, setLoading] = useState(false);
  const [offline, setOffline] = useState(false);
  const [near, setNear] = useState<Coords | null>(null);
  const [geo, setGeo] = useState<Geo>({ state: 'idle' });
  const [here, setHere] = useState<PlaceSuggestion | null>(null);        // the address (or area) where the user is
  const [nearby, setNearby] = useState<PlaceSuggestion[]>([]);          // venues around an accurate position
  const [nearbyLoading, setNearbyLoading] = useState(false);
  const [picked, setPicked] = useState<{ lat: number; lon: number; title: string } | null>(null);
  const [guess, setGuess] = useState<{ lat: number; lon: number; title: string } | null>(null);
  const [landmarks, setLandmarks] = useState<Landmark[]>([]);
  const [landmarksLoading, setLandmarksLoading] = useState(false);

  const query = address.trim();
  const tokens = useMemo(() => queryTokens(address), [address]);
  const city = detectCity(address);
  const ideas = landmarkIdeas(address);
  const accurate = !!near && near.accuracy <= COARSE_M;   // distances only mean something with a real fix

  const loadNearby = useCallback(async (c: Coords, cityName: string) => {
    setNearbyLoading(true);
    try { setNearby(await nearbyVenues(c, cityName)); } catch { setNearby([]); } finally { setNearbyLoading(false); }
  }, []);

  // Live search: wait for a pause in typing, drop answers that arrive late
  useEffect(() => {
    if (justPicked || query.length < 3) { setLive(null); setGuess(null); setLoading(false); setOffline(false); return; }
    const ctl = new AbortController();
    setLoading(true);
    const t = setTimeout(async () => {
      try {
        const res = await searchPlaces(query, { signal: ctl.signal, near });
        setLive(res);
        // A long full address often finds nothing as a whole. Its last parts (street, city) still tell us where it is.
        setGuess(null);
        if (!res.length && query.includes(',')) {
          const segs = query.split(',').map((s) => s.trim()).filter(Boolean);
          for (const n of [2, 1]) {
            if (segs.length < n) continue;
            const alt = await searchPlaces(segs.slice(-n).join(', '), { signal: ctl.signal });
            const top = alt.find((p) => p.lat != null && p.lon != null);
            if (top) { setGuess({ lat: top.lat!, lon: top.lon!, title: top.title }); break; }
          }
        }
        setOffline(false);
      } catch (e) {
        if ((e as Error).name === 'AbortError') return;
        setLive(null);
        setOffline(true);
      } finally {
        if (!ctl.signal.aborted) setLoading(false);
      }
    }, 280);
    return () => { clearTimeout(t); ctl.abort(); };
  }, [query, near, justPicked]);

  // When the browser already allows location, learn the position quietly (no prompt) so results lean nearby
  useEffect(() => {
    let alive = true;
    (async () => {
      if (!(await locationAlreadyAllowed())) return;
      try {
        const c = await getBestCoords({ maxWaitMs: 6000 });
        if (!alive) return;
        setNear(c);
        const fine = c.accuracy <= COARSE_M;
        const p = await reversePlace(c, fine ? 'street' : 'city');
        if (!alive) return;
        if (p) setHere(p);
        if (fine && p?.city) loadNearby(c, p.city);
      } catch { /* quiet: the button explains problems when the chef asks */ }
    })();
    return () => { alive = false; };
  }, [loadNearby]);

  const places: PlaceSuggestion[] = useMemo(() => {
    if (justPicked || query.length < 3) return [];
    if (live && live.length) {
      // Results with more of the typed words come first, then the nearest (when the position is accurate)
      const hits = (p: PlaceSuggestion) => { const t = `${p.title} ${p.subtitle}`.toLowerCase(); return tokens.filter((w) => t.includes(w)).length; };
      return live
        .map((p, i) => ({ p: accurate && p.lat != null && p.lon != null ? { ...p, distanceM: distanceM(near!, { lat: p.lat, lon: p.lon }) } : p, i }))
        .map((x) => ({ ...x, h: hits(x.p) }))
        .sort((x, y) => y.h - x.h || (accurate ? (x.p.distanceM ?? 1e12) - (y.p.distanceM ?? 1e12) : x.i - y.i))
        .map((x) => x.p);
    }
    // Nothing live (offline, or no match): fall back to the small offline list
    return suggestVenues(address, 6).map((p) => ({ ...p, source: 'offline' as const }));
  }, [live, justPicked, query, address, tokens, accurate, near]);

  const options: Option[] = useMemo(() => {
    const o: Option[] = [{ type: 'locate' }];
    if (query.length < 3 && nearby.length) {
      o.push({ type: 'heading', text: 'Venues near you' });
      nearby.forEach((place) => o.push({ type: 'place', place }));
    }
    places.forEach((place) => o.push({ type: 'place', place }));
    return o;
  }, [places, nearby, query.length]);

  const selectable = options.map((o, i) => (o.type === 'heading' ? -1 : i)).filter((i) => i >= 0);
  const usingOffline = places.length > 0 && places[0].source === 'offline';

  useEffect(() => setActive(-1), [address, options.length]);
  useEffect(() => {
    const close = (e: MouseEvent) => { if (!wrap.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  // The spot landmarks are measured from: the place the chef picked or stood at, else the best match for what is typed
  const anchor = useMemo(() => {
    if (justPicked && picked) return picked;
    if (justPicked || query.length < 5) return null;
    const top = live?.[0];
    if (top?.lat != null && top.lon != null) return { lat: top.lat, lon: top.lon, title: top.title };
    return guess;
  }, [justPicked, picked, live, guess, query.length]);
  const anchorKey = anchor ? `${anchor.lat.toFixed(3)},${anchor.lon.toFixed(3)}` : '';

  useEffect(() => {
    if (!anchor) { setLandmarks([]); setLandmarksLoading(false); return; }
    const ctl = new AbortController();
    setLandmarksLoading(true);
    const t = setTimeout(async () => {
      try { setLandmarks(await landmarksNear(anchor, ctl.signal)); }
      catch (e) { if ((e as Error).name !== 'AbortError') setLandmarks([]); }
      finally { if (!ctl.signal.aborted) setLandmarksLoading(false); }
    }, 450);
    return () => { clearTimeout(t); ctl.abort(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [anchorKey]);

  const pick = (s: PlaceSuggestion) => {
    setPicked(s.lat != null && s.lon != null ? { lat: s.lat, lon: s.lon, title: s.title } : null);
    onAddress(s.address);
    setJustPicked(true);
    setOpen(false);
    setGeo({ state: 'idle' });
  };

  const locate = useCallback(async () => {
    setOpen(false);
    setGeo({ state: 'locating' });
    try {
      const c = await getBestCoords({ goodEnoughM: 100, maxWaitMs: 9000 });
      setNear(c);

      // A rough fix (kilometres) must not become a street address. Give the area, lean the search toward it, and say why.
      if (c.accuracy > COARSE_M) {
        let area: PlaceSuggestion | null = null;
        try { area = await reversePlace(c, 'city'); } catch { /* offline: just the message */ }
        setHere(area);
        setNearby([]);
        setGeo({ state: 'coarse', accuracy: c.accuracy, area });
        return;
      }

      let place: PlaceSuggestion | null = null;
      try { place = await reversePlace(c, 'street'); } catch { /* handled just below */ }
      if (!place) {
        // We know where they are but could not name it. Never write bare numbers into the address unasked.
        setNear(c);
        setGeo({ state: 'unnamed', lat: c.lat, lon: c.lon });
        return;
      }
      onAddress(place.address);
      setJustPicked(true);
      setPicked({ lat: c.lat, lon: c.lon, title: place?.title ?? 'your location' });
      if (place) { setHere(place); if (place.city) loadNearby(c, place.city); }
      setGeo({ state: 'found', title: place?.title ?? 'Pinned location', accuracy: Math.round(c.accuracy), lat: c.lat, lon: c.lon });
    } catch (e) {
      setGeo({ state: 'error', message: GEO_MESSAGE[(e as GeoFailure) in GEO_MESSAGE ? (e as GeoFailure) : 'unavailable'] });
    }
  }, [onAddress, loadNearby]);

  const choose = (o: Option) => { if (o.type === 'locate') locate(); else if (o.type === 'place') pick(o.place); };

  const onKey = (e: React.KeyboardEvent) => {
    if (!open) { if (e.key === 'ArrowDown') setOpen(true); return; }
    const pos = selectable.indexOf(active);
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive(selectable[Math.min(selectable.length - 1, pos + 1)]); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(pos <= 0 ? -1 : selectable[pos - 1]); }
    else if (e.key === 'Enter' && active >= 0) { e.preventDefault(); choose(options[active]); }
    else if (e.key === 'Escape') { e.stopPropagation(); setOpen(false); }
  };

  const mapsHref = geo.state === 'found' && justPicked
    ? `https://www.google.com/maps/search/?api=1&query=${geo.lat},${geo.lon}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

  return (
    <>
      <div ref={wrap} className="relative">
        <label htmlFor="venue" className="flex items-center gap-2 text-base font-semibold text-[var(--text-strong)]">
          <span aria-hidden className="text-[var(--brand)]"><MapPin className="h-5 w-5" /></span>
          Venue address
        </label>
        <p className="mt-0.5 text-sm text-[var(--text-muted)]">Type any hall, hotel, street or area, or use where you are standing.</p>

        <div className="relative mt-2">
          <input
            id="venue"
            type="text"
            required
            role="combobox"
            aria-expanded={open}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
            autoComplete="off"
            value={address}
            onChange={(e) => { setJustPicked(false); setGeo((g) => (g.state === 'found' ? { state: 'idle' } : g)); setOpen(true); onAddress(e.target.value); }}
            onFocus={() => setOpen(true)}
            onKeyDown={onKey}
            className={`${inputClass} pr-24`}
            placeholder="Venue name, street, city"
          />
          <div className="absolute right-1.5 top-1/2 flex -translate-y-1/2 items-center">
            {loading && <Loader2 aria-label="Searching" className="mr-1 h-5 w-5 animate-spin text-[var(--text-muted)]" />}
            <a
              href={query.length >= 3 ? mapsHref : undefined}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Check this address on Google Maps"
              aria-disabled={query.length < 3}
              title="Check on Google Maps"
              className={`flex h-11 w-11 items-center justify-center rounded-lg transition-transform hover:scale-110 ${query.length < 3 ? 'pointer-events-none opacity-40' : ''}`}
            >
              <MapsIcon className="h-8 w-8" />
            </a>
          </div>

          {open && (
            <ul
              id={listId}
              role="listbox"
              aria-label="Venue suggestions"
              className="absolute inset-x-0 top-[calc(100%+6px)] z-30 max-h-[380px] overflow-y-auto rounded-2xl border-2 border-[var(--line-strong)] bg-[var(--bg-raised)] p-1.5 shadow-[var(--shadow-3)]"
            >
              {options.map((o, i) =>
                o.type === 'heading' ? (
                  <li key={`h-${o.text}`} role="presentation" className="px-3 pb-1 pt-3 text-sm font-bold text-[var(--text-muted)]">{o.text}</li>
                ) : (
                  <li
                    key={o.type === 'locate' ? 'locate' : o.place.id}
                    id={`${listId}-${i}`}
                    role="option"
                    aria-selected={i === active}
                    onMouseDown={(e) => { e.preventDefault(); choose(o); }}
                    onMouseEnter={() => setActive(i)}
                    className={`flex min-h-[56px] cursor-pointer items-center gap-3 rounded-xl px-3 py-2 ${i === active ? 'bg-[var(--brand-soft)]' : ''}`}
                  >
                    {o.type === 'locate' ? (
                      <>
                        <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-[var(--brand)] text-white">
                          {geo.state === 'locating' ? <Loader2 aria-hidden className="h-5 w-5 animate-spin" /> : <LocateFixed aria-hidden className="h-5 w-5" />}
                        </span>
                        <span className="min-w-0">
                          <span className="block text-base font-bold text-[var(--brand-strong)]">Use my current location</span>
                          <span className="block truncate text-sm text-[var(--text-muted)]">
                            {here ? `${accurate ? '' : 'Approximately '}${here.title}${here.subtitle ? `, ${here.subtitle}` : ''}` : 'Your phone or laptop will ask permission once'}
                          </span>
                        </span>
                      </>
                    ) : (
                      <>
                        <span className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full ${o.place.kind === 'venue' ? 'bg-[var(--accent-soft)] text-[var(--status-talks-ink)]' : 'bg-[var(--status-vacant-soft)] text-[var(--status-vacant-ink)]'}`}>
                          {o.place.kind === 'venue' ? <Building2 aria-hidden className="h-5 w-5" /> : <MapPin aria-hidden className="h-5 w-5" />}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-base font-bold text-[var(--text-strong)]"><Highlight text={o.place.title} tokens={tokens} /></span>
                          <span className="block truncate text-sm text-[var(--text-muted)]"><Highlight text={o.place.subtitle} tokens={tokens} /></span>
                        </span>
                        {o.place.distanceM != null && accurate && (
                          <span className="flex-shrink-0 rounded-full bg-[var(--bg-sunken)] px-2.5 py-1 font-mono text-xs font-bold text-[var(--text-strong)]">{formatDistance(o.place.distanceM)}</span>
                        )}
                      </>
                    )}
                  </li>
                ),
              )}

              {query.length < 3 && nearbyLoading && (
                <li className="flex items-center gap-3 px-3 py-3 text-sm text-[var(--text-muted)]"><Loader2 aria-hidden className="h-4 w-4 animate-spin" /> Finding venues near you</li>
              )}
              {query.length >= 3 && !loading && places.length === 0 && (
                <li className="flex items-start gap-3 px-3 py-3 text-base text-[var(--text-default)]">
                  <Navigation2 aria-hidden className="mt-0.5 h-5 w-5 flex-shrink-0 text-[var(--brand)]" />
                  <span>No match found. Keep typing the full address and it is saved exactly as you write it.</span>
                </li>
              )}
              <li aria-hidden className="flex items-center gap-2 px-3 pb-1.5 pt-2 text-xs text-[var(--text-muted)]">
                {usingOffline || offline ? (
                  <><WifiOff className="h-3.5 w-3.5" /> No connection to live search. Showing the offline list.</>
                ) : query.length >= 3 ? (
                  <>Live results{accurate ? ', nearest first' : ''}. Map data from OpenStreetMap contributors</>
                ) : (
                  <>Type three letters to search every place in India</>
                )}
              </li>
            </ul>
          )}
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-2" aria-live="polite">
          <button
            type="button"
            onClick={locate}
            disabled={geo.state === 'locating'}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border-2 border-[var(--brand)] bg-[var(--brand-soft)] px-4 text-base font-semibold text-[var(--brand-strong)] shadow-[var(--shadow-1)] transition-[filter,transform] hover:brightness-95 active:translate-y-px disabled:opacity-70"
          >
            {geo.state === 'locating' ? <Loader2 aria-hidden className="h-5 w-5 animate-spin" /> : <LocateFixed aria-hidden className="h-5 w-5" />}
            {geo.state === 'locating' ? 'Getting an accurate fix…' : 'Use my current location'}
          </button>

          {geo.state === 'found' && justPicked && (
            <span className="inline-flex items-center gap-2 rounded-full bg-[var(--status-vacant-soft)] px-3 py-1.5 text-sm font-semibold text-[var(--status-vacant-ink)]">
              <LocateFixed aria-hidden className="h-4 w-4" /> Located: {geo.title}
              {geo.accuracy > 0 && <span className="font-normal">, within about {formatDistance(geo.accuracy)}</span>}
            </span>
          )}
          {geo.state !== 'found' && city && (
            <span className="inline-flex items-center gap-2 rounded-full bg-[var(--status-vacant-soft)] px-3 py-1.5 text-sm font-semibold text-[var(--status-vacant-ink)]">
              <MapPin aria-hidden className="h-4 w-4" /> {city} recognised
            </span>
          )}
        </div>

        {geo.state === 'coarse' && (
          <div role="status" className="mt-2 rounded-xl border-2 border-[var(--accent)] bg-[var(--accent-soft)] p-3.5 text-[15px] leading-snug text-[var(--status-talks-ink)]">
            <p className="flex items-start gap-2 font-semibold">
              <Info aria-hidden className="mt-0.5 h-5 w-5 flex-shrink-0" />
              <span>
                We could only find your area{geo.area ? `, ${geo.area.title}` : ''}, not the exact spot (accurate to about {formatDistance(geo.accuracy)}).
                A laptop without GPS usually knows just the city. Search results now lean toward your area. For the exact spot, type the venue name, or open this page on your phone.
              </span>
            </p>
            {geo.area && (
              <button type="button" onClick={() => { onAddress(geo.area!.address); setPicked(null); setJustPicked(true); setGeo({ state: 'idle' }); }}
                className="mt-2.5 min-h-[44px] rounded-lg border-2 border-[var(--status-talks)] bg-[var(--bg-raised)] px-4 text-sm font-bold text-[var(--status-talks-ink)] hover:bg-[var(--status-talks-soft)]">
                Use {geo.area.title} as the address
              </button>
            )}
          </div>
        )}
        {geo.state === 'unnamed' && (
          <div role="status" className="mt-2 rounded-xl border-2 border-[var(--accent)] bg-[var(--accent-soft)] p-3.5 text-[15px] leading-snug text-[var(--status-talks-ink)]">
            <p className="flex items-start gap-2 font-semibold">
              <Info aria-hidden className="mt-0.5 h-5 w-5 flex-shrink-0" />
              <span>We found where you are, but the map could not name this spot just now. Try again in a moment, or type the venue name.</span>
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              <button type="button" onClick={locate}
                className="min-h-[44px] rounded-lg border-2 border-[var(--status-talks)] bg-[var(--bg-raised)] px-4 text-sm font-bold text-[var(--status-talks-ink)] hover:bg-[var(--status-talks-soft)]">
                Try again
              </button>
              <button type="button" onClick={() => { onAddress(`Pinned location ${geo.lat.toFixed(5)}, ${geo.lon.toFixed(5)}`); setPicked({ lat: geo.lat, lon: geo.lon, title: 'your location' }); setJustPicked(true); setGeo({ state: 'idle' }); }}
                className="min-h-[44px] rounded-lg border-2 border-[var(--line-strong)] bg-[var(--bg-raised)] px-4 text-sm font-bold text-[var(--text-strong)] hover:bg-[var(--bg-sunken)]">
                Use the pinned position instead
              </button>
            </div>
          </div>
        )}
        {geo.state === 'error' && (
          <p role="alert" className="mt-2 rounded-xl border-2 border-[var(--status-talks)] bg-[var(--status-talks-soft)] p-3 text-[15px] font-semibold text-[var(--status-talks-ink)]">{geo.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="landmark" className="flex items-center gap-2 text-base font-semibold text-[var(--text-strong)]">
          Landmark or bypass notice
          <span className="rounded-full bg-[var(--bg-sunken)] px-2 py-0.5 text-xs font-semibold text-[var(--text-muted)]">optional</span>
        </label>
        <div className="mt-2">
          <input id="landmark" type="text" value={landmark} onChange={(e) => onLandmark(e.target.value)} className={inputClass}
            placeholder="e.g. Opposite fuel plaza, near the bypass turn" />
        </div>

        {/* Landmarks that really are around the chosen venue. While they load, or when none are found, the general ideas stay */}
        {(landmarks.length > 0 || landmarksLoading) && anchor && (
          <p className="mt-3 flex items-center gap-2 text-sm font-semibold text-[var(--text-muted)]" aria-live="polite">
            {landmarksLoading ? <><Loader2 aria-hidden className="h-4 w-4 animate-spin" /> Looking for landmarks near {anchor.title}</> : <>Landmarks near {anchor.title}</>}
          </p>
        )}
        <div className="mt-2 flex flex-wrap gap-2" aria-label="Landmark ideas">
          {landmarks.map((l) => {
            const text = `Near ${l.name}`;
            const on = landmark === text;
            const Icon = LANDMARK_ICON[l.type];
            return (
              <button key={`${l.type}-${l.name}`} type="button" onClick={() => onLandmark(text)} aria-pressed={on}
                className={`flex min-h-[48px] items-center gap-2 rounded-full border-2 py-1 pl-3 pr-4 text-left text-sm font-semibold transition-colors ${
                  on
                    ? 'border-[var(--brand)] bg-[var(--brand)] text-white'
                    : 'border-[var(--line-strong)] bg-[var(--bg-raised)] text-[var(--text-strong)] hover:border-[var(--brand)] hover:bg-[var(--brand-soft)]'}`}>
                <Icon aria-hidden className={`h-5 w-5 flex-shrink-0 ${on ? 'text-white' : 'text-[var(--brand)]'}`} />
                <span className="min-w-0">
                  <span className="block max-w-[15rem] truncate">{l.name}</span>
                  <span className={`block text-xs font-medium ${on ? 'text-white/80' : 'text-[var(--text-muted)]'}`}>{l.label}, {formatDistance(l.distanceM)} away</span>
                </span>
              </button>
            );
          })}
          {landmarks.length === 0 && !landmarksLoading && ideas.map((idea) => (
            <button key={idea} type="button" onClick={() => onLandmark(idea)}
              className={`min-h-[44px] rounded-full border-2 px-4 text-sm font-semibold transition-colors ${
                landmark === idea
                  ? 'border-[var(--brand)] bg-[var(--brand)] text-white'
                  : 'border-[var(--line-strong)] bg-[var(--bg-raised)] text-[var(--text-strong)] hover:border-[var(--brand)] hover:bg-[var(--brand-soft)]'}`}>
              {idea}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
