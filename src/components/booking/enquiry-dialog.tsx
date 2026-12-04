'use client';

import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { AlertTriangle, ArrowLeft, ArrowRight, CheckCircle2, Clock, MessageSquare, X } from 'lucide-react';
import { Button3D } from '@/components/ui/button-3d';
import { Stamp } from '@/components/calendar/calendar-visuals';
import { longDate } from '@/components/calendar/calendar-dates';
import { PhoneInput, Field, inputClass } from '@/components/intake/intake-field';
import { DateField } from '@/components/intake/date-field';
import { GuestSlider } from '@/components/intake/guest-slider';
import { WhatsAppIcon } from '@/components/calendar/brand-icons';
import { useChefStore } from '@/stores/chef-store';
import { soundEngine } from '@/lib/sound';
import { CHEF } from '@/lib/site-config';
import type { FeastOrder } from './use-feast-order';
import { OCCASIONS, SERVICES } from './booking-data';

const rupees = (n: number) => `₹${n.toLocaleString('en-IN')}`;

/**
 * Planning the feast in two short steps: the day and the guests, then who is asking.
 * Sending registers the enquiry as "in talks" on the chef's calendar (the visitor stays on this page),
 * then offers the same plan on WhatsApp.
 */
export function EnquiryDialog({ order, open, onClose }: { order: FeastOrder; open: boolean; onClose: () => void }) {
  const createEvent = useChefStore((s) => s.createEventFromIntake);
  const reduce = useReducedMotion();
  const [step, setStep] = useState<1 | 2>(1);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [venue, setVenue] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sentNo, setSentNo] = useState<string | null>(null);
  const first = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [open, onClose]);

  useEffect(() => { if (open && step === 2) window.setTimeout(() => first.current?.focus(), 200); }, [open, step]);

  const blocked = order.dateStatus === 'finalized';
  const tone = order.dateStatus === 'vacant'
    ? 'border-[var(--status-vacant)] bg-[var(--status-vacant-soft)] text-[var(--status-vacant-ink)]'
    : order.dateStatus === 'in_talks'
    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--status-talks-ink)]'
    : 'border-[var(--status-booked)] bg-[var(--status-booked-soft)] text-[var(--status-booked-ink)]';
  const StatusIcon = order.dateStatus === 'vacant' ? CheckCircle2 : order.dateStatus === 'in_talks' ? Clock : AlertTriangle;
  const statusText = order.dateStatus === 'vacant'
    ? `${CHEF.name} is free on ${longDate(order.date)}.`
    : order.dateStatus === 'in_talks'
    ? 'Another family is in talks for this day. You can still send an enquiry.'
    : 'This day is already booked. Please choose another day.';

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (name.trim().length < 2) { setError('Please enter your name or your family name.'); return; }
    if (!/^[6-9]\d{9}$/.test(phone)) { setError('Please enter a valid 10-digit Indian mobile number.'); return; }

    const result = createEvent(
      {
        eventName: `${name.trim()}'s ${order.occasionInfo.banquet}`,
        customerId: `cust-web-${Date.now()}`,
        customer: { id: `cust-web-${Date.now()}`, fullName: name.trim(), phoneNumber: `+91${phone}`, preferredLanguages: ['hi', 'en'] },
        startDate: order.date,
        endDate: order.date,
        bookingPhase: 'in_talks',
        totalGuestCount: order.headcount,
        venueAddress: venue.trim() || 'Venue to be confirmed',
        venueLandmark: 'Booked via the public home page',
        serviceMode: order.serviceInfo.mode,
        safetyBufferPercentage: 0.05,
      },
      { openPlanner: false },
    );
    if (!result.ok) {
      soundEngine.playThud();
      setStep(1);
      setError('That day has just been booked. Please choose another day.');
      return;
    }
    soundEngine.playBrassChime();
    setSentNo(order.enquiryNo);
    try { confetti({ particleCount: 110, spread: 75, origin: { y: 0.65 }, colors: ['#e3a008', '#b3261e', '#1e4d3b', '#fbefc8'] }); } catch { /* confetti is a nicety */ }
  };

  const whatsappHref = () => {
    const list = order.dishes.length ? order.dishes.map((d) => `• ${d.name}`).join('\n') : '• Menu to be decided with the chef';
    const text = `Namaste ${CHEF.title}! 🙏\n\nI would like to book catering.\n🎉 ${order.occasionInfo.label}\n📅 ${longDate(order.date)}\n👥 ${order.headcount} guests\n🍽️ ${order.serviceInfo.title}, ${order.diet === 'jain' ? 'Jain friendly' : 'pure vegetarian'}\n💰 About ₹${order.plateRate} a plate (₹${order.total.toLocaleString('en-IN')})\n\nMenu:\n${list}\n\nPlease confirm the date.`;
    return `https://wa.me/${CHEF.whatsapp}?text=${encodeURIComponent(text)}`;
  };

  const close = () => { onClose(); };
  const reset = () => { setSentNo(null); setStep(1); setName(''); setPhone(''); setVenue(''); setError(null); close(); };

  const estimate = (
    <p className="rounded-xl bg-[var(--bg-sunken)] px-3.5 py-2.5 text-[15px] leading-snug text-[var(--text-strong)]">
      About <b className="font-mono tabular-nums">{rupees(order.total)}</b> for {order.headcount.toLocaleString('en-IN')} guests
      {order.dishes.length ? `, ${order.dishes.length} ${order.dishes.length === 1 ? 'dish' : 'dishes'} chosen` : ', from ₹350 a plate. Add dishes from the belt to refine it'}.
      <span className="text-[var(--text-muted)]"> An estimate until the chef confirms the menu.</span>
    </p>
  );

  return typeof document === 'undefined' ? null : createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[90] flex items-end justify-center sm:items-center sm:p-6">
          <motion.div initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}
            className="absolute inset-0 bg-[rgb(30_24_10/0.6)]" onClick={close} aria-hidden />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={sentNo ? 'Enquiry sent' : 'Plan my feast'}
            initial={reduce ? false : { y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="paper-ticket relative max-h-[94dvh] w-full overflow-y-auto rounded-t-3xl px-6 pb-8 pt-6 sm:max-w-[500px] sm:rounded-3xl"
          >
            <button type="button" onClick={close} aria-label="Close" className="absolute right-3 top-3 z-10 flex h-12 w-12 items-center justify-center rounded-xl text-[var(--text-strong)] hover:bg-[var(--bg-sunken)]">
              <X className="h-6 w-6" />
            </button>

            {sentNo ? (
              <div>
                <Stamp phase="in_talks" />
                <h2 className="mt-4 font-display text-[34px] font-semibold leading-tight tracking-tight text-[var(--text-strong)]">
                  Enquiry Nº {sentNo} is <em className="italic text-[var(--signal)]">sent.</em>
                </h2>
                <p className="mt-2 text-base leading-snug text-[var(--text-default)]">
                  {longDate(order.date)} is held for you while {CHEF.name} reviews the plan. The team will message you on WhatsApp on +91 {phone}.
                </p>
                <ul className="mt-4 space-y-1.5 border-t-2 border-dashed border-[var(--line-default)] pt-4 text-base text-[var(--text-strong)]">
                  <li className="flex justify-between gap-3"><span>For the</span><b>{order.occasionInfo.label}</b></li>
                  <li className="flex justify-between gap-3"><span>Guests</span><b className="tabular-nums">{order.headcount.toLocaleString('en-IN')}</b></li>
                  <li className="flex justify-between gap-3"><span>Served as</span><b>{order.serviceInfo.title}</b></li>
                  <li className="flex justify-between gap-3"><span>Estimate</span><b className="tabular-nums">{rupees(order.total)}</b></li>
                </ul>
                <div className="mt-6 grid gap-3">
                  <a href={whatsappHref()} target="_blank" rel="noopener noreferrer"
                    className="inline-flex min-h-[60px] items-center justify-center gap-3 rounded-xl bg-[var(--whatsapp)] px-5 text-lg font-bold text-[var(--text-strong)] shadow-[var(--shadow-2)] hover:brightness-95">
                    <WhatsAppIcon className="h-7 w-7" /> Send my plan on WhatsApp
                  </a>
                  <button type="button" onClick={reset} className="min-h-[52px] rounded-xl border-2 border-[var(--line-strong)] bg-[var(--bg-raised)] text-base font-bold text-[var(--text-strong)] hover:bg-[var(--bg-sunken)]">
                    Plan another feast
                  </button>
                </div>
              </div>
            ) : step === 1 ? (
              <div>
                <p className="font-display text-lg italic text-[var(--signal)]">Step 1 of 2</p>
                <h2 className="pr-12 font-display text-[30px] font-semibold leading-tight tracking-tight text-[var(--text-strong)]">The day and the guests</h2>

                <div className="mt-5 space-y-5">
                  <div role="radiogroup" aria-label="Occasion" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {OCCASIONS.map((o) => {
                      const on = order.occasion === o.id;
                      return (
                        <button key={o.id} type="button" role="radio" aria-checked={on} onClick={() => { soundEngine.playClick(); order.setOccasion(o.id); }}
                          className={`min-h-[48px] rounded-xl border-2 px-2 text-[15px] font-bold transition-colors ${on ? 'border-[var(--brand)] bg-[var(--brand)] text-white' : 'border-[var(--line-strong)] bg-[var(--bg-raised)] text-[var(--text-strong)] hover:border-[var(--brand)]'}`}>
                          {o.label}
                        </button>
                      );
                    })}
                  </div>

                  <div>
                    <DateField id="enquiry-date" label="Event day" value={order.date} min={order.today ?? '2000-01-01'} rangeStart={order.date} rangeEnd={order.date} phaseOf={order.phaseOf} onChange={order.setDate} />
                    <p role="status" className={`mt-3 flex items-start gap-2.5 rounded-xl border-2 p-3 text-[15px] font-semibold leading-snug ${tone}`}>
                      <StatusIcon aria-hidden className="mt-0.5 h-5 w-5 flex-shrink-0" /> <span>{statusText}</span>
                    </p>
                  </div>

                  <div>
                    <p className="mb-2 text-base font-semibold text-[var(--text-strong)]">How many guests</p>
                    <GuestSlider value={order.headcount} onChange={order.setHeadcount} compact />
                  </div>

                  <div role="radiogroup" aria-label="Serving style" className="grid gap-2">
                    {SERVICES.map((s) => {
                      const on = order.service === s.id;
                      return (
                        <button key={s.id} type="button" role="radio" aria-checked={on} onClick={() => { soundEngine.playClick(); order.setService(s.id); }}
                          className={`flex min-h-[58px] items-center justify-between gap-3 rounded-xl border-2 px-4 py-2 text-left transition-colors ${on ? 'border-[var(--accent)] bg-[var(--accent-soft)] shadow-[0_0_0_3px_color-mix(in_srgb,var(--accent)_35%,transparent)]' : 'border-[var(--line-strong)] bg-[var(--bg-raised)] hover:border-[var(--accent)]'}`}>
                          <span>
                            <span className="block text-base font-bold text-[var(--text-strong)]">{s.title}</span>
                            <span className="block text-sm text-[var(--text-muted)]">{s.note}</span>
                          </span>
                          {s.mult > 1 && <span className="flex-shrink-0 rounded-full bg-[var(--bg-sunken)] px-2.5 py-1 font-mono text-xs font-bold text-[var(--text-strong)]">+{Math.round((s.mult - 1) * 100)}%</span>}
                        </button>
                      );
                    })}
                  </div>

                  <div role="radiogroup" aria-label="Kitchen" className="grid grid-cols-2 gap-2">
                    {([['pure_veg', 'Pure vegetarian', 'bg-[var(--status-vacant)]'], ['jain', 'Jain friendly', 'bg-[var(--accent-strong)]']] as const).map(([k, label, dot]) => (
                      <button key={k} type="button" role="radio" aria-checked={order.diet === k} onClick={() => { soundEngine.playClick(); order.setDiet(k); }}
                        className={`flex min-h-[48px] items-center justify-center gap-2 rounded-xl border-2 text-[15px] font-bold transition-colors ${order.diet === k ? 'border-[var(--brand)] bg-[var(--brand-soft)] text-[var(--brand-strong)]' : 'border-[var(--line-strong)] bg-[var(--bg-raised)] text-[var(--text-strong)]'}`}>
                        <span aria-hidden className={`h-2.5 w-2.5 rounded-full ${dot}`} /> {label}
                      </button>
                    ))}
                  </div>

                  {estimate}
                  {error && <p role="alert" className="rounded-xl border-2 border-[var(--status-talks)] bg-[var(--status-talks-soft)] p-3 text-[15px] font-semibold text-[var(--status-talks-ink)]">{error}</p>}
                </div>

                <Button3D variant="booked" disabled={blocked} onClick={() => { setError(null); setStep(2); }} className="mt-6 w-full !min-h-[64px] text-lg">
                  {blocked ? 'Choose another day' : <>Next: who is asking <ArrowRight aria-hidden className="ml-2 h-6 w-6" /></>}
                </Button3D>
              </div>
            ) : (
              <form onSubmit={submit} noValidate>
                <p className="font-display text-lg italic text-[var(--signal)]">Step 2 of 2</p>
                <h2 className="pr-12 font-display text-[30px] font-semibold leading-tight tracking-tight text-[var(--text-strong)]">Almost there. <em className="italic text-[var(--signal)]">Who is asking?</em></h2>
                <div className="mt-4">{estimate}</div>
                <div className="mt-5 space-y-5">
                  <Field id="who" label="Your name or family name">
                    <input ref={first} id="who" type="text" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} placeholder="e.g. Singhania family" />
                  </Field>
                  <Field id="wa" label="WhatsApp number">
                    <PhoneInput id="wa" value={phone} onChange={setPhone} placeholder="98201 XXXXX" required />
                  </Field>
                  <Field id="where" label="Venue or city" optional hint="Where the feast will be cooked.">
                    <input id="where" type="text" autoComplete="off" value={venue} onChange={(e) => setVenue(e.target.value)} className={inputClass} placeholder="e.g. Jaipur, Udaipur, Delhi" />
                  </Field>
                </div>
                {error && <p role="alert" className="mt-4 rounded-xl border-2 border-[var(--status-talks)] bg-[var(--status-talks-soft)] p-3 text-[15px] font-semibold text-[var(--status-talks-ink)]">{error}</p>}
                <div className="mt-6 grid grid-cols-[auto_1fr] gap-3">
                  <button type="button" onClick={() => setStep(1)} aria-label="Back to the day and guests" className="flex h-16 w-16 items-center justify-center rounded-xl border-2 border-[var(--line-strong)] bg-[var(--bg-raised)] text-[var(--text-strong)] hover:bg-[var(--bg-sunken)]"><ArrowLeft className="h-6 w-6" /></button>
                  <Button3D type="submit" variant="booked" sound="none" className="w-full !min-h-[64px] text-lg">
                    <MessageSquare aria-hidden className="mr-2 h-6 w-6" /> Send enquiry
                  </Button3D>
                </div>
                <p className="mt-3 text-sm leading-snug text-[var(--text-muted)]">Sending holds the day as "in talks". Nothing is charged.</p>
              </form>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
