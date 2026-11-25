'use client';

import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { BookingPhase } from '@/types/catering';
import { PHASE_LABEL } from './calendar-status';

/**
 * The booking book's physical details, taken from the Roll Call benchmark:
 * handwritten notes, pen marks, rubber stamps and tape.
 */

/** A hand-drawn pen circle that draws itself around a date. Place inside a `relative` element. */
export function PenCircle({ className = '' }: { className?: string }) {
  const reduce = useReducedMotion();
  return (
    <svg aria-hidden viewBox="0 0 54 46" fill="none" className={`pointer-events-none absolute ${className}`}>
      <motion.path
        d="M9 24 C 6 10, 24 3, 38 6 C 51 9, 53 28, 40 36 C 28 43, 8 40, 6 27 C 5 19, 13 13, 21 12"
        stroke="var(--brand)"
        strokeWidth="2.6"
        strokeLinecap="round"
        initial={reduce ? false : { pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
      />
    </svg>
  );
}

/** A handwritten margin note in kumkum ink. */
export function ScriptNote({ children, className = '', tilt = -3 }: { children: React.ReactNode; className?: string; tilt?: number }) {
  return (
    <span aria-hidden className={`inline-block font-display text-[15px] italic text-[var(--signal)] ${className}`} style={{ transform: `rotate(${tilt}deg)` }}>
      {children}
    </span>
  );
}

/** A rubber status stamp: solid double ring for finalized, dashed for tentative. */
export function Stamp({ phase, className = '' }: { phase: BookingPhase; className?: string }) {
  const color = phase === 'finalized' ? 'var(--signal)' : phase === 'in_talks' ? 'var(--accent-ink)' : 'var(--status-done)';
  return (
    <span
      className={`inline-block -rotate-6 rounded-md border-[3px] px-2.5 py-0.5 font-display text-sm font-bold uppercase leading-tight tracking-wide ${className}`}
      style={{ color, borderColor: color, borderStyle: phase === 'in_talks' ? 'dashed' : 'double', opacity: 0.92 }}
    >
      {PHASE_LABEL[phase]}
    </span>
  );
}

/** Torn tape ends: a zigzag on the end(s) where the booking really starts or finishes. */
export function tapeClip(startsHere: boolean, endsHere: boolean): string | undefined {
  if (!startsHere && !endsHere) return undefined;
  const right = endsHere
    ? ['100% 0', 'calc(100% - 4px) 25%', '100% 50%', 'calc(100% - 4px) 75%', '100% 100%']
    : ['100% 0', '100% 100%'];
  const left = startsHere
    ? ['0 100%', '4px 75%', '0 50%', '4px 25%', '0 0']
    : ['0 100%', '0 0'];
  return `polygon(${[...right, ...left].join(', ')})`;
}

/** Fine diagonal weave that makes the tape read as printed paper tape. */
export const TAPE_WEAVE_FINAL =
  'repeating-linear-gradient(135deg, rgb(255 255 255 / 0.14) 0 5px, transparent 5px 10px)';
export const TAPE_WEAVE_TALKS =
  'repeating-linear-gradient(135deg, rgb(201 138 6 / 0.14) 0 5px, transparent 5px 10px)';

/** Wraps the part of `text` that matches `query` in a highlighter mark. */
export function Mark({ text, query }: { text: string; query: string }) {
  const q = query.trim();
  if (!q) return <>{text}</>;
  const i = text.toLowerCase().indexOf(q.toLowerCase());
  if (i === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <mark className="rounded-[3px] bg-[var(--accent)]/0 bg-[color-mix(in_srgb,var(--accent)_55%,transparent)] px-0.5 text-inherit">{text.slice(i, i + q.length)}</mark>
      {text.slice(i + q.length)}
    </>
  );
}
