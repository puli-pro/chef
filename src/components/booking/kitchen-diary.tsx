'use client';

import React, { useMemo, useState } from 'react';
import { CheckCircle2, ChevronLeft, ChevronRight, Clock, Lock } from 'lucide-react';
import { MONTH_NAMES, WEEKDAYS, buildWeeks, longDate, parts } from '@/components/calendar/calendar-dates';
import { ScriptNote } from '@/components/calendar/calendar-visuals';
import { CHEF } from '@/lib/site-config';
import { soundEngine } from '@/lib/sound';
import type { FeastOrder } from './use-feast-order';

/**
 * The chef's kitchen diary, shown to families: which days are free, which are being talked about, which are gone.
 * It reads the same calendar the chef uses, but never shows another family's name.
 */
export function KitchenDiary({ order }: { order: FeastOrder }) {
  const { date, setDate, phaseOf, dateStatus, today } = order;
  const start = parts(date);
  const [view, setView] = useState({ y: start.y, m: start.m });
  const weeks = useMemo(() => buildWeeks(view.y, view.m), [view]);
  const todayParts = today ? parts(today) : null;
  const atFirstMonth = !!todayParts && view.y * 12 + view.m <= todayParts.y * 12 + todayParts.m;

  const go = (d: number) => {
    const k = view.y * 12 + view.m + d;
    const y = Math.floor(k / 12);
    setView({ y, m: k - y * 12 });
  };

  const headline =
    dateStatus === 'vacant' ? <>{longDate(date)} is <em className="italic text-[var(--status-vacant-ink)]">free.</em></>
    : dateStatus === 'in_talks' ? <>{longDate(date)} is <em className="italic text-[var(--status-talks-ink)]">being discussed.</em></>
    : <>{longDate(date)} is <em className="italic text-[var(--signal)]">booked.</em></>;
  const Icon = dateStatus === 'vacant' ? CheckCircle2 : dateStatus === 'in_talks' ? Clock : Lock;

  return (
    <section aria-labelledby="diary-title" className="grid items-center gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-14">
      <div>
        <ScriptNote className="text-xl" tilt={-2}>is your date free?</ScriptNote>
        <h2 id="diary-title" className="mt-2 font-display text-[36px] font-semibold leading-[1.08] tracking-tight text-[var(--text-strong)] sm:text-[46px]">
          {CHEF.name}&apos;s kitchen <em className="italic text-[var(--signal)]">diary</em>
        </h2>
        <p className="mt-3 max-w-md text-lg leading-snug text-[var(--text-default)]">
          This is the same diary the chef plans from. Tap a free day to move your slip to it.
        </p>

        <div role="status" className="mt-6 flex items-start gap-3 rounded-2xl border-2 border-dashed border-[var(--line-strong)] bg-[var(--bg-surface)] p-4">
          <Icon aria-hidden className={`mt-1 h-7 w-7 flex-shrink-0 ${dateStatus === 'vacant' ? 'text-[var(--status-vacant)]' : dateStatus === 'in_talks' ? 'text-[var(--accent-strong)]' : 'text-[var(--signal)]'}`} />
          <p className="font-display text-[26px] leading-tight text-[var(--text-strong)]">{headline}</p>
        </div>

        <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-[15px] font-semibold text-[var(--text-strong)]" aria-label="Key">
          <li className="flex items-center gap-2"><span aria-hidden className="h-4 w-4 rounded-full border-2 border-[var(--line-strong)] bg-[var(--bg-raised)]" /> Free</li>
          <li className="flex items-center gap-2"><span aria-hidden className="h-4 w-4 rounded-full border-2 border-dashed border-[var(--accent-strong)] bg-[var(--accent-soft)]" /> In talks</li>
          <li className="flex items-center gap-2"><span aria-hidden className="h-4 w-4 rounded-full bg-[var(--signal)]" /> Booked</li>
        </ul>
      </div>

      {/* A diary page: spiral binding on the left, one month, a pen ring round your day */}
      <div className="relative rounded-[28px] bg-[var(--bg-raised)] py-5 pl-12 pr-4 shadow-[var(--shadow-3)] ring-1 ring-[var(--line-default)] sm:pl-14 sm:pr-6">
        <div aria-hidden className="absolute bottom-6 left-3 top-6 flex w-6 flex-col justify-between sm:left-4">
          {Array.from({ length: 9 }).map((_, i) => (
            <span key={i} className="block h-3.5 w-6 rounded-full bg-[var(--frame)] shadow-[inset_0_2px_3px_rgb(0_0_0/0.5)]" />
          ))}
        </div>

        <div className="flex items-center justify-between">
          <button type="button" onClick={() => go(-1)} disabled={atFirstMonth} aria-label="Previous month"
            className="flex h-12 w-12 items-center justify-center rounded-xl text-[var(--text-strong)] hover:bg-[var(--bg-sunken)] disabled:opacity-30">
            <ChevronLeft className="h-6 w-6" />
          </button>
          <h3 className="font-display text-[26px] font-semibold text-[var(--text-strong)]">
            {MONTH_NAMES[view.m]} <em className="italic text-[var(--signal)]">{view.y}</em>
          </h3>
          <button type="button" onClick={() => go(1)} aria-label="Next month"
            className="flex h-12 w-12 items-center justify-center rounded-xl text-[var(--text-strong)] hover:bg-[var(--bg-sunken)]">
            <ChevronRight className="h-6 w-6" />
          </button>
        </div>

        <div className="mt-2 grid grid-cols-7 text-center" aria-hidden>
          {WEEKDAYS.map((w) => <span key={w} className="py-1.5 font-display text-sm italic text-[var(--text-muted)]">{w.slice(0, 2)}</span>)}
        </div>

        <div role="grid" aria-label={`${MONTH_NAMES[view.m]} ${view.y}`} className="grid grid-cols-7 gap-y-1.5 border-t border-[var(--line-subtle)] pt-2">
          {weeks.flat().map((c) => {
            if (!c.inMonth) return <span key={c.ds} aria-hidden />;
            const phase = phaseOf(c.ds);
            const past = !!today && c.ds < today;
            const sel = c.ds === date;
            const booked = phase === 'finalized';
            return (
              <button
                key={c.ds}
                type="button"
                role="gridcell"
                disabled={past || booked}
                aria-selected={sel}
                aria-label={`${c.day} ${MONTH_NAMES[view.m]}${booked ? ', booked' : phase === 'in_talks' ? ', in talks' : past ? ', past' : ', free'}`}
                onClick={() => { soundEngine.playClick(); setDate(c.ds); }}
                className={`relative mx-auto flex h-12 w-12 items-center justify-center rounded-full font-display text-lg font-semibold tabular-nums transition-colors ${
                  booked ? 'bg-[var(--signal)] text-white'
                  : phase === 'in_talks' ? 'border-2 border-dashed border-[var(--accent-strong)] bg-[var(--accent-soft)] text-[var(--status-talks-ink)]'
                  : past ? 'text-[var(--text-faint)]'
                  : 'text-[var(--text-strong)] hover:bg-[var(--brand-soft)]'}`}
              >
                {c.day}
                {sel && <span aria-hidden className="pointer-events-none absolute -inset-[3px] rounded-full border-[3px] border-[var(--brand)]" style={{ transform: 'rotate(-6deg) scale(1.04)', borderRadius: '52% 48% 50% 50% / 50% 52% 48% 50%' }} />}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
