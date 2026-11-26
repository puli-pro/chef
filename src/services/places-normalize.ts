import { nearestKnownCity, type PlaceSuggestion } from './venue-suggestions';

/**
 * Pure helpers that turn a Photon (OpenStreetMap) GeoJSON response into the app's suggestions.
 * No I/O. Kept apart from the route so the provider can be swapped without touching the UI.
 */

/** Straight-line distance in metres between two points (haversine). */
export function distanceM(a: { lat: number; lon: number }, b: { lat: number; lon: number }): number {
  const R = 6371000;
  const rad = (d: number) => (d * Math.PI) / 180;
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lon - a.lon) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Short distance text: "35 m", "1.2 km", "48 km". */
export function formatDistance(m: number): string {
  if (m < 1000) return `${Math.max(10, Math.round(m / 10) * 10)} m`;
  return `${(m / 1000).toFixed(m < 10000 ? 1 : 0)} km`;
}

interface PhotonProps {
  osm_key?: string; osm_value?: string; type?: string;
  name?: string; street?: string; housenumber?: string; district?: string; locality?: string;
  city?: string; county?: string; state?: string; postcode?: string; country?: string; countrycode?: string;
}
interface PhotonFeature { properties?: PhotonProps; geometry?: { coordinates?: [number, number] } }

/** Places a caterer is likely to cook for: stay on the venue icon for these OSM keys. */
const VENUE_KEYS = new Set(['tourism', 'amenity', 'leisure', 'building', 'shop', 'office', 'historic', 'craft']);

const dedupe = (parts: (string | undefined)[]) => {
  const out: string[] = [];
  for (const p of parts) {
    const v = p?.trim();
    if (v && !out.some((o) => o.toLowerCase() === v.toLowerCase())) out.push(v);
  }
  return out;
};

interface NominatimReverse {
  name?: string; display_name?: string; lat?: string; lon?: string;
  address?: Record<string, string | undefined> & { country_code?: string };
}

/**
 * Backup for reverse lookups: OpenStreetMap's own Nominatim answers the same question as Photon,
 * so a busy Photon never leaves the chef with bare coordinates.
 */
export function normalizeNominatim(json: unknown): PlaceSuggestion[] {
  const r = json as NominatimReverse;
  const a = r?.address;
  if (!a || (a.country_code && a.country_code !== 'in')) return [];
  const street = [a.house_number, a.road].filter(Boolean).join(' ') || undefined;
  const area = a.neighbourhood || a.suburb || a.city_district;
  const city = a.city || a.town || a.village || a.municipality || a.state_district || a.county;
  const address = dedupe([street, area, city, a.state, a.postcode]).join(', ');
  const title = street || area || city || '';
  if (!address || !title) return [];
  return [{
    id: 'live-nominatim-0', kind: 'city', source: 'live', title,
    subtitle: dedupe([area, city, a.state]).filter((s) => s !== title).join(', '),
    address, city: city ?? '', lat: r.lat ? Number(r.lat) : undefined, lon: r.lon ? Number(r.lon) : undefined,
  }];
}

export function normalizePhoton(json: unknown, opts: { reverse?: boolean; city?: boolean } = {}): PlaceSuggestion[] {
  const features = ((json as { features?: PhotonFeature[] })?.features ?? []) as PhotonFeature[];
  const seen = new Set<string>();
  const out: PlaceSuggestion[] = [];

  for (const f of features) {
    const p = f.properties ?? {};
    if (p.countrycode && p.countrycode !== 'IN') continue;   // the product serves India
    const coords = f.geometry?.coordinates;
    // A street result carries the street's own name in `name`
    const streetName = p.street || (p.type === 'street' ? p.name : undefined);
    const street = [p.housenumber, streetName].filter(Boolean).join(' ') || undefined;
    const area = p.district || p.locality;
    const city = p.city || p.county || (opts.city ? p.name : '') || '';
    // Area level (for rough positions): a clean "City, State", never ward or mandal names
    if (opts.city) {
      const known = coords ? nearestKnownCity(coords[1], coords[0]) : null;
      const place = p.city || known?.city || (p.county && !/mandal|ward|tehsil|taluk|subdistrict/i.test(p.county) ? p.county : '') || p.state || p.name || '';
      if (!place) continue;
      out.push({
        id: `live-area-${out.length}`, kind: 'city', source: 'live', title: place,
        subtitle: place === p.state ? 'India' : (p.state ?? known?.state ?? ''),
        address: dedupe([place, p.state ?? known?.state]).join(', '), city: place, lat: coords?.[1], lon: coords?.[0],
      });
      continue;
    }
    const isPoi = !!p.name && p.type !== 'street' && p.name !== p.street && p.name !== p.city;

    const title = (isPoi ? p.name : street || p.name || area || city) ?? '';
    if (!title) continue;
    const subtitle = dedupe([isPoi ? street : undefined, area, city, p.state]).filter((s) => s !== title).join(', ');
    // A reverse lookup describes where you stand, so it never starts with a nearby shop's name
    // A village or town result is itself the answer ("Gunthanala"), so its name leads the address
    const placeName = opts.reverse && p.osm_key === 'place' ? p.name : undefined;
    const address = dedupe(opts.city
      ? [area, city, p.state]
      : opts.reverse
      ? [placeName, street, area, city, p.state, p.postcode]
      : [isPoi ? p.name : undefined, street, area, city, p.state]).join(', ');
    const key = `${title}|${subtitle}`.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);

    out.push({
      id: `live-${p.osm_key ?? 'x'}-${out.length}-${Math.round((coords?.[1] ?? 0) * 1e4)}`,
      kind: isPoi && VENUE_KEYS.has(p.osm_key ?? '') ? 'venue' : 'city',
      source: 'live',
      title,
      subtitle,
      address: address || title,
      city,
      lat: coords?.[1],
      lon: coords?.[0],
    });
  }
  return out;
}
