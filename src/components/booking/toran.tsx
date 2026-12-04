import React, { useId } from 'react';

/**
 * A toran: the marigold and mango-leaf garland hung over a wedding doorway.
 * It is the one decoration of the booking stage and frames the plate like a doorway frames a feast.
 * Drawn as one repeating swag, so it fits any width.
 */
const W = 132;
const P0 = { x: 0, y: 4 };
const P1 = { x: W / 2, y: 40 };
const P2 = { x: W, y: 4 };
const at = (t: number) => ({
  x: (1 - t) ** 2 * P0.x + 2 * (1 - t) * t * P1.x + t ** 2 * P2.x,
  y: (1 - t) ** 2 * P0.y + 2 * (1 - t) * t * P1.y + t ** 2 * P2.y,
});
const STOPS = [0.14, 0.32, 0.5, 0.68, 0.86].map(at);

export function Toran({ className = '' }: { className?: string }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg aria-hidden className={`pointer-events-none block h-[68px] w-full ${className}`} preserveAspectRatio="none">
      <defs>
        <pattern id={`toran-${id}`} width={W} height="68" patternUnits="userSpaceOnUse">
          <path
            d={`M${P0.x} ${P0.y} Q${P1.x} ${P1.y} ${P2.x} ${P2.y}`}
            fill="none"
            stroke="var(--brand-strong)"
            strokeWidth="2"
            strokeLinecap="round"
          />
          {STOPS.map((p, i) => (
            <g key={i} transform={`translate(${p.x.toFixed(2)} ${p.y.toFixed(2)})`}>
              {/* the mango leaf that hangs below each flower */}
              <path d="M0 6 C-7 14 -6 26 0 32 C6 26 7 14 0 6Z" fill={i % 2 ? 'var(--brand)' : 'var(--brand-strong)'} />
              <path d="M0 8 L0 29" stroke="var(--brand-mid)" strokeWidth="1" opacity="0.7" />
              {/* the marigold */}
              <circle r="9" fill="var(--accent)" />
              <circle r="9" fill="none" stroke="var(--accent-strong)" strokeWidth="1.5" strokeDasharray="2.2 2.2" />
              <circle r="4.2" fill="var(--accent-strong)" />
              <circle r="1.6" fill="var(--signal)" />
            </g>
          ))}
        </pattern>
      </defs>
      <rect width="100%" height="68" fill={`url(#toran-${id})`} />
    </svg>
  );
}
