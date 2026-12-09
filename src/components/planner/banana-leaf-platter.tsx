'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CourseCategory, Dish } from '@/types/catering';
import { MASTER_DISHES } from '@/lib/mock-data';
import { soundEngine } from '@/lib/sound';
import {
  computeLeafCutouts,
  paintDrizzleStroke,
  type DrizzleFlavor,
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

export function BananaLeafPlatter({
  selectedDishIds,
  onToggleDish,
  onClearAll,
  sessionName,
}: BananaLeafPlatterProps) {
  const reduce = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const drizzleCanvasRef = useRef<HTMLCanvasElement>(null);
  const autoPourRafRef = useRef<number | null>(null);

  const [platterType, setPlatterType] = useState<PlatterType>('banana_leaf');
  const [shelfCat, setShelfCat] = useState<'ALL' | CourseCategory>('ALL');
  const [justServed, setJustServed] = useState<string | null>(null);
  const [leafSprinkled, setLeafSprinkled] = useState(false);

  // Interactive pouring / drizzling layer on top of the leaf (Roll Call spatula analog)
  const [drizzleMode, setDrizzleMode] = useState(false);
  const [drizzleFlavor, setDrizzleFlavor] = useState<DrizzleFlavor>('ghee');
  const [hasDrizzle, setHasDrizzle] = useState(false);
  const [stageSize, setStageSize] = useState({ width: 800, height: 450 });

  // Animated brass ladle gliding to freshly served item
  const [ladleTarget, setLadleTarget] = useState<{ nx: number; ny: number; key: number } | null>(
    null,
  );

  // Pointer drag state from shelf -> leaf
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

  const platedItems = useMemo(() => {
    const surface = platterType === 'feast_reference' ? 'banana_leaf' : platterType;
    return computeLeafCutouts(selectedDishes, surface);
  }, [selectedDishes, platterType]);

  const shelfDishes = useMemo(
    () => MASTER_DISHES.filter((d) => shelfCat === 'ALL' || d.courseCategory === shelfCat),
    [shelfCat],
  );

  // Keep drizzle canvas properly scaled on resize
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const sync = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setStageSize({ width: rect.width, height: rect.height });
      }
    };
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => ro.disconnect();
  }, [platterType]);

  useEffect(() => {
    const canvas = drizzleCanvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.round(stageSize.width * dpr);
    const targetH = Math.round(stageSize.height * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
      setHasDrizzle(false);
    }
  }, [stageSize]);

  const clearDrizzle = () => {
    soundEngine.playClick();
    if (autoPourRafRef.current) cancelAnimationFrame(autoPourRafRef.current);
    const canvas = drizzleCanvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    setHasDrizzle(false);
  };

  /** Automatic ladle glide pouring organic ribbon across central items (like Roll Call's autoSauce). */
  const handleAutoPour = (overrideFlavor?: DrizzleFlavor) => {
    const flavor = overrideFlavor ?? drizzleFlavor;
    if (platterType === 'feast_reference') setPlatterType('banana_leaf');
    soundEngine.playBrassChime();
    setDrizzleFlavor(flavor);
    setDrizzleMode(true);
    setJustServed(`Pouring ${DRIZZLE_OPTIONS.find((f) => f.id === flavor)?.label} on leaf`);
    if (autoPourRafRef.current) cancelAnimationFrame(autoPourRafRef.current);

    const canvas = drizzleCanvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const w = stageSize.width;
    const h = stageSize.height;
    let t = 0;
    let prevX = w * 0.28;
    let prevY = h * 0.48;

    const tick = () => {
      t += 0.032;
      const x = w * (0.28 + t * 0.44);
      const y = h * (0.5 + Math.sin(t * Math.PI * 3.5) * 0.16);
      paintDrizzleStroke(ctx, x, y, prevX, prevY, flavor);
      setLadleTarget({ nx: x / w, ny: y / h, key: t });
      prevX = x;
      prevY = y;
      setHasDrizzle(true);
      if (t < 1) {
        autoPourRafRef.current = requestAnimationFrame(tick);
      } else {
        setTimeout(() => setLadleTarget(null), 450);
      }
    };
    autoPourRafRef.current = requestAnimationFrame(tick);
  };

  const serveOrToggleDish = (dish: Dish, forceServeOnly = false) => {
    const alreadyOnLeaf = selectedDishIds.includes(dish.id);
    if (forceServeOnly && alreadyOnLeaf) {
      soundEngine.playClick();
      setJustServed(`Already on leaf · ${dish.name}`);
      return;
    }

    soundEngine.playThud();
    if (!alreadyOnLeaf) {
      if (dish.id === 'dish-desi-ghee') {
        handleAutoPour('ghee');
      } else {
        const nextCutouts = computeLeafCutouts([...selectedDishes, dish], 'banana_leaf');
        const target = nextCutouts.find((s) => s.dish.id === dish.id);
        if (target && !reduce) {
          setLadleTarget({
            nx: target.leftPct / 100,
            ny: target.topPct / 100,
            key: Date.now(),
          });
          setTimeout(() => setLadleTarget(null), 600);
        }
      }
    }

    onToggleDish(dish.id);
    setJustServed(alreadyOnLeaf ? `Removed · ${dish.name}` : `Served on leaf · ${dish.name}`);
    if (platterType === 'feast_reference') {
      setPlatterType('banana_leaf');
    }
  };

  const handleSprinkleLeaf = () => {
    soundEngine.playBrassChime();
    setLeafSprinkled(true);
    setJustServed('Fresh banana leaf sprinkled & ready to serve');
    setTimeout(() => setLeafSprinkled(false), 1100);
  };

  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!drizzleMode || platterType === 'feast_reference') return;
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const canvas = drizzleCanvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let px = e.clientX - rect.left;
    let py = e.clientY - rect.top;
    paintDrizzleStroke(ctx, px, py, px, py, drizzleFlavor);
    setHasDrizzle(true);

    const onMove = (ev: PointerEvent) => {
      const cx = ev.clientX - rect.left;
      const cy = ev.clientY - rect.top;
      paintDrizzleStroke(ctx, cx, cy, px, py, drizzleFlavor);
      px = cx;
      py = cy;
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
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
              onClick={handleSprinkleLeaf}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[var(--line-default)] bg-[var(--bg-raised)] px-2.5 text-xs font-semibold text-[var(--brand-strong)] hover:bg-[var(--brand-soft)]"
            >
              <Droplets className="h-3.5 w-3.5" aria-hidden />
              <span>Sprinkle leaf</span>
            </button>
          )}
          <span className="rounded-lg border border-[var(--line-default)] bg-[var(--bg-raised)] px-2.5 py-1 font-mono text-xs font-bold tabular-nums text-[var(--text-strong)]">
            {selectedDishes.length} served
          </span>
          {(selectedDishes.length > 0 || hasDrizzle) && onClearAll && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                clearDrizzle();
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
              onClick={() => {
                soundEngine.playClick();
                setDrizzleMode((m) => !m);
              }}
              className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-lg border px-2.5 text-xs font-bold transition-colors ${
                drizzleMode
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-ink)]'
                  : 'border-[var(--line-default)] bg-[var(--bg-surface)] text-[var(--text-strong)] hover:bg-[var(--bg-sunken)]'
              }`}
            >
              <span>{drizzleMode ? 'Ladle active (drag leaf)' : 'Hand drizzle'}</span>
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

      {/* CENTRAL STAGE: Real Photorealistic Transparent PNG Food Cutouts Served Onto Leaf */}
      <div
        ref={stageRef}
        onPointerDown={handleStagePointerDown}
        className={`relative w-full overflow-hidden rounded-2xl border-2 transition-[border-color,box-shadow] ${
          drizzleMode ? 'cursor-crosshair' : 'cursor-default'
        } ${
          dragState?.overStage
            ? 'border-[var(--accent)] shadow-[0_0_0_4px_color-mix(in_srgb,var(--accent)_35%,transparent)]'
            : 'border-[var(--line-default)] shadow-[var(--shadow-2)]'
        }`}
      >
        {platterType === 'banana_leaf' && (
          <div className="relative aspect-[16/9] min-h-[300px] w-full bg-[#efe7d4] sm:min-h-[400px]">
            <Image
              src="/images/food/banana-leaf-base.jpg"
              alt="Fresh green South Indian banana leaf"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 820px"
              draggable={false}
              className="object-cover"
            />

            {/* Traditional ceremonial sprinkle water sheen */}
            <AnimatePresence>
              {leafSprinkled && !reduce && (
                <motion.div
                  initial={{ opacity: 0, x: '-100%' }}
                  animate={{ opacity: [0, 0.55, 0], x: '120%' }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.95, ease: 'easeInOut' }}
                  aria-hidden
                  className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/45 to-transparent"
                />
              )}
            </AnimatePresence>
          </div>
        )}

        {(platterType === 'brass_thali' || platterType === 'silver_platter') && (
          <div className="relative flex aspect-[16/9] min-h-[340px] w-full items-center justify-center bg-[var(--bg-sunken)]/60 py-4 sm:min-h-[400px]">
            <div className="relative aspect-square h-full max-h-[380px]">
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
          <div className="relative aspect-[16/9] min-h-[300px] w-full bg-[#efe7d4] sm:min-h-[400px]">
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

        {/* REAL TRANSPARENT PNG FOOD ITEMS SERVED DIRECTLY ON THE LEAF (Roll Call style!) */}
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
                        : { opacity: 0, scale: 0.35, y: -32, rotate: rotateDeg - 10 }
                    }
                    animate={{ opacity: 1, scale: 1, y: 0, rotate: rotateDeg }}
                    exit={reduce ? undefined : { opacity: 0, scale: 0.45, y: -16 }}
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
                        filter: 'drop-shadow(0 12px 14px rgba(5, 22, 8, 0.56))',
                      }}
                    />

                    {/* Subtle hover-only label so nothing clutters the real food on the leaf */}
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

        {/* Interactive Canvas Drizzle Layer over food & leaf */}
        {platterType !== 'feast_reference' && (
          <canvas
            ref={drizzleCanvasRef}
            aria-hidden
            className="pointer-events-none absolute inset-0 h-full w-full"
          />
        )}

        {/* Animated Brass Serving Ladle */}
        <AnimatePresence>
          {ladleTarget && !reduce && platterType !== 'feast_reference' && (
            <motion.div
              key={ladleTarget.key}
              initial={{ opacity: 0, scale: 0.85, rotate: -35 }}
              animate={{ opacity: 1, scale: 1, rotate: -10 }}
              exit={{ opacity: 0, y: -18 }}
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
