'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, Check, Mic, Phone, UserRound, X } from 'lucide-react';
import { soundEngine } from '@/lib/sound';
import type { BookingPhase } from '@/types/catering';
import { useChefStore, listDates } from '@/stores/chef-store';
import { ScriptNote, Stamp } from '@/components/calendar/calendar-visuals';
import { dayCount, formatRange, longDate, plural } from '@/components/calendar/calendar-dates';
import { Field, PhoneInput, RegisterEntry, inputClass } from './intake-field';
import { DateField } from './date-field';
import { EVENT_TYPES, EventTypePicker } from './event-type-picker';
import { BookingSlip, type Availability } from './booking-slip';
import { GuestSlider } from './guest-slider';
import { VenueFields } from './venue-combobox';
import { StitchedRegister } from './stitched-register';

const MIN_GUESTS = 10;
const MAX_GUESTS = 50000;
const MAX_EVENT_DAYS = 7;

const LANGS = [
  { code: 'hi', native: 'हिन्दी', name: 'Hindi' },
  { code: 'gu', native: 'ગુજરાતી', name: 'Gujarati' },
  { code: 'te', native: 'తెలుగు', name: 'Telugu' },
  { code: 'ta', native: 'தமிழ்', name: 'Tamil' },
  { code: 'mr', native: 'मराठी', name: 'Marathi' },
  { code: 'en', native: 'English', name: 'English' },
];

function todayIso(): string {
  const t = new Date();
  return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
}

/** "Anil & Sunita Singhania" becomes "Singhania"; "Rajesh Verma" becomes "Verma". */
function familyName(full: string): string {
  const words = full.replace(/family/i, '').trim().split(/\s+/).filter(Boolean);
  return words[words.length - 1] ?? 'New';
}

export function GuestbookLedger() {
  const { events, selectedDateRange, createEventFromIntake, checkDateCollision } = useChefStore();

  const [fullName, setFullName] = useState('Anil & Sunita Singhania');
  // Phones stored as 10 digits without the country code; +91 is shown inline and added on save
  const [phoneRaw, setPhoneRaw] = useState('9811223344');
  const [altPhoneRaw, setAltPhoneRaw] = useState('');
  const [eventType, setEventType] = useState('wedding');
  const [startDate, setStartDate] = useState(selectedDateRange.start || '2026-12-22');
  const [endDate, setEndDate] = useState(selectedDateRange.end || '2026-12-24');
  const [problem, setProblem] = useState<string | null>(null);
  const [guestCount, setGuestCount] = useState(500);
  const [venueAddress, setVenueAddress] = useState('Radisson Blu Grand Ballroom, Airport Expressway, New Delhi');
  const [venueLandmark, setVenueLandmark] = useState('Near Aerocity Metro Pillar 42');
  // Default: Telugu + English (the first language is used for the WhatsApp grocery list)
  const [selectedLangs, setSelectedLangs] = useState<string[]>(['te', 'en']);
  const [bookingPhase, setBookingPhase] = useState<'in_talks' | 'finalized'>('in_talks');

  const [isListening, setIsListening] = useState(false);
  const [voiceBanner, setVoiceBanner] = useState<string | null>(null);

  // An earlier error goes away as soon as the chef changes something
  useEffect(() => setProblem(null), [fullName, phoneRaw, altPhoneRaw, startDate, endDate, guestCount, venueAddress, eventType]);

  const suffix = EVENT_TYPES.find((t) => t.key === eventType)?.suffix ?? 'Wedding & Banquet';
  const eventName = `${familyName(fullName)} ${suffix}`;

  const toggleLang = (code: string) => {
    soundEngine.playClick();
    if (selectedLangs.includes(code)) {
      if (selectedLangs.length > 1) setSelectedLangs(selectedLangs.filter((l) => l !== code));
    } else {
      setSelectedLangs([...selectedLangs, code]);
    }
  };

  const handleVoiceFill = () => {
    soundEngine.playClick();
    setIsListening(true);
    setVoiceBanner(null);

    setTimeout(() => {
      soundEngine.playBrassChime();
      setIsListening(false);
      setFullName('Dr. Mahendra Joshi');
      setPhoneRaw('9922001144');
      setStartDate('2026-12-25');
      setEndDate('2026-12-26');
      setGuestCount(650);
      setVenueAddress('Joshi Farms & Resort, Old Pune Highway, Lonavala');
      setVenueLandmark('Milestone 48, Near Tiger Point Turn');
      setSelectedLangs(['mr', 'hi']);
      setVoiceBanner('Filled from the voice note. Read each line once before saving.');
    }, 2200);
  };

  // Live double-booking check: shown while the chef fills the form, enforced again on submit
  const datesOk = !!startDate && !!endDate && endDate >= startDate;
  const collision = datesOk ? checkDateCollision(startDate, endDate) : null;
  const talksOverlap = datesOk
    ? events.filter((e) => e.bookingPhase === 'in_talks' && startDate <= e.endDate && endDate >= e.startDate)
    : [];

  // Marks on the date picker: a finalized booking outranks one still in talks
  const phaseOf = (ds: string): BookingPhase | null => {
    const hit = events.filter((e) => ds >= e.startDate && ds <= e.endDate && (e.bookingPhase === 'finalized' || e.bookingPhase === 'in_talks'));
    return hit.some((e) => e.bookingPhase === 'finalized') ? 'finalized' : hit.length ? 'in_talks' : null;
  };

  let availability: Availability;
  if (!startDate || !endDate) availability = { tone: 'invalid', text: 'Choose a start and an end date to check the calendar.' };
  else if (endDate < startDate) availability = { tone: 'invalid', text: 'The end date is before the start date.' };
  else if (collision) availability = { tone: 'conflict', text: `${collision.eventName} is already finalized on ${formatRange(collision.startDate, collision.endDate)}. Choose different dates.` };
  else if (dayCount(startDate, endDate) > MAX_EVENT_DAYS) availability = { tone: 'invalid', text: `Events can be at most ${MAX_EVENT_DAYS} days long.` };
  else if (talksOverlap.length) availability = { tone: 'talks', text: `${talksOverlap[0].eventName} is still in talks on these dates. You can book; both will show on the calendar.` };
  else availability = { tone: 'open', text: `All ${plural(dayCount(startDate, endDate), 'day')} are open on the calendar.` };

  const validate = (): string | null => {
    if (fullName.trim().length < 2) return 'Enter the customer or family name (at least 2 characters).';
    if (!/^[6-9]\d{9}$/.test(phoneRaw)) return 'Primary WhatsApp number must be a valid 10-digit Indian mobile number.';
    if (altPhoneRaw && !/^[6-9]\d{9}$/.test(altPhoneRaw)) return 'Alternate number must be 10 digits, or leave it empty.';
    if (altPhoneRaw && altPhoneRaw === phoneRaw) return 'Alternate number must be different from the primary number.';
    if (!startDate || !endDate) return 'Choose both a start and an end date.';
    if (startDate < todayIso()) return 'Start date cannot be in the past.';
    if (endDate < startDate) return 'End date cannot be before the start date.';
    if (listDates(startDate, endDate).length > MAX_EVENT_DAYS) return `Events can be at most ${MAX_EVENT_DAYS} days long.`;
    if (!Number.isInteger(guestCount) || guestCount < MIN_GUESTS || guestCount > MAX_GUESTS)
      return `Headcount must be a whole number between ${MIN_GUESTS} and ${MAX_GUESTS.toLocaleString('en-IN')}.`;
    if (venueAddress.trim().length < 5) return 'Enter the full venue address.';
    return null;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const issue = validate();
    if (issue) {
      soundEngine.playThud();
      setProblem(issue);
      return;
    }

    const result = createEventFromIntake({
      eventName,
      customerId: `cust-${Date.now()}`,
      customer: {
        id: `cust-${Date.now()}`,
        fullName: fullName.trim(),
        phoneNumber: `+91${phoneRaw}`,
        alternatePhone: altPhoneRaw ? `+91${altPhoneRaw}` : undefined,
        preferredLanguages: selectedLangs,
      },
      startDate,
      endDate,
      bookingPhase,
      totalGuestCount: guestCount,
      venueAddress: venueAddress.trim(),
      venueLandmark: venueLandmark.trim(),
      // Route corridor is computed from the venue by the 48h route engine — never hard-coded here
      serviceMode: 'buffet_self_service',
      safetyBufferPercentage: 0.05,
    });

    if (!result.ok) {
      soundEngine.playThud();
      setProblem(`Date is already booked for ${result.conflict.eventName} (${formatRange(result.conflict.startDate, result.conflict.endDate)}).`);
      return;
    }
    setProblem(null);
    soundEngine.playBrassChime();
  };

  const nextNo = String(events.length + 1).padStart(3, '0');
  const langNames = selectedLangs.map((c) => LANGS.find((l) => l.code === c)?.name ?? c);

  return (
    <div className="sm:-mx-2 lg:-mx-4 xl:-mx-8">
      {/* Title: one big serif line, a handwritten note, one sentence that talks */}
      <header className="px-1 pb-6 pt-1 sm:px-0 lg:pb-11">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
          <div className="min-w-0">
            {/* The headline, with the handwritten note beside it like a margin note (never touching the letters) */}
            <div className="flex flex-wrap items-baseline gap-x-6 gap-y-1">
              <h2 className="m-0 font-display text-[44px] font-bold leading-[1.05] tracking-[-0.03em] text-[var(--text-strong)] sm:text-[56px]">
                New <em className="font-semibold italic text-[var(--signal)]">booking</em>
              </h2>
              <ScriptNote className="hidden pb-1 text-[22px] leading-none sm:inline-block" tilt={-2}>write it in the register, with the family</ScriptNote>
            </div>
            <p className="mt-3 max-w-xl text-[17px] leading-snug text-[var(--text-default)]">
              <span className="lg:hidden">Fill in the register. The booking slip at the end is exactly what gets saved.</span>
              <span className="hidden lg:inline">Fill in the register on the left. The booking slip on the right is exactly what gets saved.</span>
            </p>
          </div>

          <button
            type="button"
            onClick={handleVoiceFill}
            disabled={isListening}
            className={`inline-flex min-h-[60px] items-center gap-3 rounded-xl border-2 px-5 text-base font-semibold shadow-[var(--shadow-1)] transition-[filter,transform] hover:brightness-95 active:translate-y-px ${
              isListening
                ? 'border-[var(--signal)] bg-[var(--signal-soft)] text-[var(--status-booked-ink)]'
                : 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--status-talks-ink)]'}`}
          >
            {isListening ? (
              <>
                <span aria-hidden className="relative flex h-3.5 w-3.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--signal)] opacity-70" />
                  <span className="relative inline-flex h-3.5 w-3.5 rounded-full bg-[var(--signal)]" />
                </span>
                Listening in Hindi or English
              </>
            ) : (
              <>
                <Mic aria-hidden className="h-7 w-7" />
                <span className="text-left leading-tight">
                  Fill by voice
                  <span className="block text-sm font-medium opacity-80">Speak in Hindi or English</span>
                </span>
              </>
            )}
          </button>
        </div>
      </header>

      <AnimatePresence initial={false}>
        {voiceBanner && (
          <motion.div key="voice" role="status" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.18 }} className="overflow-hidden">
            <div className="mb-5 flex items-center gap-3 rounded-xl border-2 border-[var(--status-vacant)] bg-[var(--status-vacant-soft)] p-3.5 text-base font-semibold text-[var(--status-vacant-ink)]">
              <Check aria-hidden className="h-5 w-5 flex-shrink-0" />
              <span className="flex-1">{voiceBanner}</span>
              <button type="button" onClick={() => setVoiceBanner(null)} aria-label="Dismiss" className="flex h-11 w-11 items-center justify-center rounded-lg hover:bg-white/60">
                <X className="h-5 w-5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <form onSubmit={handleSubmit} noValidate className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,1fr)_clamp(360px,29vw,460px)]">
        {/* The register: a cloth-bound page with stitched binding, ruled entries */}
        <StitchedRegister>
          <div className="flex flex-col xl:grid xl:grid-cols-2 xl:items-start xl:gap-x-12">
            <div className="contents xl:order-2 xl:block">
          <RegisterEntry title="The family" note="Who is booking, and how to reach them on WhatsApp." className="order-1 xl:order-none">
            <Field id="full-name" label="Customer or family name" icon={<UserRound className="h-5 w-5" />}>
              <input id="full-name" type="text" required autoComplete="name" value={fullName} onChange={(e) => setFullName(e.target.value)}
                className={inputClass} placeholder="e.g. Rajesh Verma, or Verma family" />
            </Field>
            <div className="grid gap-5">
              <Field id="phone" label="WhatsApp number" icon={<Phone className="h-5 w-5" />}>
                <PhoneInput id="phone" value={phoneRaw} onChange={setPhoneRaw} required placeholder="98201 XXXXX" />
              </Field>
              <Field id="alt-phone" label="Alternate number" optional hint="For example the host's brother.">
                <PhoneInput id="alt-phone" value={altPhoneRaw} onChange={setAltPhoneRaw} placeholder="Another contact" />
              </Field>
            </div>
          </RegisterEntry>
          <RegisterEntry title="The venue" note="The address goes to Google Maps. The landmark helps the truck find the gate." className="order-4 xl:order-none">
            <VenueFields address={venueAddress} landmark={venueLandmark} onAddress={setVenueAddress} onLandmark={setVenueLandmark} />
          </RegisterEntry>
            </div>
            <div className="contents xl:order-3 xl:block">
          <RegisterEntry title="Dates and guests" note="Pick the first and last day. We check the calendar as you type and flag any taken date at once." className="order-3 xl:order-none">
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
              <Field id="start-date" label="First day" icon={<Calendar className="h-5 w-5" />} hint={startDate ? longDate(startDate) : undefined}>
                <DateField id="start-date" label="First day" value={startDate} min={todayIso()} rangeStart={startDate} rangeEnd={endDate} phaseOf={phaseOf}
                  onChange={(ds) => { setStartDate(ds); if (endDate < ds) setEndDate(ds); }} />
              </Field>
              <Field id="end-date" label="Last day" icon={<Calendar className="h-5 w-5" />} hint={endDate ? longDate(endDate) : undefined}>
                <DateField id="end-date" label="Last day" value={endDate} min={startDate || todayIso()} rangeStart={startDate} rangeEnd={endDate} phaseOf={phaseOf}
                  onChange={setEndDate} />
              </Field>
            </div>

            <div>
              <p className="flex items-center gap-2 text-base font-semibold text-[var(--text-strong)]">Expected guests</p>
              <div className="mt-2"><GuestSlider value={guestCount} onChange={setGuestCount} /></div>
            </div>
          </RegisterEntry>
          <RegisterEntry title="Languages" note="The first language chosen is used for the WhatsApp grocery list." className="order-5 xl:order-none">
            <div role="group" aria-label="Customer languages" className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-2 2xl:grid-cols-3">
              {LANGS.map((lang) => {
                const on = selectedLangs.includes(lang.code);
                const first = selectedLangs[0] === lang.code;
                return (
                  <button key={lang.code} type="button" aria-pressed={on} onClick={() => toggleLang(lang.code)}
                    className={`relative flex min-h-[72px] flex-col items-start justify-center rounded-xl border-2 px-4 text-left transition-[border-color,background-color,transform] active:translate-y-px ${
                      on
                        ? 'border-[var(--brand)] bg-[var(--brand-soft)] text-[var(--brand-strong)]'
                        : 'border-[var(--line-strong)] bg-[var(--bg-raised)] text-[var(--text-strong)] hover:border-[var(--brand-mid)]'}`}>
                    <span className="font-display text-2xl font-semibold leading-tight">{lang.native}</span>
                    <span className="text-sm font-medium opacity-80">{lang.name}</span>
                    {on && (
                      <span className="absolute right-2.5 top-2.5 flex h-6 w-6 items-center justify-center rounded-full bg-[var(--brand)] text-white">
                        <Check aria-hidden className="h-4 w-4" />
                      </span>
                    )}
                    {first && <span className="absolute bottom-2 right-2.5 rounded-full bg-[var(--whatsapp)] px-2 py-0.5 text-[11px] font-bold text-white">WhatsApp</span>}
                  </button>
                );
              })}
            </div>

            <p className="sr-only">Languages chosen: {langNames.join(', ')}</p>
          </RegisterEntry>
            </div>
            <div className="contents xl:order-1 xl:col-span-2 xl:block">
          <RegisterEntry title="The occasion" note="This sets the booking's name and the logo it wears on the calendar." className="order-2 xl:order-none">
            <EventTypePicker value={eventType} onChange={setEventType} />
          </RegisterEntry>
            </div>
            <div className="contents xl:order-4 xl:col-span-2 xl:block">
          <RegisterEntry title="Status" note="Choose how firmly the dates are held." className="order-6 xl:order-none !border-b-0">
            <div role="radiogroup" aria-label="Initial booking status" className="grid gap-3 sm:grid-cols-2">
              {([
                { phase: 'in_talks' as const, text: 'Holds the dates on the calendar while the family confirms the menu.' },
                { phase: 'finalized' as const, text: 'A firm booking. It blocks any other inquiry on these dates.' },
              ]).map((o) => {
                const on = bookingPhase === o.phase;
                return (
                  <button key={o.phase} type="button" role="radio" aria-checked={on} onClick={() => { soundEngine.playClick(); setBookingPhase(o.phase); }}
                    className={`flex min-h-[120px] flex-col items-start gap-3 rounded-2xl border-2 p-4 text-left transition-[border-color,box-shadow,background-color] active:translate-y-px ${
                      on
                        ? o.phase === 'finalized'
                          ? 'border-[var(--signal)] bg-[var(--signal-soft)] shadow-[0_0_0_3px_color-mix(in_srgb,var(--signal)_25%,transparent)]'
                          : 'border-[var(--accent)] bg-[var(--accent-soft)] shadow-[0_0_0_3px_color-mix(in_srgb,var(--accent)_40%,transparent)]'
                        : 'border-[var(--line-strong)] bg-[var(--bg-raised)] hover:border-[var(--brand-mid)]'}`}>
                    <Stamp phase={o.phase} />
                    <span className="text-base leading-snug text-[var(--text-default)]">{o.text}</span>
                  </button>
                );
              })}
            </div>
          </RegisterEntry>
            </div>
          </div>
        </StitchedRegister>

        <BookingSlip
          eventName={eventName}
          phase={bookingPhase}
          no={nextNo}
          startDate={startDate}
          endDate={endDate}
          guests={guestCount}
          venue={venueAddress}
          landmark={venueLandmark}
          host={fullName}
          phone={phoneRaw}
          languages={langNames}
          availability={availability}
          problem={problem}
          canSave={!collision}
        />
      </form>
    </div>
  );
}
