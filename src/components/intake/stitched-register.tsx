'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';

/**
 * The register page. The whole page scrolls normally, with no extra scrollbar here: the dotted
 * stitching on the cloth binding is the place marker. The thread turns marigold down to where you
 * are reading and a bead sits on the line you are looking at. Click or drag the thread to jump.
 */
export function StitchedRegister({ children }: { children: React.ReactNode }) {
  const card = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [p, setP] = useState(0);

  const update = useCallback(() => {
    const el = card.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    // How far the middle of the screen is through the register
    setP(Math.min(1, Math.max(0, (window.innerHeight / 2 - r.top) / r.height)));
  }, []);

  useEffect(() => {
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    const ro = new ResizeObserver(update);
    if (card.current) ro.observe(card.current);
    return () => { window.removeEventListener('scroll', update); window.removeEventListener('resize', update); ro.disconnect(); };
  }, [update]);

  const jump = (clientY: number) => {
    const t = track.current;
    const el = card.current;
    if (!t || !el) return;
    const tr = t.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (clientY - tr.top) / tr.height));
    const cardTop = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: cardTop + ratio * el.offsetHeight - window.innerHeight / 2 });
  };

  return (
    <div
      ref={card}
      className="relative rounded-[28px] bg-[var(--bg-raised)] shadow-[var(--shadow-3)] outline outline-1 outline-[color-mix(in_srgb,var(--frame)_28%,transparent)]"
    >
      {/* Cloth binding */}
      <span aria-hidden className="absolute inset-y-0 left-0 w-7 rounded-l-[28px] bg-[var(--frame)] sm:w-9" />

      {/* The stitched thread */}
      <div
        ref={track}
        aria-hidden
        className="absolute inset-y-5 left-0 z-10 w-7 cursor-pointer touch-none select-none sm:w-9"
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); jump(e.clientY); }}
        onPointerMove={(e) => { if (e.buttons === 1) jump(e.clientY); }}
      >
        <span
          className="absolute inset-y-0 left-1/2 w-[3px] -translate-x-1/2"
          style={{ backgroundImage: 'repeating-linear-gradient(180deg, rgb(255 255 255 / 0.5) 0 10px, transparent 10px 20px)' }}
        />
        <span
          className="absolute left-1/2 top-0 w-[3px] -translate-x-1/2"
          style={{ height: `${p * 100}%`, backgroundImage: 'repeating-linear-gradient(180deg, var(--accent) 0 10px, transparent 10px 20px)' }}
        />
        <span
          className="absolute left-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-[var(--bg-raised)] bg-[var(--accent)] shadow-[0_1px_4px_rgb(0_0_0/0.4)]"
          style={{ top: `${p * 100}%` }}
        />
      </div>

      <div className="py-3 pl-12 pr-5 sm:pl-16 sm:pr-9 xl:pr-10">{children}</div>
    </div>
  );
}
