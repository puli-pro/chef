'use client';

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowDown, Check, Plus } from 'lucide-react';
import { Button3D } from '@/components/ui/button-3d';
import { CHEF } from '@/lib/site-config';
import { soundEngine } from '@/lib/sound';
import { Toran } from './toran';
import { FoodPlate } from './food-plate';
import { HOME_DISHES } from './food-photos';
import type { FeastOrder } from './use-feast-order';

const N = HOME_DISHES.length;

/**
 * The first screen. A doorway hung with a toran; one dish at a time swings in on an orbit over a colour that
 * changes with it; a row of plates underneath chooses which. It plays by itself until a visitor touches it.
 */
export function HeroStage({ order, onPlan, onBelt }: { order: FeastOrder; onPlan: () => void; onBelt: () => void }) {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1);
  const [hold, setHold] = useState(false);
  const [auto, setAuto] = useState(true);
  const dish = HOME_DISHES[i];
  const picked = order.dishIds.includes(dish.id);

  const go = (n: number) => { setDir(n >= i ? 1 : -1); setI(n); };

  useEffect(() => {
    if (!auto || hold || reduce) return;
    const t = window.setInterval(() => { setDir(1); setI((p) => (p + 1) % N); }, 6500);
    return () => window.clearInterval(t);
  }, [auto, hold, reduce]);

  const swing = {
    enter: (d: number) => ({ rotate: d * 52, x: d * 110, y: 30, scale: 0.72, opacity: 0 }),
    center: { rotate: 0, x: 0, y: 0, scale: 1, opacity: 1 },
    exit: (d: number) => ({ rotate: -d * 52, x: -d * 110, y: 30, scale: 0.72, opacity: 0 }),
  };

  return (
    <section
      id="feast-stage"
      aria-labelledby="stage-title"
      className="relative overflow-hidden rounded-[32px] border-2 border-[var(--line-default)] shadow-[var(--shadow-2)] sm:rounded-[44px]"
      style={{ background: 'repeating-linear-gradient(90deg, var(--bg-canvas) 0 4.2rem, color-mix(in srgb, var(--accent-soft) 55%, var(--bg-canvas)) 4.2rem 8.4rem)' }}
    >
      <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(120% 70% at 50% 0%, color-mix(in srgb, var(--bg-surface) 88%, transparent), transparent 72%)' }} />
      <Toran className="absolute inset-x-0 top-0" />

      <div className="relative px-5 pb-6 pt-[84px] sm:px-10 xl:px-14" onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)} onFocusCapture={() => setHold(true)} onBlurCapture={() => setHold(false)}>
        <div className="grid gap-x-6 gap-y-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-y-0">
          {/* Who we are */}
          <header className="max-w-[560px] lg:col-start-1 lg:row-start-1 lg:self-end">
            <p className="inline-flex items-center gap-2 rounded-full bg-[var(--bg-raised)] px-3.5 py-1.5 text-sm font-semibold text-[var(--text-strong)] shadow-[var(--shadow-1)] sm:text-[15px]">
              <span aria-hidden className="h-2.5 w-2.5 rounded-full bg-[var(--status-vacant)]" />
              Wedding catering by {CHEF.title}
            </p>
            <h1 id="stage-title" className="mt-5 font-display text-[46px] font-bold leading-[0.98] tracking-[-0.035em] text-[var(--text-strong)] sm:text-[68px] xl:text-[84px]">
              Craft your <em className="font-semibold italic text-[var(--signal)]">perfect</em> wedding feast.
            </h1>
          </header>

          {/* The orbit: colour, plate, title, chef card */}
          <div className="relative mx-auto flex w-full max-w-[640px] flex-col items-center lg:col-start-2 lg:row-span-2 lg:row-start-1 xl:block xl:h-[600px] xl:max-w-none">
            <motion.div
              aria-hidden
              className="absolute left-1/2 top-[2%] h-[72%] w-[92%] -translate-x-1/2 -rotate-[14deg] xl:left-auto xl:right-[-4%] xl:top-[0%] xl:h-[88%] xl:w-[86%] xl:translate-x-0"
              style={{ borderRadius: '46% 54% 58% 42% / 52% 44% 56% 48%' }}
              animate={{ backgroundColor: dish.tint }}
              transition={{ duration: reduce ? 0 : 0.8 }}
            />

            <div className="relative z-10 mt-2 w-[min(78vw,420px)] xl:absolute xl:right-[3%] xl:top-[2%] xl:mt-0 xl:w-[min(32vw,470px)]" style={{ perspective: 1200 }}>
              <div className="relative aspect-square w-full">
                <AnimatePresence mode="popLayout" custom={dir} initial={false}>
                  <motion.div
                    key={dish.id}
                    custom={dir}
                    variants={swing}
                    initial={reduce ? false : 'enter'}
                    animate="center"
                    exit={reduce ? undefined : 'exit'}
                    transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                    style={{ transformOrigin: '50% 135%' }}
                    className="absolute inset-0"
                  >
                    <FoodPlate dish={dish} priority sizes="(min-width: 1024px) 470px, 78vw" rim={10} />
                    <span className="absolute -right-2 top-[6%] z-10 -rotate-6 rounded-md border-[3px] border-double border-[var(--signal)] bg-[color-mix(in_srgb,var(--bg-raised)_92%,transparent)] px-2.5 py-1 font-display text-sm font-bold uppercase leading-tight tracking-wide text-[var(--signal)] shadow-[var(--shadow-1)] sm:text-base">
                      {dish.tag}
                    </span>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            {/* Title in two weights, wiped in */}
            <div className="relative z-20 mt-6 w-full text-center xl:absolute xl:bottom-[34px] xl:left-0 xl:mt-0 xl:w-[56%] xl:text-left" aria-live="polite">
              <motion.h2 key={dish.id} className="font-display leading-[0.95] tracking-[-0.02em] text-[var(--text-strong)]">
                <motion.span
                  className="block text-[26px] font-light italic text-[var(--text-default)] sm:text-[34px]"
                  initial={reduce ? false : { clipPath: 'inset(0 100% 0 0)' }} animate={{ clipPath: 'inset(0 0% 0 0)' }} transition={{ duration: 0.6, delay: 0.15, ease: 'easeOut' }}
                >{dish.lead}</motion.span>
                <motion.span
                  className="block text-[40px] font-extrabold sm:text-[58px] xl:text-[66px]"
                  initial={reduce ? false : { clipPath: 'inset(0 0 0 100%)' }} animate={{ clipPath: 'inset(0 0 0 0%)' }} transition={{ duration: 0.6, delay: 0.3, ease: 'easeOut' }}
                >{dish.main}</motion.span>
              </motion.h2>
              <p lang="hi" className="mt-1 font-display text-xl text-[var(--signal)]">{dish.local}</p>
            </div>

            <div className="relative z-20 mt-4 w-full max-w-[330px] xl:absolute xl:bottom-0 xl:right-0 xl:mt-0">
              <div className="paper-ticket rounded-2xl p-4">
                <p className="text-sm font-bold text-[var(--accent-ink)]">{dish.course}</p>
                <p className="mt-1 text-[15px] leading-snug text-[var(--text-default)]">{dish.blurb}</p>
                <div className="mt-3 flex items-center justify-between gap-3">
                  <span className="font-mono text-sm font-bold tabular-nums text-[var(--text-strong)]">{dish.rate ? `₹${dish.rate} a guest` : 'Priced with the counters'}</span>
                  <button
                    type="button"
                    aria-pressed={picked}
                    onClick={() => order.toggleDish(dish.id)}
                    className={`flex min-h-[48px] items-center gap-2 rounded-xl border-2 px-3.5 text-[15px] font-bold transition-colors ${
                      picked ? 'border-[var(--brand)] bg-[var(--brand)] text-white' : 'border-[var(--line-strong)] bg-[var(--bg-raised)] text-[var(--text-strong)] hover:border-[var(--brand)]'}`}
                  >
                    {picked ? <Check aria-hidden className="h-4 w-4" strokeWidth={3} /> : <Plus aria-hidden className="h-4 w-4" strokeWidth={3} />}
                    {picked ? 'On my feast' : 'Add to my feast'}
                  </button>
                </div>
              </div>
            </div>
          </div>
          {/* The two things to do */}
          <div className="max-w-[560px] lg:col-start-1 lg:row-start-2 lg:self-start">
            <p className="mt-5 max-w-[30rem] text-lg leading-snug text-[var(--text-default)] sm:text-xl">
              <b className="text-[var(--text-strong)]">Cooked live at your venue</b> over wood fire and clay oven. Choose what goes on the table, pick your day, and we take it from there.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button3D variant="booked" sound="chime" onClick={onPlan} className="!min-h-[60px] px-7 text-lg">Plan my feast</Button3D>
              <Button3D variant="cream" onClick={onBelt} className="!min-h-[60px] px-6 text-lg">
                See the whole menu <ArrowDown aria-hidden className="ml-2 h-5 w-5" />
              </Button3D>
            </div>
            <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-[15px] font-semibold text-[var(--text-strong)]">
              {['Pure veg and Jain kitchens', 'Grocery list on WhatsApp', 'Truck routed to your gate'].map((t) => (
                <li key={t} className="flex items-center gap-2"><Check aria-hidden className="h-4 w-4 text-[var(--brand)]" strokeWidth={3} />{t}</li>
              ))}
            </ul>
          </div>

        </div>

        {/* The row of plates: choose one, and the orbit turns to it */}
        <nav aria-label="Choose a dish" className="scrollbar-none mt-9 flex snap-x gap-2.5 overflow-x-auto pb-2 sm:justify-center">
          {HOME_DISHES.map((d, n) => (
            <button
              key={d.id}
              type="button"
              aria-current={n === i}
              onClick={() => { soundEngine.playClick(); setAuto(false); go(n); }}
              className={`group flex w-[92px] flex-shrink-0 snap-center flex-col items-center gap-1.5 rounded-2xl px-1.5 pb-2 pt-2 transition-[background-color,transform] ${
                n === i ? 'bg-[var(--bg-raised)] shadow-[var(--shadow-2)] ring-2 ring-[var(--accent)]' : 'hover:-translate-y-1 hover:bg-[color-mix(in_srgb,var(--bg-raised)_70%,transparent)]'}`}
            >
              <FoodPlate dish={d} sizes="72px" rim={3} className="w-[68px]" />
              <span className={`text-center text-[13px] font-bold leading-tight ${n === i ? 'text-[var(--text-strong)]' : 'text-[var(--text-muted)] group-hover:text-[var(--text-strong)]'}`}>{d.main}</span>
            </button>
          ))}
        </nav>
      </div>
    </section>
  );
}
