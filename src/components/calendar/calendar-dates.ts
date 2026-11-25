// Date helpers for the calendar. Dates are YYYY-MM-DD strings; UTC maths avoids timezone drift.

export const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
export const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const iso = (ms: number) => new Date(ms).toISOString().slice(0, 10);

export function localToday(): string {
  const t = new Date();
  return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
}

export function parts(ds: string) {
  const [y, m, d] = ds.split('-').map(Number);
  return { y, m: m - 1, d };
}

export function addDays(ds: string, n: number): string {
  return iso(Date.parse(ds) + n * 86_400_000);
}

export function weekdayOf(ds: string): string {
  const { y, m, d } = parts(ds);
  return WEEKDAYS[new Date(Date.UTC(y, m, d)).getUTCDay()];
}

export function shortDate(ds: string) {
  const { m, d } = parts(ds);
  return `${d} ${MONTH_NAMES[m].slice(0, 3)}`;
}

/** "14–16 Dec 2026", "30 Dec – 2 Jan 2027" or "14 Dec 2026" */
export function formatRange(start: string, end: string) {
  const a = parts(start);
  const b = parts(end);
  if (start === end) return `${a.d} ${MONTH_NAMES[a.m].slice(0, 3)} ${a.y}`;
  if (a.y === b.y && a.m === b.m) return `${a.d}–${b.d} ${MONTH_NAMES[a.m].slice(0, 3)} ${a.y}`;
  if (a.y === b.y) return `${shortDate(start)} – ${shortDate(end)} ${a.y}`;
  return `${shortDate(start)} ${a.y} – ${shortDate(end)} ${b.y}`;
}

export function dayCount(start: string, end: string) {
  return Math.round((Date.parse(end) - Date.parse(start)) / 86_400_000) + 1;
}

export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

export function longDate(ds: string) {
  const { y, m, d } = parts(ds);
  return `${d} ${MONTH_NAMES[m]} ${y}`;
}

/** For a booking: "In 19 days", "Happening now", "Finished". */
export function relativeTiming(start: string, end: string, today: string | null): string {
  if (!today) return '';
  if (today > end) return 'Finished';
  if (today >= start) return 'Happening now';
  const n = Math.round((Date.parse(start) - Date.parse(today)) / 86_400_000);
  return n === 1 ? 'Tomorrow' : `In ${n} days`;
}

/** For a single day: "Today", "Tomorrow", "In 5 days", "Past". */
export function dayRelative(ds: string, today: string | null): string {
  if (!today) return '';
  if (ds === today) return 'Today';
  if (ds < today) return 'Past';
  const n = Math.round((Date.parse(ds) - Date.parse(today)) / 86_400_000);
  return n === 1 ? 'Tomorrow' : `In ${n} days`;
}

export interface Cell { ds: string; day: number; inMonth: boolean }

/** Weeks of the month grid, Sunday first, padded with days from the neighbouring months. */
export function buildWeeks(year: number, month: number): Cell[][] {
  const first = Date.UTC(year, month, 1);
  const offset = new Date(first).getUTCDay();
  const total = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const weekCount = Math.ceil((offset + total) / 7);
  return Array.from({ length: weekCount }, (_, w) =>
    Array.from({ length: 7 }, (_, i) => {
      const ms = Date.UTC(year, month, 1 - offset + w * 7 + i);
      const dt = new Date(ms);
      return { ds: iso(ms), day: dt.getUTCDate(), inMonth: dt.getUTCMonth() === month };
    }),
  );
}
