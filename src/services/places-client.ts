import type { PlaceSuggestion } from './venue-suggestions';

/** Browser side of the places search: thin wrappers over /api/places and the Geolocation API. */

export interface Coords { lat: number; lon: number; accuracy: number }
export type GeoFailure = 'denied' | 'unavailable' | 'timeout' | 'unsupported';

/** Beyond this the fix is an area, not a spot (typical for a laptop with no GPS, which reports kilometres). */
export const COARSE_M = 2000;

export async function searchPlaces(query: string, opts: { signal?: AbortSignal; near?: Coords | null } = {}): Promise<PlaceSuggestion[]> {
  const p = new URLSearchParams({ q: query });
  if (opts.near) { p.set('lat', String(opts.near.lat)); p.set('lon', String(opts.near.lon)); }
  const res = await fetch(`/api/places?${p}`, { signal: opts.signal });
  if (!res.ok) throw new Error('places unavailable');
  return ((await res.json()) as { places: PlaceSuggestion[] }).places;
}

/** The address at a point (street level, or area level when the position is only approximate), or null. */
export async function reversePlace(c: Pick<Coords, 'lat' | 'lon'>, level: 'street' | 'city' = 'street', signal?: AbortSignal): Promise<PlaceSuggestion | null> {
  const res = await fetch(`/api/places?lat=${c.lat}&lon=${c.lon}${level === 'city' ? '&level=city' : ''}`, { signal });
  if (!res.ok) throw new Error('places unavailable');
  return ((await res.json()) as { places: PlaceSuggestion[] }).places[0] ?? null;
}

/** Banquet halls, wedding halls, lawns and hotels around a point, nearest first. */
export async function nearbyVenues(c: Pick<Coords, 'lat' | 'lon'>, city: string, signal?: AbortSignal): Promise<PlaceSuggestion[]> {
  const p = new URLSearchParams({ nearby: '1', lat: String(c.lat), lon: String(c.lon), city });
  const res = await fetch(`/api/places?${p}`, { signal });
  if (!res.ok) throw new Error('places unavailable');
  return ((await res.json()) as { places: PlaceSuggestion[] }).places;
}

export type LandmarkType = 'worship' | 'station' | 'bus' | 'fuel' | 'hospital' | 'mall';
export interface Landmark { name: string; type: LandmarkType; label: string; distanceM: number }

/** Temples, stations, petrol pumps and the like within about 4 km of a venue, nearest first. */
export async function landmarksNear(c: Pick<Coords, 'lat' | 'lon'>, signal?: AbortSignal): Promise<Landmark[]> {
  const res = await fetch(`/api/places?landmarks=1&lat=${c.lat.toFixed(5)}&lon=${c.lon.toFixed(5)}`, { signal });
  if (!res.ok) throw new Error('places unavailable');
  return ((await res.json()) as { landmarks: Landmark[] }).landmarks;
}

/**
 * The most accurate position the device can give. It listens for fixes and keeps the best one,
 * stopping as soon as one is good enough (a phone's GPS usually settles within a few seconds).
 * Rejects with a GeoFailure the UI can explain in plain words.
 */
export function getBestCoords(opts: { goodEnoughM?: number; maxWaitMs?: number } = {}): Promise<Coords> {
  const goodEnough = opts.goodEnoughM ?? 100;
  const maxWait = opts.maxWaitMs ?? 9000;
  return new Promise((resolve, reject) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) return reject('unsupported' as GeoFailure);
    let best: Coords | null = null;
    let done = false;
    let watchId = -1;
    const stop = () => { done = true; clearTimeout(timer); if (watchId >= 0) navigator.geolocation.clearWatch(watchId); };
    const finish = () => { if (done) return; stop(); if (best) resolve(best); else reject('timeout' as GeoFailure); };
    const timer = setTimeout(finish, maxWait);
    watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const c = { lat: pos.coords.latitude, lon: pos.coords.longitude, accuracy: pos.coords.accuracy };
        if (!best || c.accuracy < best.accuracy) best = c;
        if (c.accuracy <= goodEnough) finish();
      },
      (err) => {
        if (done) return;
        if (best) return finish();
        stop();
        reject((err.code === err.PERMISSION_DENIED ? 'denied' : err.code === err.TIMEOUT ? 'timeout' : 'unavailable') as GeoFailure);
      },
      { enableHighAccuracy: true, timeout: maxWait, maximumAge: 0 },
    );
  });
}

/** True when the browser has already been allowed to share location, so detection needs no prompt. */
export async function locationAlreadyAllowed(): Promise<boolean> {
  try {
    if (!navigator.permissions) return false;
    return (await navigator.permissions.query({ name: 'geolocation' as PermissionName })).state === 'granted';
  } catch {
    return false;
  }
}
