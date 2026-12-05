'use client';

import React, { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useChefStore } from '@/stores/chef-store';
import { MASTER_DISHES } from '@/lib/mock-data';
import { MealSession, MealSessionType } from '@/types/catering';
import { soundEngine } from '@/lib/sound';
import { ScriptNote } from '@/components/calendar/calendar-visuals';
import { formatRange } from '@/components/calendar/calendar-dates';
import { inputClass } from '@/components/intake/intake-field';
import { BananaLeafPlatter } from './banana-leaf-platter';
import { DishConveyor } from './dish-conveyor';
import { LiveKot } from './live-kot';
import {
  Calendar,
  Check,
  Copy,
  LayoutGrid,
  Leaf,
  Moon,
  Sparkles,
  Sun,
  Sunrise,
  Trash2,
  Users,
  X,
} from 'lucide-react';

type WorkspaceView = 'catalog' | 'platter';

const MEAL_ORDER: Record<MealSessionType, number> = {
  breakfast: 0,
  lunch: 1,
  high_tea_snacks: 2,
  dinner: 3,
  midnight_counter: 4,
};

const MEAL_META: Record<
  MealSessionType,
  {
    title: string;
    icon: React.ReactNode;
    badgeTone: string;
    presetLabel: string;
    presetDishes: string[];
  }
> = {
  breakfast: {
    title: 'Breakfast',
    icon: <Sunrise className="h-4 w-4" aria-hidden />,
    badgeTone: 'bg-[var(--accent-soft)] text-[var(--accent-ink)] border-[var(--accent)]/40',
    presetLabel: 'Fill Breakfast Essentials',
    presetDishes: ['dish-banana-chips', 'dish-chutneys', 'dish-butter-naan', 'dish-gulab-jamun'],
  },
  lunch: {
    title: 'Lunch',
    icon: <Sun className="h-4 w-4" aria-hidden />,
    badgeTone: 'bg-[#fcebd9] text-[#8a450c] border-[var(--color-copper)]/40',
    presetLabel: 'Fill Royal Lunch',
    presetDishes: ['dish-biryani', 'dish-dal-makhani', 'dish-shahi-paneer', 'dish-butter-naan', 'dish-papad'],
  },
  dinner: {
    title: 'Dinner',
    icon: <Moon className="h-4 w-4" aria-hidden />,
    badgeTone: 'bg-[var(--brand-soft)] text-[var(--brand-strong)] border-[var(--brand-mid)]',
    presetLabel: 'Fill Grand Dinner',
    presetDishes: [
      'dish-paneer-tikka',
      'dish-shahi-paneer',
      'dish-dal-makhani',
      'dish-biryani',
      'dish-butter-naan',
      'dish-gulab-jamun',
    ],
  },
  high_tea_snacks: {
    title: 'High Tea',
    icon: <Sun className="h-4 w-4" aria-hidden />,
    badgeTone: 'bg-[var(--accent-soft)] text-[var(--accent-ink)] border-[var(--accent)]/40',
    presetLabel: 'Fill High Tea',
    presetDishes: ['dish-paneer-tikka', 'dish-banana-chips', 'dish-chutneys'],
  },
  midnight_counter: {
    title: 'Midnight Counter',
    icon: <Moon className="h-4 w-4" aria-hidden />,
    badgeTone: 'bg-[var(--brand-soft)] text-[var(--brand-strong)] border-[var(--brand-mid)]',
    presetLabel: 'Fill Midnight Counter',
    presetDishes: ['dish-dal-makhani', 'dish-butter-naan', 'dish-gulab-jamun'],
  },
};

function formatDayChip(isoDate: string): string {
  if (!isoDate) return '';
  const d = new Date(`${isoDate}T00:00:00Z`);
  return d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric', timeZone: 'UTC' });
}

export function CulinaryBoard() {
  const {
    events,
    activeEventId,
    setActiveEventId,
    activeSessionId,
    setActiveSessionId,
    toggleDishInSession,
    setSessionDishes,
  } = useChefStore();

  const reduce = useReducedMotion();
  const [view, setView] = useState<WorkspaceView>('catalog');

  const currentEvent = events.find((e) => e.id === activeEventId) || events[0];
  const currentSession =
    currentEvent?.sessions.find((s) => s.id === activeSessionId) ||
    currentEvent?.sessions[0];

  const dayGroups = useMemo(() => {
    if (!currentEvent) return [];
    const map = new Map<string, MealSession[]>();
    for (const sess of currentEvent.sessions) {
      const list = map.get(sess.date) ?? [];
      list.push(sess);
      map.set(sess.date, list);
    }
    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, sessions], idx) => ({
        dayNumber: idx + 1,
        date,
        shortDate: formatDayChip(date),
        sessions: [...sessions].sort(
          (a, b) => (MEAL_ORDER[a.sessionType] ?? 9) - (MEAL_ORDER[b.sessionType] ?? 9),
        ),
      }));
  }, [currentEvent]);

  const activeDay =
    dayGroups.find((d) => d.date === currentSession?.date) || dayGroups[0];

  const selectedDishIds = currentSession?.selectedDishIds || [];
  const selectedDishes = MASTER_DISHES.filter((d) => selectedDishIds.includes(d.id));
  const effectiveSessionPax = Math.round(
    (currentSession?.expectedAdults || 0) + (currentSession?.expectedChildren || 0) * 0.5,
  );

  const copySources = useMemo(() => {
    if (!currentEvent || !currentSession) return [];
    return currentEvent.sessions.filter(
      (s) => s.id !== currentSession.id && s.selectedDishIds.length > 0,
    );
  }, [currentEvent, currentSession]);

  const activeMealMeta =
    MEAL_META[currentSession?.sessionType || 'dinner'] ?? MEAL_META.dinner;

  const handleSelectDay = (daySessions: MealSession[]) => {
    soundEngine.playClick();
    if (!daySessions.length) return;
    const sameType = daySessions.find((s) => s.sessionType === currentSession?.sessionType);
    setActiveSessionId((sameType || daySessions[0]).id);
  };

  const handleDishToggle = (dishId: string) => {
    soundEngine.playThud();
    if (currentEvent && currentSession) {
      toggleDishInSession(currentEvent.id, currentSession.id, dishId);
    }
  };

  const handleClearAll = () => {
    soundEngine.playClick();
    if (currentEvent && currentSession) {
      setSessionDishes(currentEvent.id, currentSession.id, []);
    }
  };

  const handleQuickFillPreset = () => {
    soundEngine.playBrassChime();
    if (currentEvent && currentSession) {
      setSessionDishes(
        currentEvent.id,
        currentSession.id,
        [...selectedDishIds, ...activeMealMeta.presetDishes],
      );
    }
  };

  const handleCopyFromSession = (sourceId: string) => {
    if (!sourceId || !currentEvent || !currentSession) return;
    const src = currentEvent.sessions.find((s) => s.id === sourceId);
    if (!src) return;
    soundEngine.playBrassChime();
    setSessionDishes(currentEvent.id, currentSession.id, src.selectedDishIds);
  };

  return (
    <div className="sm:-mx-2 lg:-mx-4 xl:-mx-8">
      {/* Header — Customer Intake typography & Booking selector */}
      <header className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 px-1 pb-4 pt-0 sm:px-0 lg:pb-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1.5">
            <h2 className="m-0 font-display text-[40px] font-bold leading-[1.1] tracking-[-0.03em] text-[var(--text-strong)] sm:text-[48px]">
              Menu &amp; <em className="font-semibold italic text-[var(--signal)]">live KOT</em>
            </h2>
            <ScriptNote className="text-xl leading-none sm:text-[22px]" tilt={-1.5}>
              plan breakfast, lunch &amp; dinner per day
            </ScriptNote>
          </div>
          {currentEvent && (
            <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-base leading-snug text-[var(--text-default)]">
              <span>
                Host: <strong className="text-[var(--text-strong)]">{currentEvent.customer.fullName}</strong>
              </span>
              <span className="inline-flex items-center gap-1.5 text-[var(--text-muted)]">
                <Calendar className="h-4 w-4" aria-hidden />
                {formatRange(currentEvent.startDate, currentEvent.endDate)}
              </span>
              <span className="inline-flex items-center gap-1.5 text-[var(--text-muted)]">
                <Users className="h-4 w-4" aria-hidden />
                <strong className="text-[var(--text-strong)]">{currentEvent.totalGuestCount}</strong> guests
              </span>
            </p>
          )}
        </div>

        <div className="w-full sm:w-auto sm:min-w-[290px]">
          <label htmlFor="planner-event-select" className="sr-only">
            Selected booking
          </label>
          <select
            id="planner-event-select"
            value={currentEvent?.id}
            onChange={(e) => {
              soundEngine.playClick();
              setActiveEventId(e.target.value);
            }}
            className={inputClass}
          >
            {events.map((evt) => (
              <option key={evt.id} value={evt.id}>
                {evt.eventName} ({evt.startDate})
              </option>
            ))}
          </select>
        </div>
      </header>

      {/* Top Navigation Row: Event Days (Left) + Dish/Platter Toggle (Right) */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label="Event days"
          className="scrollbar-none flex max-w-full items-center gap-2.5 overflow-x-auto pb-1 sm:pb-0"
        >
          {dayGroups.map((day) => {
            const isActiveDay = activeDay?.date === day.date;
            const totalDishesOnDay = day.sessions.reduce(
              (sum, s) => sum + s.selectedDishIds.length,
              0,
            );
            return (
              <button
                key={day.date}
                type="button"
                aria-pressed={isActiveDay}
                onClick={() => handleSelectDay(day.sessions)}
                className={`inline-flex min-h-[50px] flex-shrink-0 items-center gap-3 rounded-xl border-2 px-4 text-left transition-[border-color,background-color,box-shadow,transform] select-none active:translate-y-px ${
                  isActiveDay
                    ? 'border-[var(--brand)] bg-[var(--brand-soft)] text-[var(--brand-strong)] shadow-[0_0_0_3px_color-mix(in_srgb,var(--brand)_22%,transparent)]'
                    : 'border-[var(--line-strong)] bg-[var(--bg-raised)] text-[var(--text-strong)] shadow-[var(--shadow-1)] hover:border-[var(--brand-mid)]'
                }`}
              >
                <span className="font-display text-lg font-semibold leading-none">
                  Day {day.dayNumber} · {day.shortDate}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 font-mono text-xs font-bold tabular-nums ${
                    isActiveDay
                      ? 'bg-[var(--brand)] text-white'
                      : 'bg-[var(--bg-sunken)] text-[var(--text-muted)]'
                  }`}
                >
                  {totalDishesOnDay} dishes
                </span>
              </button>
            );
          })}
        </div>

        {/* Toggle between Dish Menu & Platter Preview */}
        <div
          role="group"
          aria-label="Workspace view"
          className="inline-flex items-center gap-0.5 rounded-xl bg-[var(--bg-sunken)] p-1 shadow-[inset_0_1px_2px_rgb(60_40_10/0.1)]"
        >
          <button
            type="button"
            aria-pressed={view === 'catalog'}
            onClick={() => {
              soundEngine.playClick();
              setView('catalog');
            }}
            className={`relative inline-flex min-h-[44px] items-center gap-2 rounded-lg px-3.5 text-sm font-semibold transition-colors ${
              view === 'catalog'
                ? 'text-[var(--text-strong)]'
                : 'text-[var(--text-muted)] hover:text-[var(--text-strong)]'
            }`}
          >
            {view === 'catalog' && (
              <motion.span
                layoutId={reduce ? undefined : 'planner-view-pill'}
                aria-hidden
                transition={{ type: 'spring', visualDuration: 0.28, bounce: 0.12 }}
                className="absolute inset-0 rounded-lg bg-[var(--bg-raised)] shadow-[var(--shadow-1)]"
              />
            )}
            <span className="relative inline-flex items-center gap-2">
              <LayoutGrid className="h-4 w-4" aria-hidden />
              <span>Dish menu</span>
            </span>
          </button>

          <button
            type="button"
            aria-pressed={view === 'platter'}
            onClick={() => {
              soundEngine.playClick();
              setView('platter');
            }}
            className={`relative inline-flex min-h-[44px] items-center gap-2 rounded-lg px-3.5 text-sm font-semibold transition-colors ${
              view === 'platter'
                ? 'text-[var(--text-strong)]'
                : 'text-[var(--text-muted)] hover:text-[var(--text-strong)]'
            }`}
          >
            {view === 'platter' && (
              <motion.span
                layoutId={reduce ? undefined : 'planner-view-pill'}
                aria-hidden
                transition={{ type: 'spring', visualDuration: 0.28, bounce: 0.12 }}
                className="absolute inset-0 rounded-lg bg-[var(--bg-raised)] shadow-[var(--shadow-1)]"
              />
            )}
            <span className="relative inline-flex items-center gap-2">
              <Leaf className="h-4 w-4" aria-hidden />
              <span>Platter preview</span>
            </span>
          </button>
        </div>
      </div>

      {/* Balanced 2-Column Layout preserving original element positions */}
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,1fr)_clamp(360px,29vw,460px)] lg:pt-8">
        {/* LEFT COLUMN: Breakfast/Lunch/Dinner + Active Meal Tools + Dish Picker */}
        <section
          aria-label={currentSession?.label || 'Meal menu'}
          className="rounded-2xl border-2 border-[var(--line-default)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-2)] sm:p-7"
        >
          {/* Breakfast, Lunch & Dinner Cards */}
          {activeDay && (
            <div className="mb-6">
              <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-display text-[24px] font-semibold leading-tight tracking-tight text-[var(--text-strong)]">
                  Day {activeDay.dayNumber} meals ({activeDay.shortDate})
                </h3>
                <span className="text-sm text-[var(--text-muted)]">
                  Select a meal to choose its food items
                </span>
              </div>

              <div
                role="group"
                aria-label="Meals for selected day"
                className="grid grid-cols-1 gap-3 sm:grid-cols-3"
              >
                {activeDay.sessions.map((sess) => {
                  const isActiveMeal = sess.id === currentSession?.id;
                  const meta = MEAL_META[sess.sessionType] ?? MEAL_META.dinner;
                  const count = sess.selectedDishIds.length;
                  const mealPax = Math.round(sess.expectedAdults + sess.expectedChildren * 0.5);

                  return (
                    <button
                      key={sess.id}
                      type="button"
                      aria-pressed={isActiveMeal}
                      onClick={() => {
                        soundEngine.playClick();
                        setActiveSessionId(sess.id);
                      }}
                      className={`relative flex min-h-[98px] flex-col items-start justify-between rounded-xl border-2 px-4 py-3 text-left transition-[border-color,background-color,box-shadow,transform] select-none active:translate-y-px ${
                        isActiveMeal
                          ? 'border-[var(--brand)] bg-[var(--brand-soft)] text-[var(--brand-strong)] shadow-[0_0_0_3px_color-mix(in_srgb,var(--brand)_22%,transparent)]'
                          : 'border-[var(--line-strong)] bg-[var(--bg-raised)] text-[var(--text-strong)] hover:border-[var(--brand-mid)]'
                      }`}
                    >
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-2 py-0.5 text-xs font-semibold ${meta.badgeTone}`}
                      >
                        {meta.icon}
                        <span>{meta.title}</span>
                      </span>

                      <span className="mt-1.5 font-display text-[20px] font-semibold leading-tight text-[var(--text-strong)]">
                        {sess.label.replace(/^Day \d+:\s*/, '')}
                      </span>

                      <span className="mt-0.5 text-sm font-medium opacity-80">
                        ~{mealPax} pax · {count > 0 ? `${count} plated` : 'empty'}
                      </span>

                      {isActiveMeal && (
                        <span className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full bg-[var(--brand)] text-white">
                          <Check aria-hidden className="h-4 w-4" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Active Meal Header, Quick Presets, Copy-From & Selected Chips */}
          <div className="mb-6 border-y-2 border-dashed border-[var(--line-default)] py-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-[26px] font-semibold leading-tight tracking-tight text-[var(--text-strong)]">
                  {currentSession?.label}
                </h3>
                <p className="mt-0.5 text-base text-[var(--text-muted)]">
                  {currentSession?.expectedAdults || 0} adults + {currentSession?.expectedChildren || 0} children (~{effectiveSessionPax} effective pax)
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleQuickFillPreset}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border-2 border-[var(--accent)] bg-[var(--accent-soft)] px-4 text-sm font-semibold text-[var(--accent-ink)] shadow-[var(--shadow-1)] transition-[filter,transform] hover:brightness-95 active:translate-y-px"
                >
                  <Sparkles className="h-4 w-4" aria-hidden />
                  <span>{activeMealMeta.presetLabel}</span>
                </button>

                {copySources.length > 0 && (
                  <div className="relative inline-flex items-center">
                    <Copy className="pointer-events-none absolute left-3.5 h-4 w-4 text-[var(--text-muted)]" aria-hidden />
                    <select
                      aria-label="Copy dishes from another meal"
                      value=""
                      onChange={(e) => handleCopyFromSession(e.target.value)}
                      className="min-h-[44px] cursor-pointer rounded-xl border-2 border-[var(--line-strong)] bg-[var(--bg-raised)] pl-9 pr-4 text-sm font-semibold text-[var(--text-strong)] shadow-[var(--shadow-1)] outline-none hover:border-[var(--brand-mid)] focus:border-[var(--brand)]"
                    >
                      <option value="" disabled>
                        Copy from meal…
                      </option>
                      {copySources.map((src) => (
                        <option key={src.id} value={src.id}>
                          {src.label} ({src.selectedDishIds.length})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {selectedDishes.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClearAll}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border-2 border-[var(--signal)]/40 bg-[var(--signal-soft)] px-3.5 text-sm font-semibold text-[var(--signal-ink)] transition-colors hover:border-[var(--signal)] active:translate-y-px"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden />
                    <span>Clear ({selectedDishes.length})</span>
                  </button>
                )}
              </div>
            </div>

            {selectedDishes.length > 0 ? (
              <div className="mt-3.5 flex flex-wrap gap-2">
                {selectedDishes.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => handleDishToggle(d.id)}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border-2 border-[var(--brand-mid)] bg-[var(--brand-soft)] px-3 text-sm font-semibold text-[var(--brand-strong)] transition-colors hover:border-[var(--brand)] active:translate-y-px"
                  >
                    <span>{d.name}</span>
                    <X className="h-3.5 w-3.5" aria-hidden />
                  </button>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-sm italic text-[var(--text-muted)]">
                No dishes plated for this meal yet — tap dishes below or click <strong>{activeMealMeta.presetLabel}</strong>.
              </p>
            )}
          </div>

          {view === 'catalog' ? (
            <DishConveyor
              selectedDishIds={selectedDishIds}
              onToggleDish={handleDishToggle}
            />
          ) : (
            <BananaLeafPlatter
              selectedDishIds={selectedDishIds}
              onToggleDish={handleDishToggle}
              onClearAll={handleClearAll}
              sessionName={currentSession?.label}
              expectedGuests={effectiveSessionPax}
            />
          )}
        </section>

        {/* RIGHT COLUMN: Sticky Live Kitchen Order Ticket */}
        {currentEvent && <LiveKot event={currentEvent} />}
      </div>
    </div>
  );
}
