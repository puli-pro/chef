import type { Dish } from '@/types/catering';

export type DrizzleFlavor = 'ghee' | 'sambar' | 'chutney';

export interface ServedLeafItem {
  dish: Dish;
  /** CSS percentage left (12..88) */
  leftPct: number;
  /** CSS percentage top (18..82) */
  topPct: number;
  /** CSS width percentage relative to the 16:9 banana leaf container */
  widthPct: number;
  /** Slight natural plating tilt in degrees */
  rotateDeg: number;
  /** Static transparent PNG cutout path under /public */
  cutoutSrc: string | null;
}

const CUSTOM_WIDTH_PCT: Record<string, number> = {
  'dish-dosa': 27,
  'dish-pesarattu': 18,
  'dish-pongal-voda': 19,
  'dish-borugulu-bajji': 18,
  'dish-chutneys': 17,
  'dish-idly': 14,
  'dish-biryani': 16.5,
  'dish-pulihora': 15.5,
  'dish-curd-rice': 15.5,
  'dish-kobbari-annam': 15,
  'dish-tamota-bath': 15,
  'dish-upma': 14.5,
  'dish-papad': 14,
  'dish-butter-naan': 12.5,
};

/**
 * Places served PNG food cutouts cleanly in authentic South Indian wedding
 * leaf rows with natural scale and zero overlap.
 */
export function computeLeafCutouts(
  dishes: Dish[],
  surface: 'banana_leaf' | 'brass_thali' | 'silver_platter',
): ServedLeafItem[] {
  const leafZones: Record<NonNullable<Dish['leafPlacement']>, [number, number]> = {
    top_far_left: [16, 27],
    top_left: [28, 25],
    top_center: [49, 23],
    top_right: [71, 25],
    side: [85, 34],
    center: [50, 54],
    bottom_left: [24, 75],
    bottom_center: [49, 77],
    bottom_right: [73, 71],
  };

  const thaliZones: Record<NonNullable<Dish['leafPlacement']>, [number, number]> = {
    top_far_left: [22, 46],
    top_left: [29, 27],
    top_center: [50, 21],
    top_right: [71, 27],
    side: [80, 48],
    center: [50, 52],
    bottom_left: [29, 72],
    bottom_center: [50, 79],
    bottom_right: [71, 71],
  };

  const base = surface === 'banana_leaf' ? leafZones : thaliZones;
  const counts = new Map<string, number>();

  return dishes.map((dish, idx) => {
    const zone = dish.leafPlacement ?? 'center';
    const occ = counts.get(zone) ?? 0;
    counts.set(zone, occ + 1);
    const [bx, by] = base[zone];

    const stepX = occ === 0 ? 0 : (occ % 2 === 1 ? 1 : -1) * Math.ceil(occ / 2) * 12;
    const stepY = occ > 2 ? (occ % 2 === 0 ? 9 : -9) : 0;

    const leftPct = Math.min(86, Math.max(14, bx + stepX));
    const topPct = Math.min(80, Math.max(20, by + stepY));

    const defaultWidth = surface === 'banana_leaf' ? 12.2 : 16;
    const rawWidth = CUSTOM_WIDTH_PCT[dish.id] ?? defaultWidth;
    const widthPct = surface === 'banana_leaf' ? rawWidth : Math.min(26, rawWidth * 1.25);

    const rotateDeg =
      dish.id === 'dish-dosa' ? -8 : dish.id === 'dish-butter-naan' ? 12 : ((idx % 5) - 2) * 2.5;

    return {
      dish,
      leftPct,
      topPct,
      widthPct,
      rotateDeg,
      cutoutSrc: dish.id === 'dish-desi-ghee' ? null : `/images/food/cutouts/${dish.id}.png`,
    };
  });
}

/** Paints organic hand-drizzled ghee, spicy sambar, or coconut chutney onto the leaf canvas (Roll Call style). */
export function paintDrizzleStroke(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  prevX: number,
  prevY: number,
  flavor: DrizzleFlavor,
) {
  const palette: Record<DrizzleFlavor, { core: string; edge: string; speck: string }> = {
    ghee: {
      core: 'rgba(251, 191, 36, 0.88)',
      edge: 'rgba(245, 158, 11, 0.22)',
      speck: 'rgba(254, 243, 199, 0.85)',
    },
    sambar: {
      core: 'rgba(194, 65, 12, 0.84)',
      edge: 'rgba(154, 52, 18, 0.24)',
      speck: 'rgba(22, 101, 52, 0.78)',
    },
    chutney: {
      core: 'rgba(244, 247, 236, 0.92)',
      edge: 'rgba(187, 247, 208, 0.26)',
      speck: 'rgba(21, 128, 61, 0.82)',
    },
  };

  const tones = palette[flavor];
  const dist = Math.hypot(x - prevX, y - prevY);
  const steps = Math.max(1, Math.ceil(dist / 6));

  for (let s = 0; s <= steps; s++) {
    const t = s / steps;
    const ix = prevX + (x - prevX) * t + (Math.random() - 0.5) * 3;
    const iy = prevY + (y - prevY) * t + (Math.random() - 0.5) * 3;
    const r = flavor === 'ghee' ? 10 + Math.random() * 5 : 13 + Math.random() * 6;

    const grad = ctx.createRadialGradient(ix - 2, iy - 2, 1, ix, iy, r);
    grad.addColorStop(0, tones.core);
    grad.addColorStop(0.65, tones.core);
    grad.addColorStop(1, tones.edge);

    ctx.beginPath();
    ctx.ellipse(ix, iy, r, r * 0.78, Math.random() * Math.PI, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();

    if (Math.random() < 0.28) {
      ctx.beginPath();
      ctx.arc(
        ix + (Math.random() - 0.5) * r * 0.9,
        iy + (Math.random() - 0.5) * r * 0.7,
        1.5 + Math.random() * 1.4,
        0,
        Math.PI * 2,
      );
      ctx.fillStyle = tones.speck;
      ctx.fill();
    }
  }
}
