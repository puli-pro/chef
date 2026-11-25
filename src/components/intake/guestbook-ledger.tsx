'use client';

import React, { useState } from 'react';
import { Button3D } from '@/components/ui/button-3d';
import { soundEngine } from '@/lib/sound';
import { useChefStore, listDates } from '@/stores/chef-store';
import { AlertTriangle, Mic, Users, MapPin, Phone, Calendar, Check, Sparkles, Languages } from 'lucide-react';

const MIN_GUESTS = 10;
const MAX_GUESTS = 50000;
const MAX_EVENT_DAYS = 7;

function todayIso(): string {
  const t = new Date();
  return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
}

export function GuestbookLedger() {
  const { selectedDateRange, createEventFromIntake, checkDateCollision } = useChefStore();

  const [fullName, setFullName] = useState('Anil & Sunita Singhania');
  // Phones stored as 10 digits without the country code; +91 is shown inline and added on save
  const [phoneRaw, setPhoneRaw] = useState('9811223344');
  const [altPhoneRaw, setAltPhoneRaw] = useState('');
  const [startDate, setStartDate] = useState(selectedDateRange.start || '2026-12-22');
  const [endDate, setEndDate] = useState(selectedDateRange.end || '2026-12-24');
  const [dateError, setDateError] = useState<string | null>(null);
  const [guestCount, setGuestCount] = useState(500);
  const [venueAddress, setVenueAddress] = useState('Radisson Blu Grand Ballroom, Airport Expressway, New Delhi');
  const [venueLandmark, setVenueLandmark] = useState('Near Aerocity Metro Pillar 42');
  // Default: Telugu + English (the first language is used for the WhatsApp grocery list)
  const [selectedLangs, setSelectedLangs] = useState<string[]>(['te', 'en']);
  const [bookingPhase, setBookingPhase] = useState<'in_talks' | 'finalized'>('in_talks');

  const [isListening, setIsListening] = useState(false);
  const [voiceBanner, setVoiceBanner] = useState<string | null>(null);

  const availableLangs = [
    { code: 'hi', label: 'हिन्दी (Hindi)' },
    { code: 'gu', label: 'ગુજરાતી (Gujarati)' },
    { code: 'te', label: 'తెలుగు (Telugu)' },
    { code: 'ta', label: 'தமிழ் (Tamil)' },
    { code: 'mr', label: 'मराठी (Marathi)' },
    { code: 'en', label: 'English' },
  ];

  const toggleLang = (code: string) => {
    soundEngine.playClick();
    if (selectedLangs.includes(code)) {
      if (selectedLangs.length > 1) {
        setSelectedLangs(selectedLangs.filter((l) => l !== code));
      }
    } else {
      setSelectedLangs([...selectedLangs, code]);
    }
  };

  const handleVoiceFill = () => {
    soundEngine.playClick();
    setIsListening(true);
    setVoiceBanner('🎙️ Listening in Hindi / English... Speak your catering inquiry.');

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
      setVoiceBanner('✓ AI Entity Extraction Complete! Banquet details parsed from vernacular voice input.');
    }, 2200);
  };

  // Live double-booking check: shown while the chef fills the form, enforced again on submit
  const collision = startDate && endDate && endDate >= startDate ? checkDateCollision(startDate, endDate) : null;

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
    const problem = validate();
    if (problem) {
      soundEngine.playThud();
      setDateError(problem);
      return;
    }

    const result = createEventFromIntake({
      eventName: `${fullName.split('&')[0].trim()} Wedding & Banquet`,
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
      setDateError(`Date is already booked for ${result.conflict.eventName} (${result.conflict.startDate} to ${result.conflict.endDate}).`);
      return;
    }
    setDateError(null);
    soundEngine.playBrassChime();
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-[var(--paper)] p-6 rounded-2xl border border-[#e2d6be] shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs uppercase font-extrabold tracking-widest text-[var(--color-copper)]">
            Feature 2: Banquet Guestbook Ledger
          </span>
          <h2 className="text-2xl font-bold font-serif text-[var(--ink)] mt-0.5">
            Customer Intake & Multi-Date Event Registration
          </h2>
          <p className="text-sm text-[var(--ink-muted)]">
            Captures all client details, language preferences for WhatsApp, and event logistics in one tactile parchment register.
          </p>
        </div>

        {/* Voice-Fill Action Button with Animated Waves */}
        <button
          type="button"
          onClick={handleVoiceFill}
          className={`relative group flex items-center gap-2.5 px-4 py-3 rounded-2xl border-2 transition-all select-none shadow-md ${
            isListening
              ? 'bg-amber-100 border-[var(--color-talks)] text-amber-900 animate-pulse'
              : 'bg-[var(--color-copper)] hover:bg-[#b56b33] border-amber-900 text-white'
          }`}
        >
          {isListening ? (
            <>
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
              </span>
              <span className="font-bold text-xs uppercase tracking-wider">Listening...</span>
            </>
          ) : (
            <>
              <Mic className="w-5 h-5 text-amber-200 group-hover:scale-110 transition-transform" />
              <div className="text-left">
                <span className="block text-xs font-bold leading-tight">Vernacular Voice-Fill</span>
                <span className="text-[10px] text-amber-100 opacity-80">AI4Bharat Indic Speech</span>
              </div>
            </>
          )}
        </button>
      </div>

      {/* Voice notification message */}
      {voiceBanner && (
        <div className="bg-[#f0f7f3] border-2 border-[var(--color-vacant)] p-3.5 rounded-xl text-xs font-semibold text-[#14472e] flex items-center justify-between">
          <span>{voiceBanner}</span>
          <button onClick={() => setVoiceBanner(null)} className="underline font-bold text-xs">Dismiss</button>
        </div>
      )}

      {/* Parchment Form */}
      <form onSubmit={handleSubmit} className="bg-[var(--paper)] p-6 sm:p-10 rounded-3xl border-2 border-[#d6c7a8] shadow-2xl space-y-6">
        <div className="border-b-2 border-dashed border-[#dfd1b5] pb-4 flex items-center justify-between">
          <h3 className="font-serif italic text-xl text-[var(--ink)]">
            Banquet Register Entry Slip
          </h3>
          <span className="font-mono text-xs text-[var(--ink-muted)]">
            Ref: REG-2026-DEC
          </span>
        </div>

        {/* Client Name & Phone */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-xs font-black uppercase tracking-wider text-[var(--ink-muted)] mb-2">
              Customer / Family Name *
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full bg-[#fcfaf5] border-2 border-[#dfd1b5] focus:border-[var(--color-copper)] rounded-xl px-4 py-3 font-bold text-[var(--ink)] outline-none text-base"
              placeholder="e.g. Verma Family / Rajesh Verma"
            />
          </div>

          <div>
            <label className="block text-xs font-black uppercase tracking-wider text-[var(--ink-muted)] mb-2 flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-[var(--color-vacant)]" />
              Primary WhatsApp Mobile Number *
            </label>
            <div className="flex items-stretch border-2 border-[#dfd1b5] focus-within:border-[var(--color-copper)] rounded-xl overflow-hidden">
              <span className="flex items-center gap-1 px-3 bg-[#ede3cf] text-[var(--ink)] font-black text-sm border-r border-[#dfd1b5] select-none whitespace-nowrap">
                🇮🇳 +91
              </span>
              <input
                type="tel"
                required
                value={phoneRaw}
                onChange={(e) => setPhoneRaw(e.target.value.replace(/\D/g, '').slice(0, 10))}
                maxLength={10}
                className="flex-1 bg-[#fcfaf5] px-3 py-3 font-mono font-bold text-[var(--ink)] outline-none text-base"
                placeholder="98201 XXXXX"
              />
            </div>
          </div>
        </div>

        {/* Alternate contact (optional) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="alt-phone" className="block text-xs font-black uppercase tracking-wider text-[var(--ink-muted)] mb-2">
              Alternate Mobile (optional)
            </label>
            <div className="flex items-stretch border-2 border-[#dfd1b5] focus-within:border-[var(--color-copper)] rounded-xl overflow-hidden">
              <span className="flex items-center gap-1 px-3 bg-[#ede3cf] text-[var(--ink)] font-black text-sm border-r border-[#dfd1b5] select-none whitespace-nowrap">
                🇮🇳 +91
              </span>
              <input
                id="alt-phone"
                type="tel"
                inputMode="numeric"
                value={altPhoneRaw}
                onChange={(e) => setAltPhoneRaw(e.target.value.replace(/\D/g, '').slice(0, 10))}
                maxLength={10}
                className="flex-1 min-w-0 bg-[#fcfaf5] px-3 py-3 font-mono font-bold text-[var(--ink)] outline-none text-base"
                placeholder="e.g. host's brother"
              />
            </div>
          </div>
        </div>

        {/* Date Range & Headcount */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div>
            <label className="block text-xs font-black uppercase tracking-wider text-[var(--ink-muted)] mb-2 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[var(--color-copper)]" />
              Event Start Date *
            </label>
            <input
              type="date"
              required
              min={todayIso()}
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full bg-[#fcfaf5] border-2 border-[#dfd1b5] focus:border-[var(--color-copper)] rounded-xl px-4 py-3 font-mono font-bold text-[var(--ink)] outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-black uppercase tracking-wider text-[var(--ink-muted)] mb-2 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[var(--color-copper)]" />
              Event End Date *
            </label>
            <input
              type="date"
              required
              min={startDate || todayIso()}
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full bg-[#fcfaf5] border-2 border-[#dfd1b5] focus:border-[var(--color-copper)] rounded-xl px-4 py-3 font-mono font-bold text-[var(--ink)] outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-black uppercase tracking-wider text-[var(--ink-muted)] mb-2 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-[var(--color-copper)]" />
              Expected Headcount (Pax) *
            </label>
            <div className="flex items-center">
              <button
                type="button"
                aria-label="Decrease headcount"
                onClick={() => setGuestCount(Math.max(MIN_GUESTS, guestCount - 50))}
                className="w-12 h-12 rounded-l-xl bg-[#ede3cf] hover:bg-[#dfd1b5] font-black text-lg text-[var(--ink)] border-2 border-r-0 border-[#dfd1b5]"
              >
                -
              </button>
              <input
                type="number"
                required
                min={MIN_GUESTS}
                max={MAX_GUESTS}
                step={1}
                inputMode="numeric"
                value={guestCount}
                onChange={(e) => setGuestCount(Math.max(0, Math.floor(Number(e.target.value) || 0)))}
                className="w-full bg-[#fcfaf5] border-2 border-[#dfd1b5] focus:border-[var(--color-copper)] py-3 text-center font-mono font-bold text-lg text-[var(--ink)] outline-none"
              />
              <button
                type="button"
                aria-label="Increase headcount"
                onClick={() => setGuestCount(Math.min(MAX_GUESTS, guestCount + 50))}
                className="w-12 h-12 rounded-r-xl bg-[#ede3cf] hover:bg-[#dfd1b5] font-black text-lg text-[var(--ink)] border-2 border-l-0 border-[#dfd1b5]"
              >
                +
              </button>
            </div>
          </div>
        </div>

        {/* Venue Location & Landmark */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-xs font-black uppercase tracking-wider text-[var(--ink-muted)] mb-2 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[var(--color-booked)]" />
              Venue Address *
            </label>
            <input
              type="text"
              required
              value={venueAddress}
              onChange={(e) => setVenueAddress(e.target.value)}
              className="w-full bg-[#fcfaf5] border-2 border-[#dfd1b5] focus:border-[var(--color-copper)] rounded-xl px-4 py-3 font-bold text-[var(--ink)] outline-none text-sm"
              placeholder="Venue name, street, city"
            />
          </div>

          <div>
            <label className="block text-xs font-black uppercase tracking-wider text-[var(--ink-muted)] mb-2">
              Key Highway Landmark / Bypass Notice
            </label>
            <input
              type="text"
              value={venueLandmark}
              onChange={(e) => setVenueLandmark(e.target.value)}
              className="w-full bg-[#fcfaf5] border-2 border-[#dfd1b5] focus:border-[var(--color-copper)] rounded-xl px-4 py-3 font-bold text-[var(--ink)] outline-none text-sm"
              placeholder="e.g. Opposite Fuel Plaza, near bypass turn"
            />
          </div>
        </div>

        {/* Vernacular Languages for WhatsApp */}
        <div>
          <label className="block text-xs font-black uppercase tracking-wider text-[var(--ink-muted)] mb-2 flex items-center gap-1.5">
            <Languages className="w-3.5 h-3.5 text-[var(--color-copper)]" />
            Customer Languages (the first one chosen is used for the WhatsApp grocery list)
          </label>
          <div className="flex flex-wrap gap-2.5">
            {availableLangs.map((lang) => {
              const isSelected = selectedLangs.includes(lang.code);
              return (
                <button
                  type="button"
                  key={lang.code}
                  onClick={() => toggleLang(lang.code)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold border-2 transition-all flex items-center gap-1.5 select-none ${
                    isSelected
                      ? 'bg-[var(--color-vacant)] border-[var(--color-vacant)] text-white shadow-sm'
                      : 'bg-[#f7efe0] border-[#dfd1b5] text-[var(--ink)] hover:bg-[#ede3cf]'
                  }`}
                >
                  {isSelected && <Check className="w-3.5 h-3.5" />}
                  <span>{lang.label}</span>
                  {selectedLangs[0] === lang.code && (
                    <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-white/25 uppercase tracking-wider">WhatsApp</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Booking Phase Switcher */}
        <div>
          <label className="block text-xs font-black uppercase tracking-wider text-[var(--ink-muted)] mb-2">
            Initial Booking Status
          </label>
          <div className="grid grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setBookingPhase('in_talks');
              }}
              className={`p-4 rounded-2xl border-2 text-left transition-all ${
                bookingPhase === 'in_talks'
                  ? 'bg-amber-50 border-[var(--color-talks)] ring-2 ring-[var(--color-talks)]'
                  : 'bg-white border-[#dfd1b5] opacity-70 hover:opacity-100'
              }`}
            >
              <span className="font-bold text-sm text-amber-900 block">In Talks (Hold Pending)</span>
              <span className="text-xs text-amber-800/80">Protects dates on calendar while client confirms menu.</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setBookingPhase('finalized');
              }}
              className={`p-4 rounded-2xl border-2 text-left transition-all ${
                bookingPhase === 'finalized'
                  ? 'bg-red-50 border-[var(--color-booked)] ring-2 ring-[var(--color-booked)]'
                  : 'bg-white border-[#dfd1b5] opacity-70 hover:opacity-100'
              }`}
            >
              <span className="font-bold text-sm text-red-900 block">Finalized (Firm Booking)</span>
              <span className="text-xs text-red-800/80">Locks date with red wax seal. Blocks any conflicting inquiries.</span>
            </button>
          </div>
        </div>

        {/* Double-booking warning (live) and validation errors */}
        {collision && (
          <div role="alert" className="flex items-start gap-2 p-3.5 rounded-xl border-2 border-red-400 bg-red-50 text-red-900 text-sm font-semibold">
            <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0" />
            <span>
              Date is already booked for <strong>{collision.eventName}</strong> ({collision.startDate} to {collision.endDate}). Choose different dates.
            </span>
          </div>
        )}
        {dateError && !collision && (
          <div role="alert" className="flex items-start gap-2 p-3.5 rounded-xl border-2 border-orange-400 bg-orange-50 text-orange-900 text-sm font-semibold">
            <AlertTriangle className="w-5 h-5 text-orange-500 flex-shrink-0" />
            <span>{dateError}</span>
          </div>
        )}

        {/* Submit 3D Action */}
        <div className="pt-4 border-t border-[#dfd1b5]">
          <Button3D
            type="submit"
            variant="vacant"
            disabled={!!collision}
            className="w-full text-base py-4"
          >
            <Sparkles className="w-5 h-5 mr-1" />
            <span>Save in Ledger & Open Menu Builder</span>
          </Button3D>
        </div>
      </form>
    </div>
  );
}
