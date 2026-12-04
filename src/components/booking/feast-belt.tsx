'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, ChevronLeft, ChevronRight, Pause, Play, Plus, X } from 'lucide-react';
import { ScriptNote } from '@/components/calendar/calendar-visuals';
import { Button3D } from '@/components/ui/button-3d';
import { soundEngine } from '@/lib/sound';
import { FoodPlate } from './food-plate';
import { HOME_DISHES, RING_COLOUR, type HomeDish } from './food-photos';
import type { FeastOrder } from './use-feast-order';

/* The belt is drawn once at this size and scaled to fit, so it is the same shape on a phone and a wide screen */
const L = 430;                    // length of each straight
const R = 112;                    // radius of the turns (the plates ride the centre line)
const PLATE = 150;
const W = L + 2 * (R + 78);       // belt width
const H = 2 * (R + 78);           // belt height
const TILT = 52;                  // degrees the table is tipped towards the viewer
const PERIM = 2 * L + 2 * Math.PI * R;
const CRUISE = 34;                // px per second

/** Point on the stadium-shaped loop, `s` px along it (clockwise from the top left). */
function onLoop(s: number): { x: number; y: number } {
  let d = ((s % PERIM) + PERIM) % PERIM;
  if (d < L) return { x: -L / 2 + d, y: -R };
  d -= L;
  if (d < Math.PI * R) { const a = -Math.PI / 2 + d / R; return { x: L / 2 + R * Math.cos(a), y: R * Math.sin(a) }; }
  d -= Math.PI * R;
  if (d < L) return { x: L / 2 - d, y: R };
  d -= L;
  const a = Math.PI / 2 + d / R;
  return { x: -L / 2 + R * Math.cos(a), y: R * Math.sin(a) };
}

/**
 * The wedding belt: every dish goes round on a loop, like plates at a kaiten counter.
 * Hover stops it, drag turns it by hand (a flick keeps spinning), tap a plate for its story.
 */
export function FeastBelt({ order }: { order: FeastOrder }) {
  const reduce = useReducedMotion();
  const fit = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.5);
  const plateRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const st = useRef({ offset: 0, speed: 0, vel: 0, step: 0, hover: false, paused: false, drag: false, moved: 0, lastX: 0, lastT: 0 });
  const [paused, setPaused] = useState(false);
  const [hoverId, setHoverId] = useState<string | null>(null);
  const [open, setOpen] = useState<HomeDish | null>(null);

  useEffect(() => {
    const el = fit.current;
    if (!el) return;
    const f = () => setScale(el.clientWidth / W);
    f();
    const ro = new ResizeObserver(f);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const place = useCallback(() => {
    const gap = PERIM / HOME_DISHES.length;
    plateRefs.current.forEach((el, k) => {
      if (!el) return;
      const p = onLoop(st.current.offset + k * gap);
      el.style.transform = `translate(${(p.x - PLATE / 2).toFixed(1)}px, ${(p.y - PLATE / 2).toFixed(1)}px)`;
      el.style.zIndex = String(Math.round(p.y + R + 10));
    });
  }, []);

  useEffect(() => {
    place();
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const s = st.current;
      const want = s.paused || s.hover || s.drag || reduce ? 0 : CRUISE;
      s.speed += (want - s.speed) * Math.min(1, dt * 4);
      s.offset += s.speed * dt;
      if (!s.drag) { s.offset += s.vel * dt; s.vel *= Math.pow(0.05, dt); if (Math.abs(s.vel) < 4) s.vel = 0; }
      if (s.step) { const mv = s.step * Math.min(1, dt * 6); s.offset += mv; s.step -= mv; if (Math.abs(s.step) < 0.5) { s.offset += s.step; s.step = 0; } }
      place();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [place, reduce]);

  const down = (e: React.PointerEvent) => {
    const s = st.current;
    s.drag = true; s.moved = 0; s.lastX = e.clientX; s.lastT = performance.now(); s.vel = 0;
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
  };
  const move = (e: React.PointerEvent) => {
    const s = st.current;
    if (!s.drag) return;
    const dx = e.clientX - s.lastX;
    const now = performance.now();
    // the top run of the belt travels right, the bottom run travels left: follow the hand either way
    const box = fit.current!.getBoundingClientRect();
    const sign = e.clientY < box.top + box.height * 0.5 ? 1 : -1;
    const along = (dx / scale) * sign;
    s.offset += along;
    s.vel = (along / Math.max(1, now - s.lastT)) * 1000;
    s.moved += Math.abs(dx);
    s.lastX = e.clientX; s.lastT = now;
  };
  const up = () => { const s = st.current; s.drag = false; s.vel = Math.max(-900, Math.min(900, s.vel)); };

  const stepBy = (dir: number) => { soundEngine.playClick(); st.current.step += dir * (PERIM / HOME_DISHES.length); };
  const togglePause = () => { soundEngine.playClick(); st.current.paused = !st.current.paused; setPaused(st.current.paused); };
  const choose = (d: HomeDish) => { if (st.current.moved > 6) return; soundEngine.playClick(); setOpen(d); };

  const shown = HOME_DISHES.find((d) => d.id === hoverId);

  return (
    <section aria-labelledby="belt-title">
      <div className="max-w-2xl">
        <ScriptNote className="text-xl" tilt={-2}>hover to stop it, drag to spin it</ScriptNote>
        <h2 id="belt-title" className="mt-2 font-display text-[36px] font-semibold leading-[1.08] tracking-tight text-[var(--text-strong)] sm:text-[48px]">
          The wedding belt, <em className="italic text-[var(--signal)]">going round</em>
        </h2>
        <p className="mt-3 max-w-lg text-lg leading-snug text-[var(--text-default)]">
          A taste of what leaves our kitchen. Tap any plate to read about it and add it to your feast.
        </p>
      </div>

      <div
        className="relative mt-6 overflow-hidden rounded-[32px] border-2 border-[var(--line-default)] bg-[var(--bg-surface)] shadow-[var(--shadow-2)] sm:rounded-[40px]"
        style={{ background: 'radial-gradient(90% 90% at 50% 0%, var(--bg-raised), var(--bg-sunken))' }}
        onPointerEnter={(e) => { if (e.pointerType === 'mouse') st.current.hover = true; }}
        onPointerLeave={() => { st.current.hover = false; setHoverId(null); }}
      >
        <div ref={fit} className="relative mx-auto w-full max-w-[1000px] touch-pan-y select-none" style={{ height: H * scale * 0.84 }}
          onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
          <div className="absolute left-0 origin-top-left" style={{ width: W, height: H, top: -H * scale * 0.04, transform: `scale(${scale})` }}>
            <div style={{ perspective: 1700, width: W, height: H }}>
              <div style={{ width: W, height: H, transform: `rotateX(${TILT}deg)`, transformStyle: 'preserve-3d', position: 'relative' }}>
                {/* belt: a metal rim, a dark band, a brass island in the middle */}
                <div aria-hidden className="absolute inset-0 rounded-full" style={{
                  background: 'linear-gradient(180deg, #4a4a48, #1e1e1c)', boxShadow: '0 0 0 10px #b8b6ae, 0 0 0 14px #8b8982, 0 60px 60px -10px rgb(0 0 0 / 0.45)',
                }} />
                <div aria-hidden className="absolute rounded-full" style={{
                  left: R + 78 - 44, top: R + 78 - 44, width: W - 2 * (R + 78 - 44), height: 88,
                  background: 'linear-gradient(180deg, var(--art-brass-1), var(--art-brass-2) 60%, var(--art-brass-3))', boxShadow: 'inset 0 4px 10px rgb(255 255 255 / 0.5), 0 0 0 6px #b8b6ae',
                }} />
                {/* belt slats */}
                <svg aria-hidden className="absolute inset-0 h-full w-full opacity-40" viewBox={`0 0 ${W} ${H}`}>
                  {Array.from({ length: 36 }).map((_, k) => {
                    const p = onLoop((k * PERIM) / 36); const q = onLoop((k * PERIM) / 36 + 1);
                    const nx = q.x - p.x; const ny = q.y - p.y; const len = Math.hypot(nx, ny) || 1;
                    const ox = (-ny / len) * 56; const oy = (nx / len) * 56;
                    const f = (n: number) => n.toFixed(1);
                    return <line key={k} x1={f(W / 2 + p.x - ox)} y1={f(H / 2 + p.y - oy)} x2={f(W / 2 + p.x + ox)} y2={f(H / 2 + p.y + oy)} stroke="#6a6a66" strokeWidth="2" />;
                  })}
                </svg>

                <div className="absolute left-1/2 top-1/2" style={{ width: 0, height: 0, transformStyle: 'preserve-3d' }}>
                  {HOME_DISHES.map((d, k) => {
                    const ring = RING_COLOUR[d.ring].colour;
                    return (
                      <button
                        key={d.id}
                        ref={(el) => { plateRefs.current[k] = el; }}
                        type="button"
                        aria-label={`${d.name}. Open details`}
                        onClick={() => choose(d)}
                        onPointerEnter={(e) => { if (e.pointerType === 'mouse') setHoverId(d.id); }}
                        onFocus={() => setHoverId(d.id)}
                        onBlur={() => setHoverId(null)}
                        className="absolute left-0 top-0 rounded-full focus-visible:outline-none focus-visible:ring-[6px] focus-visible:ring-[var(--accent)]"
                        style={{ width: PLATE, height: PLATE, willChange: 'transform' }}
                      >
                        <span className="relative block h-full w-full rounded-full p-[9px]" style={{ background: 'var(--bg-raised)', boxShadow: `0 0 0 6px ${ring}, 0 14px 22px rgb(0 0 0 / 0.5)` }}>
                          <FoodPlate dish={d} sizes="150px" rim={0} className="!shadow-none" />
                        </span>
                        {order.dishIds.includes(d.id) && (
                          <span aria-hidden className="absolute -right-1 -top-1 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-[var(--brand)] text-white shadow-[var(--shadow-2)] ring-2 ring-[var(--bg-raised)]"><Check className="h-5 w-5" strokeWidth={3} /></span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* what the pointer is on, the controls, and the colour key */}
        <div className="relative border-t-2 border-dashed border-[var(--line-default)] px-5 py-4 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
            <p className="min-h-[28px] text-base text-[var(--text-default)]" aria-live="polite">
              {shown ? <><b className="font-display text-xl text-[var(--text-strong)]">{shown.name}</b> <span className="text-[var(--text-muted)]">· {shown.course}{shown.rate ? ` · ₹${shown.rate} a guest` : ''}</span></> : 'Tap a plate to open it.'}
            </p>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => stepBy(-1)} aria-label="Previous plate" className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-[var(--line-strong)] bg-[var(--bg-raised)] text-[var(--text-strong)] shadow-[var(--shadow-1)] hover:bg-[var(--brand-soft)]"><ChevronLeft className="h-6 w-6" /></button>
              <button type="button" onClick={togglePause} aria-label={paused ? 'Start the belt' : 'Stop the belt'} aria-pressed={paused} className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-[var(--line-strong)] bg-[var(--bg-raised)] text-[var(--text-strong)] shadow-[var(--shadow-1)] hover:bg-[var(--brand-soft)]">{paused ? <Play className="h-5 w-5" /> : <Pause className="h-5 w-5" />}</button>
              <button type="button" onClick={() => stepBy(1)} aria-label="Next plate" className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-[var(--line-strong)] bg-[var(--bg-raised)] text-[var(--text-strong)] shadow-[var(--shadow-1)] hover:bg-[var(--brand-soft)]"><ChevronRight className="h-6 w-6" /></button>
            </div>
          </div>
          <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm font-semibold text-[var(--text-strong)]" aria-label="Ring colours">
            {Object.values(RING_COLOUR).map((r) => (
              <li key={r.label} className="flex items-center gap-2"><span aria-hidden className="h-3.5 w-3.5 rounded-full border-[3px] bg-[var(--bg-raised)]" style={{ borderColor: r.colour }} />{r.label}</li>
            ))}
          </ul>
        </div>
      </div>

      <DishDialog dish={open} order={order} onClose={() => setOpen(null)} />
    </section>
  );
}

/** One dish, large: the photograph, the story, and a way onto the feast. */
function DishDialog({ dish, order, onClose }: { dish: HomeDish | null; order: FeastOrder; onClose: () => void }) {
  const reduce = useReducedMotion();
  useEffect(() => {
    if (!dish) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [dish, onClose]);

  if (typeof document === 'undefined') return null;
  const picked = dish ? order.dishIds.includes(dish.id) : false;
  return createPortal(
    <AnimatePresence>
      {dish && (
        <div className="fixed inset-0 z-[90] flex items-end justify-center sm:items-center sm:p-6">
          <motion.div initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-[rgb(30_24_10/0.62)]" onClick={onClose} aria-hidden />
          <motion.div
            role="dialog" aria-modal="true" aria-label={dish.name}
            initial={reduce ? false : { y: 40, opacity: 0, scale: 0.97 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 30, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="paper-ticket relative max-h-[94dvh] w-full overflow-y-auto rounded-t-3xl p-6 sm:max-w-[520px] sm:rounded-3xl sm:p-8"
          >
            <button type="button" onClick={onClose} aria-label="Close" className="absolute right-3 top-3 z-10 flex h-12 w-12 items-center justify-center rounded-xl text-[var(--text-strong)] hover:bg-[var(--bg-sunken)]"><X className="h-6 w-6" /></button>
            <div className="mx-auto w-[min(62vw,260px)]"><FoodPlate dish={dish} sizes="260px" rim={8} priority /></div>
            <p className="mt-5 text-center text-sm font-bold text-[var(--accent-ink)]">{dish.course}</p>
            <h3 className="mt-1 text-center font-display text-[34px] font-semibold leading-tight tracking-tight text-[var(--text-strong)]">{dish.name}</h3>
            <p lang="hi" className="text-center font-display text-xl text-[var(--signal)]">{dish.local}</p>
            <p className="mt-3 text-center text-base leading-relaxed text-[var(--text-default)]">{dish.blurb}</p>
            <p className="mt-3 text-center font-mono text-sm font-bold tabular-nums text-[var(--text-strong)]">{dish.rate ? `₹${dish.rate} a guest` : 'Priced with the live counters'}</p>
            <Button3D variant={picked ? 'cream' : 'vacant'} onClick={() => order.toggleDish(dish.id)} className="mt-5 w-full !min-h-[60px] text-lg">
              {picked ? <><Check aria-hidden className="mr-2 h-6 w-6" strokeWidth={3} /> On my feast. Tap to remove</> : <><Plus aria-hidden className="mr-2 h-6 w-6" strokeWidth={3} /> Add to my feast</>}
            </Button3D>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
