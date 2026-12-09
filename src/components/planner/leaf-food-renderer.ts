import type { Dish } from '@/types/catering';

export type DrizzleFlavor = 'ghee' | 'sambar' | 'chutney';

export interface NormalizedDrizzlePoint {
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  flavor: DrizzleFlavor;
  seed: number;
}

export interface ServedLeafItem {
  dish: Dish;
  /** CSS percentage left (14..86) */
  leftPct: number;
  /** CSS percentage top (24..77) */
  topPct: number;
  /** CSS width percentage relative to the 16:9 banana leaf container */
  widthPct: number;
  /** Natural plating tilt in degrees */
  rotateDeg: number;
  /** Static transparent PNG cutout path under /public */
  cutoutSrc: string | null;
}

/**
 * Exact h/w aspect ratios measured from /public/images/food/cutouts/*.png
 * after rotation into plating orientation.
 */
const CUTOUT_BASE_RATIO: Record<string, number> = {
  'dish-idly': 0.947,
  'dish-dosa': 0.259,
  'dish-pesarattu': 0.578,
  'dish-pongal-voda': 0.497,
  'dish-borugulu-bajji': 0.769,
  'dish-upma': 0.993,
  'dish-pulihora': 0.886,
  'dish-tamota-bath': 0.895,
  'dish-kobbari-annam': 0.78,
  'dish-biryani': 0.801,
  'dish-curd-rice': 0.73,
  'dish-butter-naan': 1.527,
  'dish-papad': 1.004,
  'dish-banana-chips': 1.004,
  'dish-alugadda-fry': 0.549,
  'dish-alugadda-vepudu': 0.998,
  'dish-paneer-tikka': 1.636,
  'dish-badhusa': 0.633,
  'dish-boondi-laddu': 0.674,
  'dish-kaju-katli': 0.775,
  'dish-mysore-pak': 0.752,
  'dish-jalebi': 0.738,
};

/** Natural ideal widths (% of 16:9 stage width) before scaling to prevent overlap */
const NATURAL_WIDTH_PCT: Record<string, number> = {
  'dish-dosa': 22.5,
  'dish-pesarattu': 16.5,
  'dish-pongal-voda': 16.0,
  'dish-borugulu-bajji': 15.0,
  'dish-idly': 13.5,
  'dish-biryani': 14.5,
  'dish-pulihora': 13.5,
  'dish-curd-rice': 13.0,
  'dish-kobbari-annam': 13.0,
  'dish-tamota-bath': 13.5,
  'dish-upma': 12.0,
  'dish-papad': 12.5,
  'dish-butter-naan': 13.5,
  'dish-paneer-tikka': 13.5,
  'dish-alugadda-fry': 13.5,
  'dish-alugadda-vepudu': 12.0,
  'dish-banana-chips': 12.5,
  'dish-badhusa': 12.5,
  'dish-boondi-laddu': 12.0,
  'dish-kaju-katli': 12.5,
  'dish-mysore-pak': 12.5,
  'dish-jalebi': 13.0,
};

/** Items rotated sideways (~-75..78 deg) so tall vertical photos sit wider rather than taller */
const PLATING_TILT_DEG: Record<string, number> = {
  'dish-dosa': -5,
  'dish-pesarattu': -3,
  'dish-butter-naan': -74,
  'dish-paneer-tikka': -76,
};

const WET_DESSERT_CUP_IDS = new Set([
  'dish-rasmalai',
  'dish-double-ka-meetha',
  'dish-gulab-jamun',
]);

const CUP_CONDIMENT_IDS = new Set([
  'dish-chutneys',
  'dish-gongura-pachadi',
]);

const LOWER_STAPLE_IDS = new Set([
  'dish-idly',
  'dish-dosa',
  'dish-pesarattu',
  'dish-pongal-voda',
  'dish-upma',
  'dish-pulihora',
  'dish-tamota-bath',
  'dish-kobbari-annam',
  'dish-biryani',
  'dish-curd-rice',
  'dish-butter-naan',
]);

/** Returns true when a dish belongs in an ordered brushed-brass katori cup outside the leaf */
export function isKatoriCupDish(dish: Dish): boolean {
  if (dish.id === 'dish-desi-ghee') return false;
  if (dish.courseCategory === 'dal_lentils') return true;
  if (dish.courseCategory === 'main_curry') return true;
  if (WET_DESSERT_CUP_IDS.has(dish.id)) return true;
  if (CUP_CONDIMENT_IDS.has(dish.id)) return true;
  return false;
}

/**
 * Separates selected dishes into ordered outside-leaf brass katori rails
 * (top row: dals/pappus/curries; bottom row: chutneys & syrup sweets)
 * and solid dishes placed directly on the green banana leaf.
 */
export function splitLeafAndKatoriDishes(dishes: Dish[]): {
  topKatoriDishes: Dish[];
  bottomKatoriDishes: Dish[];
  leafDishes: Dish[];
} {
  const topKatoriDishes: Dish[] = [];
  const bottomKatoriDishes: Dish[] = [];
  const leafDishes: Dish[] = [];

  for (const dish of dishes) {
    if (dish.id === 'dish-desi-ghee') continue;
    if (dish.courseCategory === 'dal_lentils' || dish.courseCategory === 'main_curry') {
      topKatoriDishes.push(dish);
    } else if (CUP_CONDIMENT_IDS.has(dish.id) || WET_DESSERT_CUP_IDS.has(dish.id)) {
      bottomKatoriDishes.push(dish);
    } else {
      leafDishes.push(dish);
    }
  }

  // Authentic order on top katori rail: Sambar first, then Pappus/Dal, then Curries
  topKatoriDishes.sort((a, b) => {
    const rank = (d: Dish) =>
      d.id === 'dish-sambar'
        ? 0
        : d.courseCategory === 'dal_lentils'
          ? 1
          : 2;
    return rank(a) - rank(b);
  });

  // Bottom katori rail: Chutneys/Pachadi left, Syrup sweets right
  bottomKatoriDishes.sort((a, b) => {
    const rank = (d: Dish) => (CUP_CONDIMENT_IDS.has(d.id) ? 0 : 1);
    return rank(a) - rank(b);
  });

  return { topKatoriDishes, bottomKatoriDishes, leafDishes };
}

function effectiveDimensions(
  dishId: string,
  targetWidthPct: number,
  rotateDeg: number,
): { boxWidthPct: number; boxHeightPct: number } {
  const baseRatio = CUTOUT_BASE_RATIO[dishId] ?? 0.85;
  const sideways = Math.abs(rotateDeg) >= 55;
  const visualRatioHOverW = sideways ? 1 / baseRatio : baseRatio;
  // Wait: in CSS, <img> width is widthPct, while its rotated bounding box width swaps when ~75 deg
  const cssWidthPct = sideways ? targetWidthPct * baseRatio : targetWidthPct;
  // Height % inside a 16:9 stage: h% = w_css% * (16/9) * rawRatio (unrotated) or box ratio after rotation
  const boxWidthPct = targetWidthPct;
  const boxHeightPct = boxWidthPct * (16 / 9) * visualRatioHOverW;
  return { boxWidthPct, boxHeightPct, cssWidthPct } as {
    boxWidthPct: number;
    boxHeightPct: number;
  };
}

function computeCssWidthForBoxWidth(dishId: string, boxWidthPct: number, rotateDeg: number): number {
  const baseRatio = CUTOUT_BASE_RATIO[dishId] ?? 0.85;
  const sideways = Math.abs(rotateDeg) >= 55;
  return sideways ? boxWidthPct * baseRatio : boxWidthPct;
}

function packHorizontalRow(
  rowDishes: Dish[],
  rowTopPct: number,
  leftBoundPct: number,
  rightBoundPct: number,
  maxRowHeightPct: number,
  surface: 'banana_leaf' | 'brass_thali' | 'silver_platter',
): ServedLeafItem[] {
  if (rowDishes.length === 0) return [];
  const usableSpan = rightBoundPct - leftBoundPct;
  const gapPct = rowDishes.length >= 6 ? 1.5 : 2.4;

  const prepared = rowDishes.map((dish, idx) => {
    const rotateDeg = PLATING_TILT_DEG[dish.id] ?? ((idx % 5) - 2) * 1.8;
    const naturalBoxW = NATURAL_WIDTH_PCT[dish.id] ?? 12.2;
    const baseRatio = CUTOUT_BASE_RATIO[dish.id] ?? 0.85;
    const sideways = Math.abs(rotateDeg) >= 55;
    const visualRatio = sideways ? 1 / baseRatio : baseRatio;

    // Respect vertical row height limit so rows never touch vertically
    const maxWByHeight = maxRowHeightPct / ((16 / 9) * visualRatio);
    const boosted = surface === 'banana_leaf' ? naturalBoxW : Math.min(20, naturalBoxW * 1.12);
    const cappedBoxW = Math.min(boosted, maxWByHeight);

    return { dish, rotateDeg, boxW: cappedBoxW };
  });

  const totalRawWidth = prepared.reduce((acc, p) => acc + p.boxW, 0);
  const totalGaps = gapPct * Math.max(0, prepared.length - 1);
  const availableForItems = Math.max(12, usableSpan - totalGaps);
  const scale = totalRawWidth > availableForItems ? availableForItems / totalRawWidth : 1;

  const finalWidths = prepared.map((p) => p.boxW * scale);
  const finalTotalSpan = finalWidths.reduce((a, b) => a + b, 0) + totalGaps;
  let cursorX = leftBoundPct + (usableSpan - finalTotalSpan) / 2;

  return prepared.map((p, idx) => {
    const boxW = finalWidths[idx];
    const leftPct = cursorX + boxW / 2;
    cursorX += boxW + gapPct;

    return {
      dish: p.dish,
      leftPct,
      topPct: rowTopPct,
      widthPct: computeCssWidthForBoxWidth(p.dish.id, boxW, p.rotateDeg),
      rotateDeg: p.rotateDeg,
      cutoutSrc: `/images/food/cutouts/${p.dish.id}.png`,
    };
  });
}

/**
 * Places solid PNG food cutouts on the banana leaf in non-overlapping horizontal rows
 * synced cleanly to the leaf's natural upper/lower ribs and green elliptical bounds.
 */
export function computeLeafCutouts(
  dishes: Dish[],
  surface: 'banana_leaf' | 'brass_thali' | 'silver_platter',
): ServedLeafItem[] {
  const leafOnly = dishes.filter((d) => !isKatoriCupDish(d) && d.id !== 'dish-desi-ghee');
  if (leafOnly.length === 0) return [];

  const upperItems: Dish[] = [];
  const lowerItems: Dish[] = [];

  for (const d of leafOnly) {
    if (LOWER_STAPLE_IDS.has(d.id) || d.courseCategory === 'rice_biryani' || d.courseCategory === 'bread_roti') {
      lowerItems.push(d);
    } else {
      upperItems.push(d);
    }
  }

  // Canonical left-to-right culinary order in each zone
  const orderIndex = (id: string) => {
    const order = [
      // Upper band left -> right
      'dish-borugulu-bajji',
      'dish-alugadda-fry',
      'dish-alugadda-vepudu',
      'dish-paneer-tikka',
      'dish-banana-chips',
      'dish-papad',
      'dish-boondi-laddu',
      'dish-badhusa',
      'dish-kaju-katli',
      'dish-mysore-pak',
      'dish-jalebi',
      // Lower band left -> right
      'dish-idly',
      'dish-pongal-voda',
      'dish-upma',
      'dish-pulihora',
      'dish-tamota-bath',
      'dish-kobbari-annam',
      'dish-curd-rice',
      'dish-biryani',
      'dish-butter-naan',
      'dish-pesarattu',
      'dish-dosa',
    ];
    const idx = order.indexOf(id);
    return idx === -1 ? 999 : idx;
  };

  upperItems.sort((a, b) => orderIndex(a.id) - orderIndex(b.id));
  lowerItems.sort((a, b) => orderIndex(a.id) - orderIndex(b.id));

  const xLeft = surface === 'banana_leaf' ? 17 : 22;
  const xRight = surface === 'banana_leaf' ? 87 : 78;

  // If few items in each band (<= 6), keep authentic 2-row sadya split (above & below midrib).
  // If > 6 in either band (someone serves 14–22 solid dishes simultaneously), expand smoothly to 3 rows
  // so nothing ever stacks or collides horizontally or vertically.
  if (upperItems.length <= 6 && lowerItems.length <= 6) {
    return [
      ...packHorizontalRow(upperItems, 32.5, xLeft + 2, xRight - 1, 25, surface),
      ...packHorizontalRow(lowerItems, 68.5, xLeft, xRight, 27, surface),
    ];
  }

  const combined = [...upperItems, ...lowerItems];
  const count = combined.length;
  const perRowA = Math.ceil(count / 3);
  const perRowB = Math.ceil((count - perRowA) / 2);

  const rowA = combined.slice(0, perRowA);
  const rowB = combined.slice(perRowA, perRowA + perRowB);
  const rowC = combined.slice(perRowA + perRowB);

  return [
    ...packHorizontalRow(rowA, 26.5, xLeft + 3, xRight - 2, 19.5, surface),
    ...packHorizontalRow(rowB, 50.5, xLeft, xRight, 19.5, surface),
    ...packHorizontalRow(rowC, 74.5, xLeft + 2, xRight - 1, 19.5, surface),
  ];
}

// Keep unused-variable TS happy while allowing inspection of effectiveDimensions
export { effectiveDimensions };

function seededNoise(seed: number, step: number): number {
  const x = Math.sin(seed * 12.9898 + step * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/** Paints glossy, realistic hand-drizzled ghee, spicy sambar, or coconut chutney onto the canvas */
export function paintDrizzleStroke(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  prevX: number,
  prevY: number,
  flavor: DrizzleFlavor,
  seed = 1,
) {
  const palette: Record<
    DrizzleFlavor,
    { outer: string; core: string; highlight: string; speck: string; baseR: number }
  > = {
    ghee: {
      outer: 'rgba(245, 158, 11, 0.38)',
      core: 'rgba(251, 191, 36, 0.92)',
      highlight: 'rgba(254, 249, 195, 0.88)',
      speck: 'rgba(255, 251, 235, 0.92)',
      baseR: 9.5,
    },
    sambar: {
      outer: 'rgba(154, 52, 18, 0.34)',
      core: 'rgba(217, 78, 15, 0.88)',
      highlight: 'rgba(251, 146, 60, 0.6)',
      speck: 'rgba(21, 128, 61, 0.85)',
      baseR: 12.5,
    },
    chutney: {
      outer: 'rgba(187, 247, 208, 0.42)',
      core: 'rgba(247, 250, 240, 0.96)',
      highlight: 'rgba(255, 255, 255, 0.9)',
      speck: 'rgba(22, 101, 52, 0.9)',
      baseR: 11.5,
    },
  };

  const tones = palette[flavor];
  const dist = Math.hypot(x - prevX, y - prevY);
  const steps = Math.max(1, Math.ceil(dist / 4.5));

  ctx.save();
  // Smooth continuous inner ribbon first so fast strokes never look fragmented
  if (dist > 1) {
    ctx.beginPath();
    ctx.moveTo(prevX, prevY);
    ctx.lineTo(x, y);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = tones.outer;
    ctx.lineWidth = tones.baseR * 1.95;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(prevX, prevY);
    ctx.lineTo(x, y);
    ctx.lineCap = 'round';
    ctx.strokeStyle = tones.core;
    ctx.lineWidth = tones.baseR * 1.15;
    ctx.stroke();
  }

  for (let s = 0; s <= steps; s++) {
    const t = s / steps;
    const n1 = seededNoise(seed, s * 3 + 1) - 0.5;
    const n2 = seededNoise(seed, s * 3 + 2) - 0.5;
    const n3 = seededNoise(seed, s * 3 + 3);
    const ix = prevX + (x - prevX) * t + n1 * 2.5;
    const iy = prevY + (y - prevY) * t + n2 * 2.5;
    const r = tones.baseR * (0.85 + n3 * 0.45);

    const grad = ctx.createRadialGradient(ix - r * 0.22, iy - r * 0.22, 1, ix, iy, r);
    grad.addColorStop(0, tones.highlight);
    grad.addColorStop(0.45, tones.core);
    grad.addColorStop(1, tones.outer);

    ctx.beginPath();
    ctx.ellipse(ix, iy, r, r * 0.82, n3 * Math.PI, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();

    if (n3 > 0.68) {
      ctx.beginPath();
      ctx.arc(ix + n1 * r * 0.9, iy + n2 * r * 0.8, 1.4 + n3 * 1.4, 0, Math.PI * 2);
      ctx.fillStyle = tones.speck;
      ctx.fill();
    }
  }
  ctx.restore();
}

/** Replays all saved normalized drizzle strokes after canvas resizes */
export function replayDrizzleStrokes(
  canvas: HTMLCanvasElement,
  strokes: NormalizedDrizzlePoint[],
  width: number,
  height: number,
  dpr: number,
) {
  const ctx = canvas.getContext('2d');
  if (!ctx || width <= 0 || height <= 0) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);
  for (const pt of strokes) {
    paintDrizzleStroke(
      ctx,
      pt.x * width,
      pt.y * height,
      pt.prevX * width,
      pt.prevY * height,
      pt.flavor,
      pt.seed,
    );
  }
}
