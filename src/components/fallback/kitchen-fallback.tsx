'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Calendar,
  Home,
  Phone,
  RefreshCw,
  WifiOff,
} from 'lucide-react';
import { Button3D } from '@/components/ui/button-3d';
import { Toran } from '@/components/booking/toran';
import { ScriptNote } from '@/components/calendar/calendar-visuals';
import { CHEF } from '@/lib/site-config';
import { soundEngine } from '@/lib/sound';

const KitchenStorm3D = dynamic(
  () => import('./kitchen-storm-3d').then((m) => m.KitchenStorm3D),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[260px] w-full items-center justify-center sm:h-[320px] md:h-[345px]">
        <div className="h-20 w-20 animate-pulse rounded-full border-2 border-dashed border-[var(--line-strong)] bg-[var(--bg-surface)]" />
      </div>
    ),
  },
);

export type FallbackMode = 'offline' | 'not_found';

interface KitchenFallbackProps {
  mode: FallbackMode;
  onRetry?: () => Promise<boolean> | void;
  onContinueCached?: () => void;
}

/**
 * Award-caliber 3D PBR Scribble-Storm 404 & Offline Kitchen Fallback.
 * Combines real Three.js studio lighting, hammered brass & glazed ceramic PBR materials,
 * and swirling culinary recipe ribbons with CHEF-OS's signature Shamiana, Toran, and KOT note theme.
 */
export function KitchenFallback({ mode, onRetry, onContinueCached }: KitchenFallbackProps) {
  const isOffline = mode === 'offline';
  const reduce = useReducedMotion() ?? false;
  const [checking, setChecking] = useState(false);
  const [retryFeedback, setRetryFeedback] = useState<string | null>(null);
  const [clocheOpen, setClocheOpen] = useState(false);

  const handleRetry = async () => {
    soundEngine.playClick();
    setChecking(true);
    setRetryFeedback(null);
    try {
      if (onRetry) {
        const ok = await onRetry();
        if (!ok) {
          soundEngine.playThud();
          setRetryFeedback('Still no network signal. Check Wi-Fi or mobile data and try again.');
        } else {
          soundEngine.playBrassChime();
        }
      } else {
        const res = await fetch('/api/places?q=check', { method: 'HEAD', cache: 'no-store' }).catch(() => null);
        if (res || (typeof navigator !== 'undefined' && navigator.onLine)) {
          soundEngine.playBrassChime();
          window.location.href = '/';
          return;
        }
        soundEngine.playThud();
        setRetryFeedback('Still offline — we will reopen automatically once connection returns.');
      }
    } finally {
      setChecking(false);
    }
  };

  return (
    <div
      className="relative flex min-h-[100dvh] flex-col overflow-x-hidden text-[var(--text-default)]"
      style={{
        background:
          'repeating-linear-gradient(90deg, var(--bg-canvas) 0 4.2rem, color-mix(in srgb, var(--accent-soft) 50%, var(--bg-canvas)) 4.2rem 8.4rem)',
      }}
    >
      {/* Warm Radial Studio Spotlight Vignette */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(85% 65% at 50% 42%, color-mix(in srgb, var(--bg-surface) 92%, transparent) 0%, color-mix(in srgb, var(--bg-canvas) 30%, transparent) 68%, transparent 100%)',
        }}
      />

      {/* Warm Ivory Parchment Header matching AwningHeader brand crest (without dark green slab) */}
      <header className="relative z-20 border-b border-[var(--line-default)] bg-[var(--bg-surface)]/95 shadow-[var(--shadow-1)] backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-8 xl:px-12">
          <Link
            href="/"
            onClick={() => soundEngine.playClick()}
            className="group flex items-center gap-3"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[var(--accent)] font-display text-xl font-semibold italic text-[var(--text-strong)] shadow-[inset_0_1px_0_rgb(255_255_255/0.45)] transition-transform group-hover:-rotate-3">
              C
            </span>
            <span className="flex flex-col">
              <span className="flex items-center gap-2 font-display text-lg font-bold leading-none tracking-tight text-[var(--text-strong)] sm:text-xl">
                CHEF-OS
              </span>
              <span className="mt-0.5 hidden text-[11px] font-medium text-[var(--text-muted)] sm:block">
                Royal Wedding Catering &amp; Kitchen Logistics
              </span>
            </span>
          </Link>

          <div
            className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 font-mono text-[11px] font-bold uppercase tracking-wider shadow-sm ${
              isOffline
                ? 'border-[var(--accent-strong)]/60 bg-[var(--accent-soft)] text-[var(--accent-ink)]'
                : 'border-[var(--signal)]/50 bg-[var(--signal-soft)] text-[var(--signal-ink)]'
            }`}
            role="status"
            aria-live="polite"
          >
            <span
              className={`h-2 w-2 rounded-full animate-pulse ${
                isOffline ? 'bg-[var(--accent-strong)]' : 'bg-[var(--signal)]'
              }`}
              aria-hidden
            />
            {isOffline ? 'NO NETWORK · OFFLINE KITCHEN' : '404 · OFF THE MENU'}
          </div>
        </div>
      </header>

      {/* Marigold & Mango-Leaf Toran hanging cleanly below the ivory header */}
      <div className="relative z-10 w-full overflow-hidden">
        <Toran className="!h-[38px] w-full" />
      </div>

      {/* Single-Frame Studio Stage — balanced evenly across viewport height */}
      <main className="relative z-10 mx-auto flex w-full max-w-[1160px] flex-1 flex-col items-center justify-evenly gap-2 px-4 pb-6 pt-1 sm:px-8">
        {/* Dominant 3D PBR Centerpiece + Unobstructed Side-by-Side "4 [3D Cloche] 4" */}
        <section
          aria-label="Interactive 3D Culinary 404 Scene"
          className="relative flex w-full flex-col items-center"
        >
          <div className="flex w-full items-center justify-center">
            <span
              aria-hidden
              className="relative z-20 -mr-4 -mt-5 select-none font-display text-[104px] font-bold leading-none tracking-tight text-[var(--text-strong)] sm:-mr-6 sm:text-[156px] md:text-[184px]"
              style={{ textShadow: '0 5px 0 var(--line-default), 0 16px 28px rgb(23 41 31 / 0.18)' }}
            >
              4
            </span>

            {/* Real WebGL Three.js 3D Scene */}
            <div className="relative z-10 w-[260px] flex-shrink-0 sm:w-[390px] md:w-[440px]">
              <KitchenStorm3D
                mode={mode}
                reducedMotion={reduce}
                onClocheChange={(opened) => setClocheOpen(opened)}
              />
            </div>

            <span
              aria-hidden
              className="relative z-20 -ml-4 -mt-5 select-none font-display text-[104px] font-bold leading-none tracking-tight text-[var(--text-strong)] sm:-ml-6 sm:text-[156px] md:text-[184px]"
              style={{ textShadow: '0 5px 0 var(--line-default), 0 16px 28px rgb(23 41 31 / 0.18)' }}
            >
              4
            </span>
          </div>

          {/* Dynamic Chef Whisper when Cloche is Lifted */}
          {clocheOpen && (
            <motion.p
              initial={reduce ? false : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-1.5 rounded-full border border-[var(--accent-strong)]/40 bg-[var(--accent-soft)] px-3.5 py-0.5 font-mono text-[11px] font-bold text-[var(--accent-ink)] shadow-sm"
            >
              {isOffline
                ? 'Saffron embers glowing at 240°C — ready the moment signal returns.'
                : 'Handi lifted: only saffron sparkles inside. The page you wanted isn’t here!'}
            </motion.p>
          )}
        </section>

        {/* Dropped "Way Home" Parchment KOT Note (matching scribble-storm-404 reveal) */}
        <motion.section
          aria-labelledby="fallback-heading"
          initial={reduce ? false : { opacity: 0, y: 18, rotate: -1 }}
          animate={{ opacity: 1, y: 0, rotate: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="paper-ticket relative w-full max-w-[740px] rounded-[24px] border-2 border-[var(--line-default)] px-6 pb-5 pt-6 text-center sm:px-10"
        >
          {/* Translucent Marigold Masking Tape */}
          <span
            aria-hidden
            className="absolute -top-3 left-1/2 h-6 w-24 -translate-x-1/2 -rotate-2 bg-[color-mix(in_srgb,var(--accent)_58%,transparent)] shadow-[var(--shadow-1)]"
          />

          <div className="flex flex-col items-center gap-1.5">
            <ScriptNote className="text-base sm:text-lg" tilt={-1.5}>
              {isOffline ? 'a quick note from the kitchen van' : 'a note fell out of the recipe storm'}
            </ScriptNote>

            <h1
              id="fallback-heading"
              className="font-display text-[28px] font-bold leading-[1.06] tracking-tight text-[var(--text-strong)] sm:text-[38px]"
            >
              {isOffline ? (
                <>
                  No network signal — the stove is <em className="italic text-[var(--signal)]">still warm</em>.
                </>
              ) : (
                <>
                  Lost in the <em className="italic text-[var(--signal)]">spice storm</em>.
                </>
              )}
            </h1>

            <p className="mx-auto mt-0.5 max-w-xl text-sm leading-relaxed text-[var(--text-muted)] sm:text-[15px]">
              {isOffline ? (
                <>
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--text-strong)]">
                    <WifiOff className="h-4 w-4 text-[var(--signal)]" aria-hidden /> Offline right now.
                  </span>{' '}
                  Reconnect your Wi-Fi or mobile data and we will sync back to your live kitchen pass automatically.
                </>
              ) : (
                'We rummaged through every copper handi and recipe scroll, but the requested page does not exist or has moved off today’s menu.'
              )}
            </p>
          </div>

          {retryFeedback && (
            <p
              role="alert"
              className="mx-auto mt-3 max-w-md rounded-xl border border-[var(--signal)] bg-[var(--signal-soft)] px-4 py-1.5 text-xs font-semibold text-[var(--signal-ink)]"
            >
              {retryFeedback}
            </p>
          )}

          {/* Primary & Secondary Actions */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            {isOffline ? (
              <>
                <Button3D
                  variant="vacant"
                  onClick={handleRetry}
                  disabled={checking}
                  className="!min-h-[46px] px-6 text-sm sm:text-base"
                >
                  <RefreshCw className={`h-4 w-4 ${checking ? 'animate-spin' : ''}`} aria-hidden />
                  <span>{checking ? 'Checking signal…' : 'Retry Connection'}</span>
                </Button3D>

                {onContinueCached ? (
                  <Button3D
                    variant="cream"
                    onClick={() => {
                      soundEngine.playClick();
                      onContinueCached();
                    }}
                    className="!min-h-[46px] px-5 text-sm sm:text-base"
                  >
                    <span>View Cached Page</span>
                  </Button3D>
                ) : (
                  <Link
                    href="/"
                    onClick={() => soundEngine.playClick()}
                    className="kbtn kbtn-cream !min-h-[46px] px-5 text-sm sm:text-base"
                  >
                    <Home className="h-4 w-4" aria-hidden />
                    <span>Go Back Home</span>
                  </Link>
                )}
              </>
            ) : (
              <>
                <Link
                  href="/"
                  onClick={() => soundEngine.playBrassChime()}
                  className="kbtn kbtn-vacant !min-h-[46px] px-6 text-sm sm:text-base"
                >
                  <Home className="h-4 w-4" aria-hidden />
                  <span>Go Back Home</span>
                </Link>
                <Link
                  href="/book"
                  onClick={() => soundEngine.playClick()}
                  className="kbtn kbtn-cream !min-h-[46px] px-5 text-sm sm:text-base"
                >
                  <Calendar className="h-4 w-4" aria-hidden />
                  <span>Direct Booking Desk</span>
                </Link>
              </>
            )}
          </div>

          {/* Quiet Editorial Wayfinding Footer */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 border-t border-dashed border-[var(--line-default)] pt-3.5 text-xs font-semibold text-[var(--text-muted)]">
            <Link
              href="/"
              onClick={() => soundEngine.playClick()}
              className="inline-flex items-center gap-1.5 hover:text-[var(--brand)]"
            >
              <span>Wedding Feast Belt</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
            <Link
              href="/book"
              onClick={() => soundEngine.playClick()}
              className="inline-flex items-center gap-1.5 hover:text-[var(--brand)]"
            >
              <span>Book Catering Dates</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
            <a
              href={`tel:+${CHEF.whatsapp}`}
              onClick={() => soundEngine.playClick()}
              className="inline-flex items-center gap-1.5 hover:text-[var(--brand)]"
            >
              <Phone className="h-3.5 w-3.5 text-[var(--color-copper)]" aria-hidden />
              <span>
                {CHEF.title} (+{CHEF.whatsapp})
              </span>
            </a>
          </div>
        </motion.section>
      </main>
    </div>
  );
}
