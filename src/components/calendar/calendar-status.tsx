import React from 'react';
import { Check, Hourglass, Lock, XCircle } from 'lucide-react';
import type { BookingPhase } from '@/types/catering';

export const PHASE_LABEL: Record<BookingPhase, string> = {
  vacant: 'Vacant',
  in_talks: 'In talks',
  finalized: 'Finalized',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

/** Status is always colour AND shape, so it reads without colour vision: jade circle, turmeric diamond, beetroot seal. */
export function StatusMark({ phase, className = '' }: { phase: BookingPhase; className?: string }) {
  const base = `inline-block flex-shrink-0 w-2.5 h-2.5 ${className}`;
  switch (phase) {
    case 'vacant':
      return <span aria-hidden className={`${base} rounded-full bg-[var(--status-vacant)]`} />;
    case 'in_talks':
      return <span aria-hidden className={`${base} rotate-45 rounded-[2px] bg-[var(--status-talks)]`} />;
    case 'finalized':
      return <span aria-hidden className={`${base} rounded-full bg-[var(--status-booked)] ring-2 ring-[color-mix(in_srgb,var(--status-booked)_30%,transparent)]`} />;
    default:
      return <span aria-hidden className={`${base} rounded-[3px] bg-[var(--status-done)]`} />;
  }
}

export function PhaseIcon({ phase, className = 'w-3.5 h-3.5' }: { phase: BookingPhase; className?: string }) {
  const cls = `${className} flex-shrink-0`;
  if (phase === 'finalized') return <Lock aria-hidden className={cls} />;
  if (phase === 'in_talks') return <Hourglass aria-hidden className={cls} />;
  if (phase === 'completed') return <Check aria-hidden className={cls} />;
  return <XCircle aria-hidden className={cls} />;
}

/** Soft pill: tinted fill, ink text, status mark. Used for labels in lists and popovers. */
export function statusPillClass(phase: BookingPhase): string {
  switch (phase) {
    case 'finalized':
      return 'bg-[var(--status-booked-soft)] text-[var(--status-booked-ink)]';
    case 'in_talks':
      return 'bg-[var(--status-talks-soft)] text-[var(--status-talks-ink)]';
    default:
      return 'bg-[var(--status-done-soft)] text-[var(--text-muted)]';
  }
}

/**
 * Schedule rows: each status has its own stripe, border and tile so the list can be scanned by status alone.
 *  finalized: solid kumkum stripe, solid tinted border
 *  in talks : hatched marigold stripe, dashed border (tentative)
 *  done     : thin grey stripe, quiet border
 */
export function scheduleRowClass(phase: BookingPhase): string {
  switch (phase) {
    case 'finalized':
      return 'border-[color-mix(in_srgb,var(--status-booked)_40%,var(--line-default))] bg-[color-mix(in_srgb,var(--status-booked-soft)_38%,var(--bg-raised))]';
    case 'in_talks':
      return 'border-dashed border-[var(--status-talks)] bg-[color-mix(in_srgb,var(--status-talks-soft)_55%,var(--bg-raised))]';
    default:
      return 'border-[var(--line-default)] bg-[var(--bg-surface)] opacity-80';
  }
}

export function scheduleStripeStyle(phase: BookingPhase): React.CSSProperties {
  if (phase === 'finalized') return { background: 'var(--status-booked)' };
  if (phase === 'in_talks') {
    return { background: 'repeating-linear-gradient(135deg, var(--status-talks) 0 6px, var(--status-talks-soft) 6px 12px)' };
  }
  return { background: 'var(--status-done)', opacity: 0.6 };
}

export function dateTileClass(phase: BookingPhase): string {
  switch (phase) {
    case 'finalized':
      return 'bg-[var(--status-booked)] text-white';
    case 'in_talks':
      return 'bg-[var(--status-talks-soft)] text-[var(--status-talks-ink)] ring-1 ring-inset ring-[var(--status-talks)]';
    default:
      return 'bg-[var(--status-done-soft)] text-[var(--text-muted)]';
  }
}
