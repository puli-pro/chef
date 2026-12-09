'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CourseCategory, Dish } from '@/types/catering';
import { MASTER_DISHES } from '@/lib/mock-data';
import { soundEngine } from '@/lib/sound';
import {
  computeLeafCutouts,
  paintDrizzleStroke,
  replayDrizzleStrokes,
  splitLeafAndKatoriDishes,
  type DrizzleFlavor,
  type NormalizedDrizzlePoint,
} from './leaf-food-renderer';
import {
  Camera,
  Check,
  Crown,
  Droplets,
  Eraser,
  Leaf,
  Sparkles,
  Trash2,
  Utensils,
  X,
} from 'lucide-react';

export type PlatterType = 'banana_leaf' | 'feast_reference' | 'brass_thali' | 'silver_platter';

interface BananaLeafPlatterProps {
  selectedDishIds: string[];
  onToggleDish: (dishId: string) => void;
  onClearAll?: () => void;
  sessionName?: string;
  expectedGuests?: number;
}

const SHELF_CATEGORIES: { id: 'ALL' | CourseCategory; label: string }[] = [
  { id: 'ALL', label: 'All' },
  { id: 'tiffin', label: 'Tiffins' },
  { id: 'main_curry', label: 'Curries' },
  { id: 'dal_lentils', label: 'Dals' },
  { id: 'appetizer', label: 'Fries' },
  { id: 'rice_biryani', label: 'Rice' },
  { id: 'bread_roti', label: 'Breads' },
  { id: 'dessert_mithai', label: 'Mithai' },
  { id: 'condiment', label: 'Sides' },
];

const DRIZZLE_OPTIONS: { id: DrizzleFlavor; label: string; dotColor: string }[] = [
  { id: 'ghee', label: 'A2 Ghee', dotColor: '#f59e0b' },
  { id: 'sambar', label: 'Hot Sambar', dotColor: '#c2410c' },
  { id: 'chutney', label: 'Chutney', dotColor: '#15803d' },
];

/** Deterministic crystal water beads visible after sprinkling the banana leaf */
const SPRINKLE_BEADS = [
  { x: 18, y: 42, s: 7 }, { x: 24, y: 29, s: 5 }, { x: 29, y: 58, s: 8 },
  { x: 33, y: 37, s: 6 }, { x: 37, y: 71, s: 5 }, { x: 41, y: 25, s: 7 },
  { x: 44, y: 49, s: 9 }, { x: 48, y: 63, s: 6 }, { x: 52, y: 31, s: 7 },
  { x: 56, y: 54, s: 8 }, { x: 59, y: 75, s: 6 }, { x: 63, y: 26, s: 5 },
  { x: 66, y: 43, s: 9 }, { x: 70, y: 61, s: 7 }, { x: 74, y: 33, s: 6 },
  { x: 77, y: 51, s: 8 }, { x: 81, y: 68, s: 6 }, { x: 84, y: 39, s: 7 },
  { x: 22, y: 66, s: 6 }, { x: 39, y: 45, s: 5 }, { x: 55, y: 22, s: 6 },
  { x: 68, y: 74, s: 5 }, { x: 86, y: 54, s: 6 },
];

function OuterBowlItem({
  dish,
  onRemove,
  reduce,
}: {
  dish: Dish;
  onRemove: (dish: Dish) => void;
  reduce: boolean | null;
}) {
  const cutoutSrc = `/images/food/cutouts/${dish.id}.png`;

  return (
    <motion.button
      type="button"
      layout
      initial={reduce ? false : { opacity: 0, scale: 0.72, y: -10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={reduce ? undefined : { opacity: 0, scale: 0.65, y: -8 }}
      transition={{ type: 'spring', stiffness: 360, damping: 24 }}
      onClick={() => onRemove(dish)}
      title={`${dish.name} — click to remove`}
      className="group relative flex flex-col items-center focus:outline-none"
    >
      <div className="relative flex h-16 items-center justify-center sm:h-20">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={cutoutSrc}
          alt={dish.name}
          draggable={false}
          className="h-full w-auto max-w-[96px] select-none object-contain transition-transform duration-150 group-hover:scale-105 sm:max-w-[116px]"
          style={{
            filter: 'drop-shadow(0 8px 10px rgba(28, 20, 6, 0.34))',
          }}
        />

        {/* Hover remove badge */}
        <span
          aria-hidden
          className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#112416] text-white opacity-0 shadow transition-opacity group-hover:opacity-100"
        >
          <X className="h-2.5 w-2.5 text-red-300" />
        </span>
      </div>

      <span className="mt-1 max-w-[92px] truncate rounded-full border border-[#dfd5be] bg-white/90 px-2 py-0.5 text-[10px] font-bold leading-none text-[#1e2d1e] shadow-xs">
        {dish.name}
      </span>
    </motion.button>
  );
}

export function BananaLeafPlatter({
  selectedDishIds,
  onToggleDish,
  onClearAll,
  sessionName,
}: BananaLeafPlatterProps) {
  const reduce = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const drizzleCanvasRef = useRef<HTMLCanvasElement>(null);
  const drizzleStrokesRef = useRef<NormalizedDrizzlePoint[]>([]);
  const autoPourRafRef = useRef<number | null>(null);
  const strokeSeedRef = useRef(1);

  const [platterType, setPlatterType] = useState<PlatterType>('banana_leaf');
  const [shelfCat, setShelfCat] = useState<'ALL' | CourseCategory>('ALL');
  const [justServed, setJustServed] = useState<string | null>(null);

  // Leaf water sprinkle state: burst triggers droplet fall animation, isSprinkled keeps water beads on leaf
  const [isSprinkled, setIsSprinkled] = useState(false);
  const [sprinkleBurstKey, setSprinkleBurstKey] = useState(0);

  // Interactive hand drizzle layer on top of the leaf & food cutouts
  const [drizzleMode, setDrizzleMode] = useState(false);
  const [drizzleFlavor, setDrizzleFlavor] = useState<DrizzleFlavor>('ghee');
  const [hasDrizzle, setHasDrizzle] = useState(false);
  const [stageSize, setStageSize] = useState({ width: 800, height: 450 });

  // Animated brass ladle gliding to freshly served item or following active drizzle
  const [ladleTarget, setLadleTarget] = useState<{ nx: number; ny: number; key: number } | null>(
    null,
  );

  // Pointer drag state from shelf -> stage
  const [dragState, setDragState] = useState<{
    dish: Dish;
    x: number;
    y: number;
    tilt: number;
    overStage: boolean;
  } | null>(null);
  const dragCleanupRef = useRef<(() => void) | null>(null);

  const selectedDishes = useMemo(
    () =>
      selectedDishIds
        .map((id) => MASTER_DISHES.find((d) => d.id === id))
        .filter((d): d is Dish => Boolean(d)),
    [selectedDishIds],
  );

  const { topKatoriDishes, bottomKatoriDishes, leafDishes } = useMemo(
    () => splitLeafAndKatoriDishes(selectedDishes),
    [selectedDishes],
  );

  const platedItems = useMemo(() => {
    const surface = platterType === 'feast_reference' ? 'banana_leaf' : platterType;
    return computeLeafCutouts(leafDishes, surface);
  }, [leafDishes, platterType]);

  const shelfDishes = useMemo(
    () => MASTER_DISHES.filter((d) => shelfCat === 'ALL' || d.courseCategory === shelfCat),
    [shelfCat],
  );

  // Observe leaf stage dimensions and replay saved drizzle strokes without ever wiping them
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const sync = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setStageSize((prev) =>
          Math.abs(prev.width - rect.width) < 0.5 && Math.abs(prev.height - rect.height) < 0.5
            ? prev
            : { width: rect.width, height: rect.height },
        );
      }
    };
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => ro.disconnect();
  }, [platterType]);

  const syncCanvasBitmap = useCallback(() => {
    const canvas = drizzleCanvasRef.current;
    if (!canvas || stageSize.width <= 0 || stageSize.height <= 0) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.round(stageSize.width * dpr);
    const targetH = Math.round(stageSize.height * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    replayDrizzleStrokes(
      canvas,
      drizzleStrokesRef.current,
      stageSize.width,
      stageSize.height,
      dpr,
    );
  }, [stageSize]);

  useEffect(() => {
    syncCanvasBitmap();
  }, [syncCanvasBitmap, platterType]);

  const clearDrizzle = () => {
    soundEngine.playClick();
    if (autoPourRafRef.current) cancelAnimationFrame(autoPourRafRef.current);
    drizzleStrokesRef.current = [];
    const canvas = drizzleCanvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    setHasDrizzle(false);
    setJustServed(null);
  };

  /** Automatic ladle glide pouring organic ribbon across served leaf items */
  const handleAutoPour = (overrideFlavor?: DrizzleFlavor) => {
    const flavor = overrideFlavor ?? drizzleFlavor;
    if (platterType === 'feast_reference') setPlatterType('banana_leaf');
    soundEngine.playBrassChime();
    setDrizzleFlavor(flavor);
    setJustServed(`Drizzled ${DRIZZLE_OPTIONS.find((f) => f.id === flavor)?.label} across leaf`);
    if (autoPourRafRef.current) cancelAnimationFrame(autoPourRafRef.current);

    const rect = stageRef.current?.getBoundingClientRect();
    const w = rect?.width || stageSize.width;
    const h = rect?.height || stageSize.height;
    const canvas = drizzleCanvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || w <= 0 || h <= 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      replayDrizzleStrokes(canvas, drizzleStrokesRef.current, w, h, dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let t = 0;
    let prevNx = 0.24;
    let prevNy = 0.56;

    const tick = () => {
      t = Math.min(1, t + 0.045);
      const nx = 0.24 + t * 0.52;
      const ny = 0.52 + Math.sin(t * Math.PI * 3.5) * 0.16;
      const seed = strokeSeedRef.current++;

      const stroke: NormalizedDrizzlePoint = {
        x: nx,
        y: ny,
        prevX: prevNx,
        prevY: prevNy,
        flavor,
        seed,
      };
      drizzleStrokesRef.current.push(stroke);
      paintDrizzleStroke(ctx, nx * w, ny * h, prevNx * w, prevNy * h, flavor, seed);

      setLadleTarget({ nx, ny, key: t });
      prevNx = nx;
      prevNy = ny;
      setHasDrizzle(true);

      if (t < 1) {
        autoPourRafRef.current = requestAnimationFrame(tick);
      } else {
        setTimeout(() => setLadleTarget(null), 550);
      }
    };
    autoPourRafRef.current = requestAnimationFrame(tick);
  };

  const serveOrToggleDish = (dish: Dish, forceServeOnly = false) => {
    const alreadyOnLeaf = selectedDishIds.includes(dish.id);
    if (forceServeOnly && alreadyOnLeaf) {
      soundEngine.playClick();
      setJustServed(`Already served · ${dish.name}`);
      return;
    }

    soundEngine.playThud();
    if (!alreadyOnLeaf) {
      if (dish.id === 'dish-desi-ghee') {
        handleAutoPour('ghee');
      } else {
        const nextCutouts = computeLeafCutouts([...leafDishes, dish], 'banana_leaf');
        const target = nextCutouts.find((s) => s.dish.id === dish.id);
        if (target && !reduce) {
          setLadleTarget({
            nx: target.leftPct / 100,
            ny: target.topPct / 100,
            key: Date.now(),
          });
          setTimeout(() => setLadleTarget(null), 550);
        }
      }
    }

    onToggleDish(dish.id);
    setJustServed(alreadyOnLeaf ? `Removed · ${dish.name}` : `Served · ${dish.name}`);
    if (platterType === 'feast_reference') {
      setPlatterType('banana_leaf');
    }
  };

  const handleSprinkleLeaf = () => {
    soundEngine.playBrassChime();
    if (platterType === 'feast_reference') setPlatterType('banana_leaf');
    setIsSprinkled(true);
    setSprinkleBurstKey((k) => k + 1);
    setJustServed('Fresh water sprinkled · leaf washed & ready');
  };

  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!drizzleMode || platterType === 'feast_reference') return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.preventDefault();

    const stageEl = stageRef.current;
    const rect = stageEl?.getBoundingClientRect();
    const canvas = drizzleCanvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!stageEl || !rect || !canvas || !ctx || rect.width <= 0 || rect.height <= 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(rect.width * dpr) || canvas.height !== Math.round(rect.height * dpr)) {
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      replayDrizzleStrokes(canvas, drizzleStrokesRef.current, rect.width, rect.height, dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const toNorm = (cx: number, cy: number) => ({
      nx: Math.min(0.98, Math.max(0.02, (cx - rect.left) / rect.width)),
      ny: Math.min(0.98, Math.max(0.02, (cy - rect.top) / rect.height)),
    });

    let prev = toNorm(e.clientX, e.clientY);
    const seed0 = strokeSeedRef.current++;
    const initialStroke: NormalizedDrizzlePoint = {
      x: prev.nx,
      y: prev.ny,
      prevX: prev.nx,
      prevY: prev.ny,
      flavor: drizzleFlavor,
      seed: seed0,
    };
    drizzleStrokesRef.current.push(initialStroke);
    paintDrizzleStroke(
      ctx,
      prev.nx * rect.width,
      prev.ny * rect.height,
      prev.nx * rect.width,
      prev.ny * rect.height,
      drizzleFlavor,
      seed0,
    );
    setLadleTarget({ nx: prev.nx, ny: prev.ny, key: seed0 });
    setHasDrizzle(true);

    const onMove = (ev: PointerEvent) => {
      const curr = toNorm(ev.clientX, ev.clientY);
      const seed = strokeSeedRef.current++;
      const pt: NormalizedDrizzlePoint = {
        x: curr.nx,
        y: curr.ny,
        prevX: prev.nx,
        prevY: prev.ny,
        flavor: drizzleFlavor,
        seed,
      };
      drizzleStrokesRef.current.push(pt);
      paintDrizzleStroke(
        ctx,
        curr.nx * rect.width,
        curr.ny * rect.height,
        prev.nx * rect.width,
        prev.ny * rect.height,
        drizzleFlavor,
        seed,
      );
      setLadleTarget({ nx: curr.nx, ny: curr.ny, key: seed });
      prev = curr;
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      setTimeout(() => setLadleTarget(null), 280);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  const startShelfPointer = (e: React.PointerEvent<HTMLButtonElement>, dish: Dish) => {
    if (e.button !== 0) return;
    const startX = e.clientX;
    const startY = e.clientY;
    let dragging = false;
    let prevX = startX;

    const isInsideStage = (cx: number, cy: number) => {
      const rect = stageRef.current?.getBoundingClientRect();
      if (!rect) return false;
      return cx >= rect.left && cx <= rect.right && cy >= rect.top && cy <= rect.bottom;
    };

    const onMove = (ev: PointerEvent) => {
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      if (!dragging && Math.hypot(dx, dy) > 8) {
        dragging = true;
      }
      if (!dragging) return;
      const vx = ev.clientX - prevX;
      prevX = ev.clientX;
      setDragState({
        dish,
        x: ev.clientX,
        y: ev.clientY,
        tilt: Math.max(-18, Math.min(18, vx * 1.4)),
        overStage: isInsideStage(ev.clientX, ev.clientY),
      });
    };

    const cleanup = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      dragCleanupRef.current = null;
    };

    const onUp = (ev: PointerEvent) => {
      cleanup();
      if (dragging) {
        const landed = isInsideStage(ev.clientX, ev.clientY);
        setDragState(null);
        if (landed) {
          serveOrToggleDish(dish, true);
        }
      } else {
        serveOrToggleDish(dish, false);
      }
    };

    dragCleanupRef.current?.();
    dragCleanupRef.current = cleanup;
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  const showOuterKatoris =
    platterType !== 'feast_reference' &&
    (topKatoriDishes.length > 0 || bottomKatoriDishes.length > 0);

  return (
    <div className="w-full space-y-4 select-none">
      {/* Top Platter Surface Switcher & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div
          role="group"
          aria-label="Serving surface"
          className="scrollbar-none inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-xl bg-[var(--bg-sunken)] p-1 shadow-[inset_0_1px_2px_rgb(60_40_10/0.1)]"
        >
          {[
            { id: 'banana_leaf' as const, label: 'Serve on Leaf', icon: <Leaf className="h-4 w-4" /> },
            { id: 'feast_reference' as const, label: 'Real Feast Photo', icon: <Camera className="h-4 w-4" /> },
            { id: 'brass_thali' as const, label: 'Brass Thali', icon: <Crown className="h-4 w-4" /> },
            { id: 'silver_platter' as const, label: 'Silver Platter', icon: <Sparkles className="h-4 w-4" /> },
          ].map((opt) => {
            const active = platterType === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  soundEngine.playClick();
                  setPlatterType(opt.id);
                }}
                className={`inline-flex min-h-[40px] flex-shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-xs font-bold transition-all ${
                  active
                    ? 'bg-[var(--bg-raised)] text-[var(--text-strong)] shadow-[var(--shadow-1)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-strong)]'
                }`}
              >
                {opt.icon}
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          {platterType === 'banana_leaf' && (
            <button
              type="button"
              aria-pressed={isSprinkled}
              onClick={handleSprinkleLeaf}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-colors ${
                isSprinkled
                  ? 'border-sky-400 bg-sky-50 text-sky-900'
                  : 'border-[var(--line-default)] bg-[var(--bg-raised)] text-[var(--brand-strong)] hover:bg-[var(--brand-soft)]'
              }`}
            >
              <Droplets className="h-3.5 w-3.5" aria-hidden />
              <span>{isSprinkled ? 'Sprinkled again ✓' : 'Sprinkle leaf'}</span>
            </button>
          )}
          <span className="rounded-lg border border-[var(--line-default)] bg-[var(--bg-raised)] px-2.5 py-1 font-mono text-xs font-bold tabular-nums text-[var(--text-strong)]">
            {selectedDishes.length} served
          </span>
          {(selectedDishes.length > 0 || hasDrizzle || isSprinkled) && onClearAll && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                clearDrizzle();
                setIsSprinkled(false);
                setDrizzleMode(false);
                setLadleTarget(null);
                setJustServed(null);
                onClearAll();
              }}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[var(--signal)]/30 bg-[var(--signal-soft)] px-2.5 text-xs font-bold text-[var(--signal-ink)] transition-colors hover:brightness-95"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Interactive Hand-Pour Ladle / Drizzle Bar */}
      {platterType !== 'feast_reference' && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--line-default)] bg-[var(--bg-raised)] px-3 py-2 shadow-[var(--shadow-1)]">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-xs font-bold text-[var(--text-muted)]">
              Ladle drizzle:
            </span>
            {DRIZZLE_OPTIONS.map((opt) => {
              const selected = drizzleFlavor === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setDrizzleFlavor(opt.id);
                    setDrizzleMode(true);
                  }}
                  className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-full border px-2.5 text-xs font-semibold transition-colors ${
                    selected && drizzleMode
                      ? 'border-[var(--brand)] bg-[var(--brand-soft)] text-[var(--brand-strong)]'
                      : 'border-[var(--line-default)] bg-[var(--bg-surface)] text-[var(--text-default)] hover:border-[var(--brand-mid)]'
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: opt.dotColor }}
                    aria-hidden
                  />
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              aria-pressed={drizzleMode}
              onClick={() => {
                soundEngine.playClick();
                setDrizzleMode((m) => !m);
              }}
              className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-lg border px-2.5 text-xs font-bold transition-colors ${
                drizzleMode
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-ink)] ring-2 ring-[var(--accent)]/40'
                  : 'border-[var(--line-default)] bg-[var(--bg-surface)] text-[var(--text-strong)] hover:bg-[var(--bg-sunken)]'
              }`}
            >
              <span>{drizzleMode ? 'Ladle active · drag leaf (Done)' : 'Hand drizzle'}</span>
            </button>

            <button
              type="button"
              onClick={() => handleAutoPour()}
              className="inline-flex min-h-[32px] items-center gap-1 rounded-lg bg-[var(--brand)] px-2.5 text-xs font-bold text-white hover:bg-[var(--brand-strong)]"
            >
              <span>Pour across leaf</span>
            </button>

            {hasDrizzle && (
              <button
                type="button"
                onClick={clearDrizzle}
                aria-label="Clear drizzled sauce"
                className="inline-flex h-[32px] w-[32px] items-center justify-center rounded-lg border border-[var(--line-default)] text-[var(--text-muted)] hover:bg-[var(--bg-sunken)]"
              >
                <Eraser className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* BANANA LEAF / THALI DINING STAGE + ORDERED OUTER KATORI RAILS */}
      <div
        className={`rounded-2xl border-2 bg-[#efe7d4] p-2.5 sm:p-3.5 transition-[border-color,box-shadow] ${
          dragState?.overStage
            ? 'border-[var(--accent)] shadow-[0_0_0_4px_color-mix(in_srgb,var(--accent)_35%,transparent)]'
            : 'border-[var(--line-default)] shadow-[var(--shadow-2)]'
        }`}
      >
        {/* TOP OUTER BRASS KATORI RAIL (Dals, Pappus & Curries neatly outside leaf in order) */}
        {showOuterKatoris && topKatoriDishes.length > 0 && (
          <div
            aria-label="Upper side katori cups served outside banana leaf"
            className="mb-2.5 flex flex-wrap items-start justify-center gap-x-3 gap-y-2 border-b border-[#dfd5be]/70 pb-2.5"
          >
            <AnimatePresence>
              {topKatoriDishes.map((dish) => (
                <OuterBowlItem
                  key={dish.id}
                  dish={dish}
                  onRemove={(d) => serveOrToggleDish(d, false)}
                  reduce={reduce}
                />
              ))}
            </AnimatePresence>
          </div>
        )}

        {/* CENTRAL LEAF STAGE */}
        <div
          ref={stageRef}
          onPointerDown={handleStagePointerDown}
          className={`relative w-full overflow-hidden rounded-xl ${
            drizzleMode ? 'cursor-crosshair touch-none ring-2 ring-[var(--accent)]/60' : 'cursor-default'
          }`}
        >
          {platterType === 'banana_leaf' && (
            <div className="relative aspect-[16/9] min-h-[280px] w-full bg-[#efe7d4] sm:min-h-[380px]">
              <Image
                src="/images/food/banana-leaf-base.jpg"
                alt="Fresh green South Indian banana leaf"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 820px"
                draggable={false}
                className="object-cover"
              />

              {/* Persistent realistic crystal water droplets once leaf is sprinkled */}
              {isSprinkled && (
                <div aria-hidden className="pointer-events-none absolute inset-0 z-10">
                  {SPRINKLE_BEADS.map((bead, idx) => (
                    <motion.span
                      key={`${sprinkleBurstKey}-${idx}`}
                      initial={
                        reduce
                          ? false
                          : { opacity: 0, scale: 0.2, y: -18 }
                      }
                      animate={{ opacity: 0.92, scale: 1, y: 0 }}
                      transition={{
                        delay: (idx % 7) * 0.035,
                        type: 'spring',
                        stiffness: 420,
                        damping: 18,
                      }}
                      style={{
                        position: 'absolute',
                        left: `${bead.x}%`,
                        top: `${bead.y}%`,
                        width: `${bead.s}px`,
                        height: `${bead.s}px`,
                        borderRadius: '9999px',
                        background:
                          'radial-gradient(circle at 32% 30%, rgba(255,255,255,0.95) 0%, rgba(224,242,254,0.72) 45%, rgba(18,74,26,0.28) 100%)',
                        boxShadow:
                          '0 2px 3px rgba(5,25,8,0.45), inset 1px 1px 1px rgba(255,255,255,0.85)',
                      }}
                    />
                  ))}
                </div>
              )}

              {/* Fresh animated water-glint sheen burst when Sprinkle Leaf is clicked */}
              <AnimatePresence>
                {sprinkleBurstKey > 0 && !reduce && (
                  <motion.div
                    key={sprinkleBurstKey}
                    initial={{ opacity: 0, x: '-90%' }}
                    animate={{ opacity: [0, 0.45, 0], x: '110%' }}
                    transition={{ duration: 0.85, ease: 'easeOut' }}
                    aria-hidden
                    className="pointer-events-none absolute inset-y-0 z-10 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-sky-100/45 to-transparent"
                  />
                )}
              </AnimatePresence>
            </div>
          )}

          {(platterType === 'brass_thali' || platterType === 'silver_platter') && (
            <div className="relative flex aspect-[16/9] min-h-[300px] w-full items-center justify-center bg-[var(--bg-sunken)]/60 py-3 sm:min-h-[380px]">
              <div className="relative aspect-square h-full max-h-[360px]">
                <svg viewBox="0 0 500 500" className="h-full w-full drop-shadow-2xl">
                  <defs>
                    <radialGradient id="brassGrad" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#d99a38" />
                      <stop offset="65%" stopColor="#b4781e" />
                      <stop offset="85%" stopColor="#87530e" />
                      <stop offset="100%" stopColor="#573305" />
                    </radialGradient>
                    <linearGradient id="brassRim" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#fef08a" />
                      <stop offset="50%" stopColor="#d99a38" />
                      <stop offset="100%" stopColor="#713f12" />
                    </linearGradient>
                    <radialGradient id="silverGrad" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#f8fafc" />
                      <stop offset="70%" stopColor="#cbd5e1" />
                      <stop offset="100%" stopColor="#64748b" />
                    </radialGradient>
                  </defs>
                  {platterType === 'brass_thali' ? (
                    <>
                      <circle cx="250" cy="250" r="235" fill="url(#brassRim)" stroke="#451a03" strokeWidth="6" />
                      <circle cx="250" cy="250" r="215" fill="url(#brassGrad)" stroke="#78350f" strokeWidth="2" />
                      <circle cx="250" cy="250" r="160" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="2" strokeDasharray="6,4" />
                    </>
                  ) : (
                    <>
                      <circle cx="250" cy="250" r="235" fill="#e2e8f0" stroke="#334155" strokeWidth="6" />
                      <circle cx="250" cy="250" r="215" fill="url(#silverGrad)" stroke="#94a3b8" strokeWidth="2" />
                      <circle cx="250" cy="250" r="150" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="2" strokeDasharray="8,5" />
                    </>
                  )}
                </svg>
              </div>
            </div>
          )}

          {platterType === 'feast_reference' && (
            <div className="relative aspect-[16/9] min-h-[280px] w-full bg-[#efe7d4] sm:min-h-[380px]">
              <Image
                src="/images/food/Banana_Leaf.jpg"
                alt="Full traditional South Indian wedding feast served on banana leaf"
                fill
                sizes="(max-width: 1024px) 100vw, 820px"
                draggable={false}
                className="object-cover"
              />
              <div className="absolute inset-x-4 bottom-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#102615]/80 px-4 py-2.5 text-white shadow-lg backdrop-blur-sm">
                <div className="text-xs">
                  <strong className="block font-display text-sm">
                    Authentic Wedding Sadhya Reference
                  </strong>
                  <span className="text-emerald-100/85">
                    Click any dish in the tray below to serve it onto &ldquo;Serve on Leaf&rdquo; for {sessionName || 'this meal'}.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setPlatterType('banana_leaf');
                  }}
                  className="rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-bold text-[var(--text-strong)] hover:brightness-95"
                >
                  Serve My Menu →
                </button>
              </div>
            </div>
          )}

          {/* NON-OVERLAPPING REAL FOOD CUTOUTS SERVED DIRECTLY ON THE BANANA LEAF */}
          {platterType !== 'feast_reference' && (
            <AnimatePresence>
              {platedItems.map(({ dish, leftPct, topPct, widthPct, rotateDeg, cutoutSrc }) => {
                if (!cutoutSrc) return null;
                return (
                  <div
                    key={dish.id}
                    style={{
                      position: 'absolute',
                      left: `${leftPct}%`,
                      top: `${topPct}%`,
                      width: `${widthPct}%`,
                      transform: 'translate(-50%, -50%)',
                    }}
                    className={drizzleMode ? 'pointer-events-none z-20' : 'z-20'}
                  >
                    <motion.button
                      type="button"
                      layout
                      initial={
                        reduce
                          ? false
                          : { opacity: 0, scale: 0.35, y: -28, rotate: rotateDeg - 10 }
                      }
                      animate={{ opacity: 1, scale: 1, y: 0, rotate: rotateDeg }}
                      exit={reduce ? undefined : { opacity: 0, scale: 0.45, y: -14 }}
                      transition={{ type: 'spring', stiffness: 360, damping: 22 }}
                      onClick={() => serveOrToggleDish(dish, false)}
                      title={`${dish.name} — click to remove from leaf`}
                      className="group relative flex w-full cursor-pointer items-center justify-center focus:outline-none"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={cutoutSrc}
                        alt={dish.name}
                        draggable={false}
                        className="h-auto w-full select-none object-contain transition-transform duration-150 group-hover:scale-105"
                        style={{
                          filter: 'drop-shadow(0 10px 12px rgba(5, 22, 8, 0.5))',
                        }}
                      />

                      {/* Clean hover-only label */}
                      <span className="pointer-events-none absolute top-full mt-1 inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-[#112416]/90 px-2.5 py-0.5 text-[11px] font-bold text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                        <span>{dish.name}</span>
                        <X className="h-3 w-3 text-red-300" aria-hidden />
                      </span>
                    </motion.button>
                  </div>
                );
              })}
            </AnimatePresence>
          )}

          {/* Interactive Canvas Drizzle Layer STRICTLY OVER food cutouts (z-[25]) */}
          {platterType !== 'feast_reference' && (
            <canvas
              ref={drizzleCanvasRef}
              aria-hidden
              className="pointer-events-none absolute inset-0 z-[25] h-full w-full"
            />
          )}

          {/* Active Hand-Drizzle Mode Banner */}
          {drizzleMode && platterType !== 'feast_reference' && (
            <div className="absolute left-3 top-3 z-30 flex items-center gap-2 rounded-full border border-amber-300 bg-[#1a2818]/90 px-3 py-1 text-xs font-semibold text-amber-100 shadow-lg backdrop-blur-sm">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{
                  backgroundColor: DRIZZLE_OPTIONS.find((d) => d.id === drizzleFlavor)?.dotColor,
                }}
              />
              <span>Drag across leaf to pour {DRIZZLE_OPTIONS.find((d) => d.id === drizzleFlavor)?.label}</span>
              <button
                type="button"
                onPointerDown={(ev) => ev.stopPropagation()}
                onClick={() => setDrizzleMode(false)}
                className="ml-1 rounded-full bg-amber-300 px-2 py-0.5 text-[10px] font-bold text-[#1a2818] hover:bg-amber-200"
              >
                Done
              </button>
            </div>
          )}

          {/* Animated Brass Serving Ladle */}
          <AnimatePresence>
            {ladleTarget && !reduce && platterType !== 'feast_reference' && (
              <motion.div
                key={ladleTarget.key}
                initial={{ opacity: 0, scale: 0.85, rotate: -35 }}
                animate={{ opacity: 1, scale: 1, rotate: -10 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ type: 'spring', stiffness: 280, damping: 20 }}
                style={{
                  position: 'absolute',
                  left: `${ladleTarget.nx * 100}%`,
                  top: `${ladleTarget.ny * 100}%`,
                  transform: 'translate(-15%, -85%)',
                }}
                aria-hidden
                className="pointer-events-none z-30 drop-shadow-[0_12px_18px_rgba(0,0,0,0.45)]"
              >
                <svg width="64" height="64" viewBox="0 0 64 64">
                  <defs>
                    <linearGradient id="ladleGold" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#fde68a" />
                      <stop offset="55%" stopColor="#d97706" />
                      <stop offset="100%" stopColor="#78350f" />
                    </linearGradient>
                  </defs>
                  <path d="M 28 38 L 56 6" stroke="url(#ladleGold)" strokeWidth="4.5" strokeLinecap="round" />
                  <ellipse cx="20" cy="44" rx="14" ry="10" transform="rotate(-18 20 44)" fill="url(#ladleGold)" stroke="#78350f" strokeWidth="1.5" />
                  <ellipse cx="19" cy="43" rx="9" ry="5.5" transform="rotate(-18 19 43)" fill="#fef3c7" opacity="0.45" />
                </svg>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Live italic action status badge */}
          {justServed && (
            <div className="pointer-events-none absolute right-3 top-3 z-30 rounded-full border border-[var(--line-default)] bg-[var(--bg-raised)]/95 px-3 py-1 font-display text-sm italic text-[var(--signal)] shadow-md backdrop-blur-sm">
              {justServed}
            </div>
          )}
        </div>

        {/* BOTTOM OUTER BRASS KATORI RAIL (Chutneys, Pachadis & Syrup Mithai outside leaf in order) */}
        {showOuterKatoris && bottomKatoriDishes.length > 0 && (
          <div
            aria-label="Lower side katori cups served outside banana leaf"
            className="mt-2.5 flex flex-wrap items-start justify-center gap-x-3 gap-y-2 border-t border-[#dfd5be]/70 pt-2.5"
          >
            <AnimatePresence>
              {bottomKatoriDishes.map((dish) => (
                <OuterBowlItem
                  key={dish.id}
                  dish={dish}
                  onRemove={(d) => serveOrToggleDish(d, false)}
                  reduce={reduce}
                />
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* BOTTOM FROSTED SERVING SHELF (Click or Drag onto Leaf) */}
      <div className="rounded-2xl border-2 border-[var(--line-default)] bg-[#fffdf6]/90 p-3.5 shadow-[var(--shadow-1)] backdrop-blur-md">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <p className="font-display text-base italic text-[var(--signal)]">
            Tap or drag an item onto the leaf ↓
          </p>

          <div
            role="group"
            aria-label="Filter serving shelf"
            className="scrollbar-none flex max-w-full items-center gap-1.5 overflow-x-auto pb-0.5"
          >
            {SHELF_CATEGORIES.map((cat) => {
              const active = shelfCat === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    soundEngine.playClick();
                    setShelfCat(cat.id);
                  }}
                  className={`min-h-[32px] flex-shrink-0 rounded-full border px-2.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-[var(--brand)] bg-[var(--brand)] text-white'
                      : 'border-[var(--line-default)] bg-[var(--bg-raised)] text-[var(--text-default)] hover:border-[var(--brand-mid)]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Food Shelf Grid with real transparent PNG thumbnails */}
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 md:grid-cols-6">
          {shelfDishes.map((dish) => {
            const onLeaf = selectedDishIds.includes(dish.id);
            const cutout = dish.id === 'dish-desi-ghee' ? null : `/images/food/cutouts/${dish.id}.png`;
            return (
              <button
                key={dish.id}
                type="button"
                aria-pressed={onLeaf}
                onPointerDown={(e) => startShelfPointer(e, dish)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    serveOrToggleDish(dish, false);
                  }
                }}
                className={`group relative flex flex-col items-center rounded-xl px-1.5 py-2 text-center transition-transform duration-150 hover:-translate-y-1 active:scale-95 touch-pan-y ${
                  onLeaf
                    ? 'bg-[var(--brand-soft)]/75 ring-2 ring-[var(--brand)]'
                    : 'hover:bg-[var(--bg-sunken)]/70'
                }`}
              >
                {onLeaf && (
                  <span
                    aria-hidden
                    className="absolute right-1.5 top-1.5 z-10 flex h-4 w-4 items-center justify-center rounded-full bg-[var(--brand)] text-white shadow"
                  >
                    <Check className="h-2.5 w-2.5" />
                  </span>
                )}

                <div className="relative flex h-14 w-14 items-center justify-center">
                  {cutout ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={cutout}
                      alt=""
                      draggable={false}
                      className="h-full w-full select-none object-contain transition-transform duration-200 group-hover:scale-110"
                      style={{
                        filter: 'drop-shadow(0 5px 8px rgba(30, 20, 5, 0.28))',
                      }}
                    />
                  ) : (
                    <span
                      className="flex h-11 w-11 items-center justify-center rounded-full text-white shadow-md"
                      style={{ backgroundColor: dish.dishGraphic?.color || '#f59e0b' }}
                    >
                      <Droplets className="h-5 w-5" aria-hidden />
                    </span>
                  )}
                </div>

                <span className="mt-1.5 line-clamp-2 text-[11px] font-bold leading-tight text-[var(--text-strong)]">
                  {dish.name}
                </span>
                {dish.ratePerGuest && (
                  <span className="mt-0.5 font-mono text-[10px] font-semibold text-[var(--color-copper)]">
                    ₹{dish.ratePerGuest}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Real Transparent PNG Cursor Ghost During Pointer Drag onto Leaf */}
      {dragState && (
        <div
          aria-hidden
          style={{
            position: 'fixed',
            left: dragState.x,
            top: dragState.y,
            transform: `translate(-50%, -50%) rotate(${dragState.tilt}deg) scale(1.12)`,
            pointerEvents: 'none',
            zIndex: 9999,
          }}
        >
          {dragState.dish.id !== 'dish-desi-ghee' ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={`/images/food/cutouts/${dragState.dish.id}.png`}
              alt=""
              draggable={false}
              className="h-20 w-20 object-contain"
              style={{
                filter: 'drop-shadow(0 14px 20px rgba(8, 28, 12, 0.52))',
              }}
            />
          ) : (
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-amber-400 text-amber-950 shadow-2xl">
              <Utensils className="h-6 w-6" />
            </span>
          )}
        </div>
      )}
    </div>
  );
}
