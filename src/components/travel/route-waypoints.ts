import type * as GeoJSON from 'geojson';
import type { CateringEvent } from '@/types/catering';
import { detectCityLocation } from '@/services/venue-suggestions';

export interface RouteStop {
  id: string;
  order: number;
  kind: 'origin' | 'waypoint' | 'bypass' | 'destination';
  name: string;
  /** Short main-area tag shown directly on the map beside the pin */
  areaLabel: string;
  /** Radius in km for the translucent area highlight circle around this stop */
  areaRadiusKm: number;
  role: string;
  note: string;
  lng: number;
  lat: number;
  /** Normalized progress position 0..1 along the full road */
  progress: number;
}

export interface EventRoutePlan {
  stops: RouteStop[];
  /** Default coordinate polyline if live OSRM road fetch fails or is offline */
  fallbackPath: [number, number][];
  approxKm: number;
  corridorName: string;
}

const KNOWN_ROUTES: Record<string, EventRoutePlan> = {
  'evt-verma-wedding': {
    corridorName: 'NH48 via Kotputli & Behror Bypass',
    approxKm: 132,
    stops: [
      {
        id: 'stop-origin',
        order: 0,
        kind: 'origin',
        name: 'Central Kitchen Base, Delhi',
        areaLabel: 'Delhi Base',
        areaRadiusKm: 3.2,
        role: 'Depart 4:00 AM',
        note: 'Load tandoor drums, LP cylinders & packed handis via NH48 ramp.',
        lng: 77.125,
        lat: 28.545,
        progress: 0,
      },
      {
        id: 'stop-kherki',
        order: 1,
        kind: 'waypoint',
        name: 'Kherki Daula Toll, Gurugram',
        areaLabel: 'Gurugram',
        areaRadiusKm: 3.5,
        role: 'NH48 Toll · 28 km',
        note: 'Mainline FASTag heavy lane — keep left toward Manesar.',
        lng: 76.983,
        lat: 28.395,
        progress: 0.22,
      },
      {
        id: 'stop-manesar',
        order: 2,
        kind: 'waypoint',
        name: 'Manesar IMT Highway Hub',
        areaLabel: 'Manesar',
        areaRadiusKm: 3.4,
        role: 'Expressway · 42 km',
        note: 'Wide multi-lane freight stretch; clear overhead bridges.',
        lng: 76.935,
        lat: 28.352,
        progress: 0.34,
      },
      {
        id: 'stop-dharuhera',
        order: 3,
        kind: 'waypoint',
        name: 'Dharuhera Highway Plaza',
        areaLabel: 'Dharuhera',
        areaRadiusKm: 3.6,
        role: 'Refuel Bay · 64 km',
        note: 'Recommended 10-min cold-chain seal & tyre check stop.',
        lng: 76.794,
        lat: 28.206,
        progress: 0.54,
      },
      {
        id: 'stop-kotputli',
        order: 4,
        kind: 'bypass',
        name: 'Kotputli – Behror Bypass',
        areaLabel: 'Kotputli Bypass',
        areaRadiusKm: 4.2,
        role: 'Heavy Bypass · 108 km',
        note: 'Stay on elevated highway bypass; avoid Behror interior lanes.',
        lng: 76.505,
        lat: 27.975,
        progress: 0.81,
      },
      {
        id: 'stop-dest',
        order: 5,
        kind: 'destination',
        name: 'Heritage Haveli Banquet',
        areaLabel: 'Behror Venue',
        areaRadiusKm: 3.2,
        role: 'Report 5:30 AM · 132 km',
        note: 'Opposite Milestone 118, behind HP Fuel Plaza service gate.',
        lng: 76.281,
        lat: 27.887,
        progress: 1,
      },
    ],
    fallbackPath: [
      [77.125, 28.545],
      [77.048, 28.485],
      [76.983, 28.395],
      [76.895, 28.31],
      [76.794, 28.206],
      [76.645, 28.08],
      [76.505, 27.975],
      [76.385, 27.92],
      [76.281, 27.887],
    ],
  },
  'evt-mehta-anniversary': {
    corridorName: 'SG Highway Express & Bopal Bypass',
    approxKm: 24,
    stops: [
      {
        id: 'stop-origin',
        order: 0,
        kind: 'origin',
        name: 'Sargasan Kitchen Hub',
        areaLabel: 'Gandhinagar',
        areaRadiusKm: 1.2,
        role: 'Depart 4:45 AM',
        note: 'Sarkhej–Gandhinagar Highway wide service approach.',
        lng: 72.616,
        lat: 23.185,
        progress: 0,
      },
      {
        id: 'stop-vaishnodevi',
        order: 1,
        kind: 'waypoint',
        name: 'Vaishnodevi Circle Flyover',
        areaLabel: 'Vaishnodevi',
        areaRadiusKm: 1.1,
        role: 'SP Ring · 8 km',
        note: 'Keep center carriageway over SP Ring Road interchange.',
        lng: 72.539,
        lat: 23.133,
        progress: 0.34,
      },
      {
        id: 'stop-sola',
        order: 2,
        kind: 'waypoint',
        name: 'Sola Bhagwat Crossing',
        areaLabel: 'Sola · SG Hwy',
        areaRadiusKm: 1.1,
        role: 'SG Highway · 15 km',
        note: 'Smooth multi-lane approach; avoid interior service markets.',
        lng: 72.521,
        lat: 23.072,
        progress: 0.66,
      },
      {
        id: 'stop-bopal',
        order: 3,
        kind: 'bypass',
        name: 'Thaltej – Bopal Approach',
        areaLabel: 'Thaltej Bypass',
        areaRadiusKm: 1.1,
        role: 'Bypass Turn · 21 km',
        note: 'Turn toward Iskcon service road for wide unloading bay.',
        lng: 72.502,
        lat: 23.042,
        progress: 0.87,
      },
      {
        id: 'stop-dest',
        order: 4,
        kind: 'destination',
        name: 'Shubham Greens Party Plot',
        areaLabel: 'Iskcon Cross Rd',
        areaRadiusKm: 1.0,
        role: 'Venue · 24 km',
        note: 'Enter rear catering dock near Iskcon Cross Road.',
        lng: 72.507,
        lat: 23.027,
        progress: 1,
      },
    ],
    fallbackPath: [
      [72.616, 23.185],
      [72.575, 23.158],
      [72.539, 23.133],
      [72.529, 23.103],
      [72.521, 23.072],
      [72.502, 23.042],
      [72.507, 23.027],
    ],
  },
};

function haversineKm(lng1: number, lat1: number, lng2: number, lat2: number): number {
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(lat2 - lat1);
  const dLon = rad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(a));
}

/**
 * Resolves a realistic highway route and intermediate waypoints for any booking
 * (preset flagship corridors or dynamically generated from city coordinates).
 */
export function buildEventRoutePlan(event: CateringEvent): EventRoutePlan {
  const preset = KNOWN_ROUTES[event.id];
  if (preset) return preset;

  const dest = detectCityLocation(event.venueAddress) ?? {
    city: 'Hyderabad',
    state: 'Telangana',
    lat: 17.385,
    lon: 78.4867,
  };

  // Regional kitchen base ~18 km along the approach corridor so intermediate stops read clearly
  const originLng = dest.lon - 0.14;
  const originLat = dest.lat + 0.11;
  const mid1Lng = originLng + (dest.lon - originLng) * 0.36;
  const mid1Lat = originLat + (dest.lat - originLat) * 0.33 + 0.015;
  const mid2Lng = originLng + (dest.lon - originLng) * 0.72;
  const mid2Lat = originLat + (dest.lat - originLat) * 0.74 - 0.01;

  const approxKm = Math.max(
    12,
    Math.round(haversineKm(originLng, originLat, dest.lon, dest.lat) * 1.2),
  );
  const venueShort = event.venueAddress.split(',')[0] || dest.city;

  return {
    corridorName: event.macroRouteCorridor?.trim() || `${dest.city} Outer Ring Highway`,
    approxKm,
    stops: [
      {
        id: 'stop-origin',
        order: 0,
        kind: 'origin',
        name: `${dest.city} Kitchen Hub`,
        areaLabel: `${dest.city} Base`,
        areaRadiusKm: 1.5,
        role: 'Start · 0 km',
        note: 'Depart base dock with loaded equipment & sealed crates.',
        lng: originLng,
        lat: originLat,
        progress: 0,
      },
      {
        id: 'stop-highway',
        order: 1,
        kind: 'waypoint',
        name: `${dest.city} Ring Toll Junction`,
        areaLabel: `${dest.city} Ring`,
        areaRadiusKm: 1.6,
        role: `${Math.round(approxKm * 0.35)} km`,
        note: 'Enter wide arterial highway corridor for heavy vehicles.',
        lng: mid1Lng,
        lat: mid1Lat,
        progress: 0.36,
      },
      {
        id: 'stop-bypass',
        order: 2,
        kind: 'bypass',
        name: event.bypassTown?.trim() || `${dest.city} Outer Bypass`,
        areaLabel: 'Outer Bypass',
        areaRadiusKm: 1.6,
        role: `${Math.round(approxKm * 0.72)} km`,
        note: 'Stay on outer bypass; avoid narrow market shortcuts.',
        lng: mid2Lng,
        lat: mid2Lat,
        progress: 0.72,
      },
      {
        id: 'stop-dest',
        order: 3,
        kind: 'destination',
        name: venueShort,
        areaLabel: venueShort.slice(0, 18),
        areaRadiusKm: 1.4,
        role: `${approxKm} km · Arrival`,
        note: event.venueLandmark?.trim() || event.venueAddress,
        lng: dest.lon,
        lat: dest.lat,
        progress: 1,
      },
    ],
    fallbackPath: [
      [originLng, originLat],
      [mid1Lng, mid1Lat],
      [mid2Lng, mid2Lat],
      [dest.lon, dest.lat],
    ],
  };
}

/** Generates GeoJSON circle polygons around each major highway stop to highlight main areas on the map. */
export function buildAreaHighlightsGeoJson(stops: RouteStop[]): GeoJSON.FeatureCollection {
  const steps = 32;
  const features: GeoJSON.Feature[] = stops.map((stop) => {
    const latRad = (stop.lat * Math.PI) / 180;
    const dLat = stop.areaRadiusKm / 111.32;
    const dLng = stop.areaRadiusKm / (111.32 * Math.cos(latRad));
    const ring: [number, number][] = [];
    for (let i = 0; i <= steps; i++) {
      const theta = (i / steps) * 2 * Math.PI;
      ring.push([stop.lng + Math.cos(theta) * dLng, stop.lat + Math.sin(theta) * dLat]);
    }
    const zoneColor =
      stop.kind === 'origin'
        ? '#1E8E3E'
        : stop.kind === 'destination'
          ? '#EA4335'
          : stop.kind === 'bypass'
            ? '#F9AB00'
            : '#1A73E8';

    return {
      type: 'Feature',
      id: stop.id,
      properties: {
        stopId: stop.id,
        name: stop.areaLabel,
        zoneColor,
      },
      geometry: {
        type: 'Polygon',
        coordinates: [ring],
      },
    };
  });

  return {
    type: 'FeatureCollection',
    features,
  };
}

/**
 * Fetches actual drivable highway geometry connecting all stops from public OSRM,
 * falling back cleanly to the coordinate path when offline or unreachable.
 */
export async function fetchRoadGeometry(
  stops: RouteStop[],
  signal?: AbortSignal,
): Promise<{ coordinates: [number, number][]; distanceKm?: number; durationMin?: number; isLiveRoad: boolean }> {
  const fallback = stops.map((s) => [s.lng, s.lat] as [number, number]);
  if (stops.length < 2) {
    return { coordinates: fallback, isLiveRoad: false };
  }

  const coordsParam = stops.map((s) => `${s.lng},${s.lat}`).join(';');
  const url = `https://router.project-osrm.org/route/v1/driving/${coordsParam}?overview=full&geometries=geojson`;

  try {
    const res = await fetch(url, { signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const route = data?.routes?.[0];
    const coords = route?.geometry?.coordinates;
    if (Array.isArray(coords) && coords.length >= 2) {
      return {
        coordinates: coords as [number, number][],
        distanceKm: typeof route.distance === 'number' ? Math.round(route.distance / 1000) : undefined,
        durationMin: typeof route.duration === 'number' ? Math.round(route.duration / 60) : undefined,
        isLiveRoad: true,
      };
    }
  } catch {
    // Offline or OSRM rate limit — fallback gracefully to waypoint coordinates
  }

  return { coordinates: fallback, isLiveRoad: false };
}
