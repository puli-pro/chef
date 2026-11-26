import { NextRequest, NextResponse } from 'next/server';
import { distanceM, normalizeNominatim, normalizePhoton } from '@/services/places-normalize';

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
 *   GET /api/places?landmarks=1&lat=..&lon=..           landmarks within 4 km of a venue, nearest first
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

/** What a truck driver recognises from the road. `q` matches names, `tag` limits the kind of place. */
const LANDMARK_QUERIES = [
  { q: 'temple', tag: 'amenity:place_of_worship', type: 'worship', label: 'Temple' },
  { q: 'mandir', tag: 'amenity:place_of_worship', type: 'worship', label: 'Temple' },
  { q: 'station', tag: 'railway:station', type: 'station', label: 'Station' },
  { q: 'bus', tag: 'amenity:bus_station', type: 'bus', label: 'Bus stand' },
  { q: 'petrol', tag: 'amenity:fuel', type: 'fuel', label: 'Petrol pump' },
  { q: 'hospital', tag: 'amenity:hospital', type: 'hospital', label: 'Hospital' },
  { q: 'mall', tag: 'shop:mall', type: 'mall', label: 'Mall' },
];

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
    // Landmarks around a venue (temples, stations, petrol pumps, hospitals, malls), nearest first.
    // A small box around the venue plus an OpenStreetMap tag keeps every result genuinely close.
    if (sp.get('landmarks') && here) {
      const d = 0.04;   // about 4 km each way
      const lists = await Promise.all(
        LANDMARK_QUERIES.map((lq) => {
          const u = new URL(`${BASE}/api/`);
          u.searchParams.set('q', lq.q);
          u.searchParams.set('limit', '8');
          u.searchParams.set('lang', 'en');
          u.searchParams.set('osm_tag', lq.tag);
          u.searchParams.set('bbox', [here.lon - d, here.lat - d, here.lon + d, here.lat + d].map((n) => n.toFixed(4)).join(','));
          return photon(u.toString(), false)
            .then((j) => ((j as { features?: { properties?: { name?: string }; geometry?: { coordinates?: [number, number] } }[] }).features ?? [])
              .filter((f) => f.properties?.name && f.geometry?.coordinates)
              .map((f) => ({
                name: f.properties!.name!.trim(),
                type: lq.type,
                label: lq.label,
                distanceM: Math.round(distanceM(here, { lat: f.geometry!.coordinates![1], lon: f.geometry!.coordinates![0] })),
              })))
            .catch(() => []);
        }),
      );
      const seen = new Set<string>();
      const perType = new Map<string, number>();
      const landmarks = lists.flat()
        .filter((l) => l.distanceM <= 4000)
        .sort((a, b) => a.distanceM - b.distanceM)
        .filter((l) => { const k = l.name.toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; })
        .filter((l) => { const n = perType.get(l.type) ?? 0; if (n >= 2) return false; perType.set(l.type, n + 1); return true; })
        .slice(0, 8);
      return NextResponse.json({ landmarks }, { headers: { 'Cache-Control': 'private, max-age=600' } });
    }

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
      let places = await photon(u.toString(), true)
        .catch(() => new Promise((r) => setTimeout(r, 400)).then(() => photon(u.toString(), true)))   // one quick retry
        .then((j) => normalizePhoton(j, { reverse: true, city: cityLevel }))
        .catch(() => null);
      // Photon busy or empty: ask OpenStreetMap's Nominatim instead, so the chef gets a name, never bare coordinates
      if (!places?.length && !cityLevel) {
        const n = new URL('https://nominatim.openstreetmap.org/reverse');
        n.searchParams.set('format', 'jsonv2');
        n.searchParams.set('lat', here.lat.toFixed(5));
        n.searchParams.set('lon', here.lon.toFixed(5));
        n.searchParams.set('zoom', '18');
        n.searchParams.set('addressdetails', '1');
        n.searchParams.set('accept-language', 'en');
        places = await photon(n.toString(), true).then((j) => normalizeNominatim(j)).catch(() => places);
      }
      if (!places) throw new Error('reverse failed');
      return NextResponse.json({ places }, { headers: { 'Cache-Control': 'no-store' } });
    }

    return NextResponse.json({ error: 'bad_request' }, { status: 400 });
  } catch {
    return NextResponse.json({ error: 'unavailable' }, { status: 502 });
  }
}
