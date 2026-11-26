import React from 'react';

/** Shared look of every register entry: tall, clear, with a basil focus ring. */
export const inputClass =
  'min-h-[56px] w-full rounded-xl border-2 border-[var(--line-strong)] bg-[var(--bg-raised)] px-4 text-base font-semibold text-[var(--text-strong)] shadow-[inset_0_1px_2px_rgb(60_40_10/0.07)] transition-[border-color,box-shadow] placeholder:font-normal placeholder:text-[var(--text-muted)] hover:border-[var(--brand-mid)] focus:border-[var(--brand)] focus:outline-none focus:ring-4 focus:ring-[color-mix(in_srgb,var(--brand)_22%,transparent)]';

/** A labelled entry: the label is the question, an optional hint sits under it. */
export function Field({
  id, label, hint, icon, optional, children, className = '',
}: {
  id: string;
  label: string;
  hint?: string;
  icon?: React.ReactNode;
  optional?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`min-w-0 ${className}`}>
      <label htmlFor={id} className="flex items-center gap-2 text-base font-semibold text-[var(--text-strong)]">
        {icon && <span aria-hidden className="text-[var(--brand)]">{icon}</span>}
        {label}
        {optional && <span className="rounded-full bg-[var(--bg-sunken)] px-2 py-0.5 text-xs font-semibold text-[var(--text-muted)]">optional</span>}
      </label>
      {hint && <p className="mt-0.5 text-sm text-[var(--text-muted)]">{hint}</p>}
      <div className="mt-2">{children}</div>
    </div>
  );
}

/**
 * India's flag, drawn (emoji flags show as the letters "IN" on Windows).
 * Flag colours are fixed artwork, not theme colours.
 */
export function IndiaFlag({ className = 'h-5 w-[30px]' }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 30 20" className={`${className} flex-shrink-0 rounded-[3px] shadow-[0_0_0_1px_rgb(60_40_10/0.25)]`}>
      <rect width="30" height="6.67" fill="#FF9933" />
      <rect y="6.67" width="30" height="6.66" fill="#FFFFFF" />
      <rect y="13.33" width="30" height="6.67" fill="#138808" />
      <circle cx="15" cy="10" r="2.5" fill="none" stroke="#000080" strokeWidth="0.7" />
      <circle cx="15" cy="10" r="0.6" fill="#000080" />
    </svg>
  );
}

/** Indian mobile number: flag and +91 are fixed, the chef types ten digits. */
export function PhoneInput({
  id, value, onChange, placeholder, required,
}: {
  id: string;
  value: string;
  onChange: (digits: string) => void;
  placeholder?: string;
  required?: boolean;
}) {
  return (
    <div className="flex items-stretch overflow-hidden rounded-xl border-2 border-[var(--line-strong)] bg-[var(--bg-raised)] shadow-[inset_0_1px_2px_rgb(60_40_10/0.07)] transition-[border-color,box-shadow] hover:border-[var(--brand-mid)] focus-within:border-[var(--brand)] focus-within:ring-4 focus-within:ring-[color-mix(in_srgb,var(--brand)_22%,transparent)]">
      <span className="flex w-[84px] flex-shrink-0 items-center justify-center gap-1.5 whitespace-nowrap border-r-2 border-[var(--line-default)] bg-[var(--bg-sunken)] font-mono text-[15px] font-bold text-[var(--text-strong)]">
        <IndiaFlag />
        +91
      </span>
      <input
        id={id}
        type="tel"
        inputMode="numeric"
        autoComplete="tel-national"
        required={required}
        maxLength={10}
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, '').slice(0, 10))}
        placeholder={placeholder}
        className="min-h-[56px] min-w-0 flex-1 bg-transparent px-3.5 font-mono text-lg font-bold tracking-normal text-[var(--text-strong)] placeholder:font-sans placeholder:text-base placeholder:font-normal placeholder:tracking-normal placeholder:text-[var(--text-muted)] focus:outline-none"
      />
    </div>
  );
}

/** One entry of the register: a handwritten-style title, a plain description, then the fields. */
export function RegisterEntry({
  title, note, children, className = '',
}: {
  title: string;
  note: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section aria-label={title} className={`min-w-0 border-b-2 border-dashed border-[var(--line-default)] py-7 ${className}`}>
      <h3 className="font-display text-[26px] font-semibold leading-tight tracking-tight text-[var(--text-strong)]">{title}</h3>
      <p className="mt-0.5 text-base text-[var(--text-muted)]">{note}</p>
      <div className="mt-5 space-y-5">{children}</div>
    </section>
  );
}
