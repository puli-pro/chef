'use client';

import React from 'react';
import { ArrowUp, ChefHat, MessageSquare, Scale, ShieldCheck, Truck } from 'lucide-react';
import { ScriptNote } from '@/components/calendar/calendar-visuals';
import { Button3D } from '@/components/ui/button-3d';
import { useChefStore } from '@/stores/chef-store';
import { CHEF } from '@/lib/site-config';
import { HOST_NOTES, MENU_CARD, PROMISES } from './booking-data';
import { FoodPlate } from './food-plate';
import { HOME_DISHES } from './food-photos';

const PROMISE_ICON = { quantity: Scale, grocery: MessageSquare, route: Truck, pure: ShieldCheck } as const;
const PROMISE_TONE = {
  quantity: 'bg-[var(--brand-soft)] text-[var(--brand-strong)]',
  grocery: 'bg-[var(--whatsapp-soft)] text-[var(--whatsapp-ink)]',
  route: 'bg-[var(--accent-soft)] text-[var(--accent-ink)]',
  pure: 'bg-[var(--signal-soft)] text-[var(--signal-ink)]',
} as const;

/** Four worries a wedding host has, answered on one long kitchen pass with perforated dividers. */
export function PromisePass() {
  return (
    <section aria-labelledby="promise-title">
      <div className="max-w-2xl">
        <ScriptNote className="text-xl" tilt={-2}>one less thing to worry about</ScriptNote>
        <h2 id="promise-title" className="mt-2 font-display text-[36px] font-semibold leading-[1.08] tracking-tight text-[var(--text-strong)] sm:text-[46px]">
          What we take off <em className="italic text-[var(--signal)]">your plate</em>
        </h2>
      </div>

      <ol className="paper-ticket mt-7 grid overflow-hidden rounded-3xl sm:grid-cols-2 lg:grid-cols-4">
        {PROMISES.map((p, i) => {
          const Icon = PROMISE_ICON[p.key as keyof typeof PROMISE_ICON];
          return (
            <li key={p.key} className={`relative px-6 py-7 ${i > 0 ? 'border-t-2 border-dashed border-[var(--line-default)] sm:border-t-0' : ''} ${i % 2 === 1 ? 'sm:border-l-2 sm:border-dashed sm:border-[var(--line-default)]' : ''} ${i >= 2 ? 'sm:border-t-2 sm:border-dashed lg:border-t-0' : ''} ${i > 0 ? 'lg:border-l-2 lg:border-dashed lg:border-[var(--line-default)]' : ''}`}>
              <span className={`flex h-14 w-14 items-center justify-center rounded-2xl ${PROMISE_TONE[p.key as keyof typeof PROMISE_TONE]}`}>
                <Icon aria-hidden className="h-7 w-7" />
              </span>
              <h3 className="mt-4 font-display text-[24px] font-semibold leading-tight text-[var(--text-strong)]">{p.title}</h3>
              <p className="mt-2 text-base leading-relaxed text-[var(--text-default)]">{p.text}</p>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/** The signature dishes as a printed menu card: dotted leaders, the name in Hindi beneath. */
export function MenuCard() {
  return (
    <section aria-labelledby="menu-title" className="grid gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-14">
      <div className="lg:pt-8">
        <ScriptNote className="text-xl" tilt={-2}>cooked on site, the same morning</ScriptNote>
        <h2 id="menu-title" className="mt-2 font-display text-[36px] font-semibold leading-[1.08] tracking-tight text-[var(--text-strong)] sm:text-[46px]">
          The dishes your guests will <em className="italic text-[var(--signal)]">talk about</em>
        </h2>
        <p className="mt-3 max-w-sm text-lg leading-snug text-[var(--text-default)]">
          Slow flames, clay ovens and pure desi ghee. Tap a plate on the belt above to add any of them to your feast.
        </p>
      </div>

      <div className="relative rounded-[28px] border-2 border-[var(--line-strong)] bg-[var(--bg-surface)] p-2 shadow-[var(--shadow-3)]">
        <div className="rounded-[22px] border border-dashed border-[var(--line-strong)] px-5 py-6 sm:px-9">
          <p className="text-center font-display text-lg italic text-[var(--signal)]">{CHEF.title} presents</p>
          <ul className="mt-4 divide-y divide-dashed divide-[var(--line-default)]">
            {MENU_CARD.map((d) => (
              <li key={d.name} className="flex items-start gap-4 py-4">
                {(() => { const h = HOME_DISHES.find((x) => x.id === d.dish); return h ? <FoodPlate dish={h} sizes="64px" rim={3} className="mt-0.5 w-[60px] flex-shrink-0 sm:w-[72px]" /> : null; })()}
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline gap-3">
                    <h3 className="font-display text-[21px] font-semibold leading-tight text-[var(--text-strong)] sm:text-2xl">{d.name}</h3>
                    <span aria-hidden className="hidden min-w-4 flex-1 -translate-y-1 border-b-2 border-dotted border-[var(--line-strong)] sm:block" />
                    <span className="hidden whitespace-nowrap rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-sm font-bold text-[var(--accent-ink)] sm:inline">{d.course}</span>
                  </div>
                  <p className="mt-1 text-base text-[var(--text-default)]"><span lang="hi" className="mr-2 font-semibold text-[var(--text-strong)]">{d.local}</span>{d.note}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/** Reviews as slips pinned with tape. Marked as samples until real ones replace them. */
export function HostNotes() {
  const tilt = [-1.2, 0.8, -0.6];
  return (
    <section aria-labelledby="notes-title">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="max-w-xl">
          <ScriptNote className="text-xl" tilt={-2}>from families like yours</ScriptNote>
          <h2 id="notes-title" className="mt-2 font-display text-[36px] font-semibold leading-[1.08] tracking-tight text-[var(--text-strong)] sm:text-[46px]">
            Words from the <em className="italic text-[var(--signal)]">host families</em>
          </h2>
        </div>
        <span className="rounded-full border-2 border-dashed border-[var(--line-strong)] px-3 py-1 text-sm font-semibold text-[var(--text-muted)]">Sample reviews, to be replaced with real ones</span>
      </div>

      <div className="mt-9 grid gap-7 md:grid-cols-3">
        {HOST_NOTES.map((n, i) => (
          <figure key={n.name} className="paper-ticket relative rounded-2xl px-6 pb-6 pt-8" style={{ transform: `rotate(${tilt[i]}deg)` }}>
            <span aria-hidden className="absolute -top-3 left-1/2 h-6 w-24 -translate-x-1/2 rotate-[-3deg] bg-[color-mix(in_srgb,var(--accent)_55%,transparent)] shadow-[var(--shadow-1)]" />
            <blockquote className="font-display text-[21px] italic leading-snug text-[var(--text-strong)]">&ldquo;{n.quote}&rdquo;</blockquote>
            <figcaption className="mt-4 border-t border-dashed border-[var(--line-default)] pt-3">
              <b className="block text-base text-[var(--text-strong)]">{n.name}</b>
              <span className="text-[15px] text-[var(--text-muted)]">{n.place}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

/** The last word: an invitation back to the plate, and a way into the chef's own console. */
export function ClosingInvite({ onBook }: { onBook: () => void }) {
  const setActiveTab = useChefStore((s) => s.setActiveTab);
  return (
    <section aria-labelledby="close-title" className="relative overflow-hidden rounded-[32px] bg-[var(--frame)] px-6 py-12 text-[var(--on-frame)] shadow-[var(--shadow-3)] sm:px-14 sm:py-16">
      <span aria-hidden className="pointer-events-none absolute -right-10 -top-10 h-56 w-56 rounded-full border-[18px] border-dashed border-[color-mix(in_srgb,var(--accent)_45%,transparent)]" />
      <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-2xl">
          <ScriptNote className="text-xl !text-[var(--accent)]" tilt={-2}>shubh vivah</ScriptNote>
          <h2 id="close-title" className="mt-2 font-display text-[40px] font-semibold leading-[1.05] tracking-tight sm:text-[56px]">
            Your date, <em className="italic text-[var(--accent)]">our kitchen.</em>
          </h2>
          <p className="mt-3 max-w-lg text-lg leading-snug text-[color-mix(in_srgb,var(--on-frame)_82%,transparent)]">
            Choose your dishes, pick the day and send it. {CHEF.title} will take it from there.
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
          <Button3D variant="saffron" onClick={onBook} sound="chime" className="!min-h-[64px] px-7 text-lg">
            <ArrowUp aria-hidden className="mr-2 h-6 w-6" /> Plan my feast
          </Button3D>
          <Button3D variant="cream" onClick={() => setActiveTab('calendar')} className="!min-h-[56px] px-7 text-base">
            <ChefHat aria-hidden className="mr-2 h-6 w-6" /> Chef? Open the kitchen console
          </Button3D>
        </div>
      </div>
    </section>
  );
}
