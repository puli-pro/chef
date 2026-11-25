import React from 'react';
import { ICON_KEY } from './event-visuals';

/** What each event icon means: large square image cards, so every logo is easy to recognise. */
export function IconKey({ className = '', columns = false }: { className?: string; columns?: boolean }) {
  return (
    <section aria-label="Icon key" className={`rounded-2xl border-2 border-[var(--line-strong)] bg-[var(--bg-raised)] p-4 shadow-[var(--shadow-2)] ${className}`}>
      <h3 className="font-display text-2xl font-semibold text-[var(--text-strong)]">What the icons mean</h3>
      <p className="mt-1 text-lg text-[var(--text-default)]">Every booking gets a logo from its name.</p>
      <ul className={`mt-4 grid grid-cols-2 gap-3 ${columns ? 'sm:grid-cols-3 lg:grid-cols-6' : ''}`}>
        {ICON_KEY.map(({ icon: Icon, label, hint }) => (
          <li key={label} className="flex flex-col overflow-hidden rounded-2xl border-2 border-[var(--line-default)] bg-white shadow-[var(--shadow-1)]">
            <span className="flex aspect-square w-full items-center justify-center overflow-hidden bg-white text-[var(--brand)]">
              <Icon className="h-full w-full object-contain p-1.5" />
            </span>
            <span className="border-t-2 border-dashed border-[var(--line-default)] bg-[var(--bg-sunken)] px-3 py-2.5">
              <span className="block text-lg font-bold leading-tight text-[var(--text-strong)]">{label}</span>
              <span className="mt-0.5 block text-sm leading-snug text-[var(--text-default)]">{hint}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
