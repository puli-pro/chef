import { NextRequest, NextResponse } from 'next/server';
import { distanceM, normalizePhoton } from '@/services/places-normalize';

/**
 * Place search and reverse lookup for the intake form.
 *
 * The browser asks this route, and this route asks the places provider, so the chef's device never
 * talks to the provider directly and the provider (or a paid one with a key) can change through
 * `PLACES_BASE_URL` without touching the UI. Only the typed words, or the coordinates the chef chose
 * to share with "Use my current location", are forwarded. Nothing else about the chef or the customer is sent.
 *
 *   GET /api/places?q=leela+udaipur[&lat=..&lon=..]   search (lat/lon bias results toward the user)
 *   GET /api/places?lat=..&lon=..                      reverse: the street address at a point
 *   GET /api/places?lat=..&lon=..&level=city           reverse at area level (for coarse positions)
 *   GET /api/places?nearby=1&lat=..&lon=..&city=Pune   venues near a point, nearest first
 */
export const runtime = 'nodejs';

const BASE = (process.env.PLACES_BASE_URL || 'https://photon.komoot.io').replace(/\/$/, '');
const INDIA_BBOX = '68,6,98,36';   // west,south,east,north

const num = (v: string | null): number | null => {
  if (v == null || v === '') return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};
const inIndia = (lat: number, lon: number) => lat >= 6 && lat <= 36 && lon >= 68 && lon <= 98;

const NEARBY_TERMS = ['banquet hall', 'wedding hall', 'lawns', 'hotel'];
const NEARBY_RADIUS_M = 30000;

async function photon(url: string, reverse: boolean) {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'chef-os/2.0 (catering booking app)', Accept: 'application/json' },
    signal: AbortSignal.timeout(6000),
    // Search results can be reused for a short while; a reverse lookup is a person's position, never cache it
    cache: reverse ? 'no-store' : 'force-cache',
    next: reverse ? undefined : { revalidate: 300 },
  });
  if (!res.ok) throw new Error(`provider ${res.status}`);
  return res.json();
}

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const q = (sp.get('q') ?? '').trim().slice(0, 120);
  const lat = num(sp.get('lat'));
  const lon = num(sp.get('lon'));
  const city = (sp.get('city') ?? '').trim().replace(/[^\p{L}\p{N}\s.-]/gu, '').slice(0, 60);
  const here = lat != null && lon != null && inIndia(lat, lon) ? { lat, lon } : null;

  try {
    // Venues near a point: category searches qualified by the city, merged, filtered by distance, nearest first
    if (sp.get('nearby') && here && city) {
      const lists = await Promise.all(
        NEARBY_TERMS.map((term) => {
          const u = new URL(`${BASE}/api/`);
          u.searchParams.set('q', `${term} ${city}`);
          u.searchParams.set('limit', '8');
          u.searchParams.set('lang', 'en');
          u.searchParams.set('bbox', INDIA_BBOX);
          u.searchParams.set('lat', here.lat.toFixed(4));
          u.searchParams.set('lon', here.lon.toFixed(4));
          return photon(u.toString(), false).then((j) => normalizePhoton(j)).catch(() => []);
        }),
      );
      const seen = new Set<string>();
      const places = lists.flat()
        .filter((p) => p.lat != null && p.lon != null && p.kind === 'venue')
        .map((p) => ({ ...p, distanceM: Math.round(distanceM(here, { lat: p.lat!, lon: p.lon! })) }))
        .filter((p) => p.distanceM <= NEARBY_RADIUS_M)
        .filter((p) => { const k = p.title.toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; })
        .sort((a, b) => a.distanceM - b.distanceM)
        .slice(0, 8);
      return NextResponse.json({ places }, { headers: { 'Cache-Control': 'private, max-age=120' } });
    }

    if (q) {
      if (q.length < 2) return NextResponse.json({ places: [] });
      const u = new URL(`${BASE}/api/`);
      u.searchParams.set('q', q);
      u.searchParams.set('limit', '8');
      u.searchParams.set('lang', 'en');
      u.searchParams.set('bbox', INDIA_BBOX);
      if (here) {
        u.searchParams.set('lat', here.lat.toFixed(4));
        u.searchParams.set('lon', here.lon.toFixed(4));
      }
      const places = normalizePhoton(await photon(u.toString(), false));
      return NextResponse.json({ places }, { headers: { 'Cache-Control': 'private, max-age=120' } });
    }

    if (here) {
      const cityLevel = sp.get('level') === 'city';
      const u = new URL(`${BASE}/reverse`);
      u.searchParams.set('lat', here.lat.toFixed(5));
      u.searchParams.set('lon', here.lon.toFixed(5));
      u.searchParams.set('lang', 'en');
      u.searchParams.set('limit', '1');
      (cityLevel ? ['district', 'locality', 'city', 'county', 'state'] : ['street', 'district', 'locality', 'city']).forEach((l) => u.searchParams.append('layer', l));
      const places = normalizePhoton(await photon(u.toString(), true), { reverse: true, city: cityLevel });
      return NextResponse.json({ places }, { headers: { 'Cache-Control': 'no-store' } });
    }

    return NextResponse.json({ error: 'bad_request' }, { status: 400 });
  } catch {
    return NextResponse.json({ error: 'unavailable' }, { status: 502 });
  }
}
