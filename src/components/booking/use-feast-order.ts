'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useChefStore } from '@/stores/chef-store';
import { localToday } from '@/components/calendar/calendar-dates';
import type { BookingPhase } from '@/types/catering';
import { soundEngine } from '@/lib/sound';
import { HOME_DISHES } from './food-photos';
import { OCCASIONS, SERVICES, type Diet, type OccasionId, type ServiceId } from './booking-data';

export type DateStatus = 'vacant' | 'in_talks' | 'finalized';

/**
 * Everything a family chooses on the home page, and what it adds up to.
 * One price model: the dishes picked set the rate per guest (minimum Rs 350),
 * the serving style scales it, the guest count multiplies it.
 */
export function useFeastOrder() {
  const events = useChefStore((s) => s.events);

  const [dishIds, setDishIds] = useState<string[]>([]);
  const [headcount, setHeadcount] = useState(500);
  const [date, setDate] = useState('2026-12-18');
  const [occasion, setOccasion] = useState<OccasionId>('wedding');
  const [service, setService] = useState<ServiceId>('buffet');
  const [diet, setDiet] = useState<Diet>('pure_veg');
  const [today, setToday] = useState<string | null>(null);

  // "Today" is only known in the browser, so it is read after mount (keeps the first render identical on the server)
  useEffect(() => setToday(localToday()), []);

  const toggleDish = useCallback((id: string) => {
    setDishIds((prev) => {
      if (prev.includes(id)) { soundEngine.playClick(); return prev.filter((d) => d !== id); }
      soundEngine.playThud();
      return [...prev, id];
    });
  }, []);

  const dishes = useMemo(() => HOME_DISHES.filter((d) => dishIds.includes(d.id)), [dishIds]);
  const mult = SERVICES.find((s) => s.id === service)?.mult ?? 1;
  const baseRate = dishes.reduce((sum, d) => sum + (d.rate ?? 0), 0);
  const plateRate = Math.round(Math.max(350, baseRate) * mult);
  const total = plateRate * headcount;

  /** What the chef's diary says about a day. A finalized booking outranks one still in talks. */
  const phaseOf = useCallback(
    (ds: string): BookingPhase | null => {
      const hit = events.filter((e) => ds >= e.startDate && ds <= e.endDate && (e.bookingPhase === 'finalized' || e.bookingPhase === 'in_talks'));
      return hit.some((e) => e.bookingPhase === 'finalized') ? 'finalized' : hit.length ? 'in_talks' : null;
    },
    [events],
  );
  const dateStatus: DateStatus = phaseOf(date) === 'finalized' ? 'finalized' : phaseOf(date) === 'in_talks' ? 'in_talks' : 'vacant';

  const occasionInfo = OCCASIONS.find((o) => o.id === occasion)!;
  const serviceInfo = SERVICES.find((s) => s.id === service)!;
  const enquiryNo = String(events.length + 1).padStart(3, '0');

  return {
    dishIds, dishes, toggleDish,
    headcount, setHeadcount, date, setDate, occasion, setOccasion, occasionInfo,
    service, setService, serviceInfo, diet, setDiet,
    plateRate, total, phaseOf, dateStatus, today, enquiryNo,
  };
}

export type FeastOrder = ReturnType<typeof useFeastOrder>;
