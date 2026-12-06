/**
 * Pure venue and place suggestions for the intake form. No I/O: the lists below are local, so
 * nothing the chef types leaves the device. A live places API can replace `suggestVenues` later
 * without touching the UI (same input, same output).
 */

export interface PlaceSuggestion {
  id: string;
  kind: 'venue' | 'city';
  /** Where the suggestion came from: the live places search or the offline fallback list. */
  source?: 'live' | 'offline';
  lat?: number;
  lon?: number;
  /** Straight-line distance from the user, in metres, when their position is known. */
  distanceM?: number;
  /** Main line, for example "Falaknuma Palace". */
  title: string;
  /** Second line, for example "Engine Bowli, Hyderabad, Telangana". */
  subtitle: string;
  /** What is written into the address field when picked. */
  address: string;
  city: string;
}

interface Venue { name: string; area: string; city: string; state: string; type: string }

const CITIES: { city: string; state: string; lat: number; lon: number }[] = [
  { city: 'Mumbai', lat: 19.076, lon: 72.8777, state: 'Maharashtra' }, { city: 'Pune', lat: 18.5204, lon: 73.8567, state: 'Maharashtra' }, { city: 'Nashik', lat: 19.9975, lon: 73.7898, state: 'Maharashtra' },
  { city: 'Nagpur', lat: 21.1458, lon: 79.0882, state: 'Maharashtra' }, { city: 'Lonavala', lat: 18.7546, lon: 73.4062, state: 'Maharashtra' }, { city: 'Thane', lat: 19.2183, lon: 72.9781, state: 'Maharashtra' },
  { city: 'New Delhi', lat: 28.6139, lon: 77.209, state: 'Delhi' }, { city: 'Gurugram', lat: 28.4595, lon: 77.0266, state: 'Haryana' }, { city: 'Noida', lat: 28.5355, lon: 77.391, state: 'Uttar Pradesh' },
  { city: 'Lucknow', lat: 26.8467, lon: 80.9462, state: 'Uttar Pradesh' }, { city: 'Jaipur', lat: 26.9124, lon: 75.7873, state: 'Rajasthan' }, { city: 'Udaipur', lat: 24.5854, lon: 73.7125, state: 'Rajasthan' },
  { city: 'Jodhpur', lat: 26.2389, lon: 73.0243, state: 'Rajasthan' }, { city: 'Alwar', lat: 27.553, lon: 76.6346, state: 'Rajasthan' }, { city: 'Ahmedabad', lat: 23.0225, lon: 72.5714, state: 'Gujarat' },
  { city: 'Surat', lat: 21.1702, lon: 72.8311, state: 'Gujarat' }, { city: 'Vadodara', lat: 22.3072, lon: 73.1812, state: 'Gujarat' }, { city: 'Rajkot', lat: 22.3039, lon: 70.8022, state: 'Gujarat' },
  { city: 'Hyderabad', lat: 17.385, lon: 78.4867, state: 'Telangana' }, { city: 'Warangal', lat: 17.9689, lon: 79.5941, state: 'Telangana' }, { city: 'Vijayawada', lat: 16.5062, lon: 80.648, state: 'Andhra Pradesh' },
  { city: 'Visakhapatnam', lat: 17.6868, lon: 83.2185, state: 'Andhra Pradesh' }, { city: 'Tirupati', lat: 13.6288, lon: 79.4192, state: 'Andhra Pradesh' }, { city: 'Chennai', lat: 13.0827, lon: 80.2707, state: 'Tamil Nadu' },
  { city: 'Coimbatore', lat: 11.0168, lon: 76.9558, state: 'Tamil Nadu' }, { city: 'Madurai', lat: 9.9252, lon: 78.1198, state: 'Tamil Nadu' }, { city: 'Bengaluru', lat: 12.9716, lon: 77.5946, state: 'Karnataka' },
  { city: 'Mysuru', lat: 12.2958, lon: 76.6394, state: 'Karnataka' }, { city: 'Kochi', lat: 9.9312, lon: 76.2673, state: 'Kerala' }, { city: 'Kolkata', lat: 22.5726, lon: 88.3639, state: 'West Bengal' },
  { city: 'Bhopal', lat: 23.2599, lon: 77.4126, state: 'Madhya Pradesh' }, { city: 'Indore', lat: 22.7196, lon: 75.8577, state: 'Madhya Pradesh' }, { city: 'Chandigarh', lat: 30.7333, lon: 76.7794, state: 'Chandigarh' },
];

const VENUES: Venue[] = [
  { name: 'Radisson Blu Grand Ballroom', area: 'Airport Expressway, Aerocity', city: 'New Delhi', state: 'Delhi', type: 'Hotel ballroom' },
  { name: 'Heritage Haveli Banquet', area: 'NH48, Behror Bypass', city: 'Alwar', state: 'Rajasthan', type: 'Banquet haveli' },
  { name: 'Shubham Greens Party Plot', area: 'SG Highway', city: 'Ahmedabad', state: 'Gujarat', type: 'Party plot' },
  { name: 'Joshi Farms & Resort', area: 'Old Pune Highway', city: 'Lonavala', state: 'Maharashtra', type: 'Farm and resort' },
  { name: 'Taj Lands End', area: 'Bandstand, Bandra West', city: 'Mumbai', state: 'Maharashtra', type: 'Hotel' },
  { name: 'ITC Maratha', area: 'Sahar Road, Andheri East', city: 'Mumbai', state: 'Maharashtra', type: 'Hotel' },
  { name: 'JW Marriott', area: 'Senapati Bapat Road', city: 'Pune', state: 'Maharashtra', type: 'Hotel' },
  { name: 'ITC Grand Chola', area: 'Guindy', city: 'Chennai', state: 'Tamil Nadu', type: 'Hotel' },
  { name: 'Falaknuma Palace', area: 'Engine Bowli', city: 'Hyderabad', state: 'Telangana', type: 'Palace' },
  { name: 'Hyderabad International Convention Centre', area: 'HITEC City', city: 'Hyderabad', state: 'Telangana', type: 'Convention centre' },
  { name: 'The Leela Palace', area: 'Lake Pichola', city: 'Udaipur', state: 'Rajasthan', type: 'Palace' },
  { name: 'Umaid Bhawan Palace', area: 'Circuit House Road', city: 'Jodhpur', state: 'Rajasthan', type: 'Palace' },
  { name: 'Rambagh Palace', area: 'Bhawani Singh Road', city: 'Jaipur', state: 'Rajasthan', type: 'Palace' },
  { name: 'The Leela Ambience', area: 'Ambience Island', city: 'Gurugram', state: 'Haryana', type: 'Hotel' },
  { name: 'Lalit Ashok', area: 'Kumara Krupa Road', city: 'Bengaluru', state: 'Karnataka', type: 'Hotel' },
  { name: 'Grand Hyatt', area: 'Bolgatty Island', city: 'Kochi', state: 'Kerala', type: 'Hotel' },
  { name: 'Marriage Hall near temple', area: 'Temple Road', city: 'Madurai', state: 'Tamil Nadu', type: 'Marriage hall' },
  { name: 'Kalyana Mandapam', area: 'Gandhi Nagar', city: 'Coimbatore', state: 'Tamil Nadu', type: 'Kalyana mandapam' },
  { name: 'Vivaha Vedika Function Hall', area: 'Benz Circle', city: 'Vijayawada', state: 'Andhra Pradesh', type: 'Function hall' },
  { name: 'Lawn and Party Plot', area: 'Ring Road', city: 'Surat', state: 'Gujarat', type: 'Party plot' },
  { name: 'Sai Mangal Karyalay', area: 'College Road', city: 'Nashik', state: 'Maharashtra', type: 'Mangal karyalay' },
  { name: 'Shree Lawns', area: 'Wardha Road', city: 'Nagpur', state: 'Maharashtra', type: 'Lawn' },
];

const clean = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();

/** Words of a query, lowercased, without punctuation. Used for matching and for highlighting. */
export const queryTokens = (q: string) => clean(q).split(' ').filter(Boolean);

function score(haystackTitle: string, haystackAll: string, tokens: string[]): number {
  if (!tokens.every((t) => haystackAll.includes(t))) return -1;
  let s = 0;
  const title = clean(haystackTitle);
  tokens.forEach((t) => {
    if (title.startsWith(t)) s += 6;
    else if (title.includes(` ${t}`)) s += 4;
    else if (title.includes(t)) s += 2;
    else s += 1;
  });
  return s;
}

/** Up to `limit` venues and places that match every word typed, best match first. */
export function suggestVenues(query: string, limit = 6): PlaceSuggestion[] {
  const tokens = queryTokens(query);
  if (tokens.join('').length < 2) return [];
  const out: (PlaceSuggestion & { s: number })[] = [];

  VENUES.forEach((v, i) => {
    const all = clean(`${v.name} ${v.area} ${v.city} ${v.state} ${v.type}`);
    const s = score(v.name, all, tokens);
    if (s >= 0) out.push({
      id: `venue-${i}`, kind: 'venue', title: v.name, subtitle: `${v.area}, ${v.city}, ${v.state}`,
      address: `${v.name}, ${v.area}, ${v.city}`, city: v.city, s: s + 3,
    });
  });
  CITIES.forEach((c, i) => {
    const all = clean(`${c.city} ${c.state}`);
    const s = score(c.city, all, tokens);
    if (s >= 0) out.push({
      id: `city-${i}`, kind: 'city', title: c.city, subtitle: c.state,
      address: `${c.city}, ${c.state}`, city: c.city, s,
    });
  });
  return out.sort((a, b) => b.s - a.s || a.title.localeCompare(b.title)).slice(0, limit).map(({ s: _s, ...p }) => p);
}

/** The city named in an address along with its coordinates, if it is one we know. */
export function detectCityLocation(address: string): { city: string; state: string; lat: number; lon: number } | null {
  const a = clean(address);
  return CITIES.find((c) => a.includes(clean(c.city))) ?? null;
}

/** The city named in an address, if it is one we know. */
export function detectCity(address: string): string | null {
  return detectCityLocation(address)?.city ?? null;
}

/** Landmark ideas that help a delivery truck, tuned to the city when we recognise it. */
export function landmarkIdeas(address: string): string[] {
  const city = detectCity(address);
  const base = city
    ? [`Near ${city} Railway Station`, `Near ${city} Airport road`, 'Opposite the fuel plaza', 'Behind the toll plaza']
    : ['Opposite the fuel plaza', 'Near the bypass turn', 'Behind the toll plaza', 'Near the railway station'];
  return base;
}

/**
 * The known city closest to a point, if one is within `maxKm`. Used to turn a rough position
 * ("somewhere in Telangana") into something a person recognises ("Hyderabad").
 */
export function nearestKnownCity(lat: number, lon: number, maxKm = 40): { city: string; state: string } | null {
  const rad = (d: number) => (d * Math.PI) / 180;
  let best: { city: string; state: string; km: number } | null = null;
  for (const c of CITIES) {
    const h = Math.sin(rad(c.lat - lat) / 2) ** 2 + Math.cos(rad(lat)) * Math.cos(rad(c.lat)) * Math.sin(rad(c.lon - lon) / 2) ** 2;
    const km = 2 * 6371 * Math.asin(Math.sqrt(h));
    if (km <= maxKm && (!best || km < best.km)) best = { city: c.city, state: c.state, km };
  }
  return best ? { city: best.city, state: best.state } : null;
}
