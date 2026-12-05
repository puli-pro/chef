'use client';

import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { CateringEvent } from '@/types/catering';
import {
  calculateEventIngredients,
  formatWhatsAppGroceryMessage,
  summarizeQuantities,
} from '@/lib/calculator';
import { Stamp } from '@/components/calendar/calendar-visuals';
import { soundEngine } from '@/lib/sound';
import confetti from 'canvas-confetti';
import { CheckCircle2, MessageSquare, Send, X } from 'lucide-react';

interface LiveKotProps {
  event: CateringEvent;
}

/**
 * Sticky Kitchen Order Ticket, styled as the visual twin of Customer Intake's BookingSlip.
 */
export function LiveKot({ event }: LiveKotProps) {
  const reduce = useReducedMotion();
  const [showWhatsAppPreview, setShowWhatsAppPreview] = useState(false);
  const [isDispatching, setIsDispatching] = useState(false);
  const [dispatchedSuccess, setDispatchedSuccess] = useState(false);

  const calculatedItems = calculateEventIngredients(event);
  const { weightKg, volumeL } = summarizeQuantities(calculatedItems);
  const totalEstimatedCost = calculatedItems.reduce((acc, item) => acc + item.estimatedCost, 0);
  const totalPlatedDishes = event.sessions.reduce((sum, s) => sum + s.selectedDishIds.length, 0);
  const whatsappText = formatWhatsAppGroceryMessage(event, calculatedItems);

  const handleOpenWhatsAppPreview = () => {
    soundEngine.playClick();
    setShowWhatsAppPreview(true);
  };

  const handleConfirmDispatch = () => {
    soundEngine.playClick();
    setIsDispatching(true);

    setTimeout(() => {
      setIsDispatching(false);
      setDispatchedSuccess(true);
      soundEngine.playBrassChime();
      try {
        confetti({ particleCount: 80, spread: 60, origin: { y: 0.7 } });
      } catch {}
    }, 1000);
  };

  return (
    <div className="lg:sticky lg:top-24 lg:flex lg:max-h-[calc(100dvh-7rem)] lg:min-h-0 lg:flex-col">
      {/* Hanging handwritten caption matching BookingSlip */}
      <p className="mb-2 px-1 font-display text-lg italic leading-none text-[var(--signal)] lg:absolute lg:-top-8 lg:left-1 lg:mb-0 lg:whitespace-nowrap">
        Kitchen order ticket, scaled live
      </p>

      <motion.aside
        aria-label="Kitchen Order Ticket"
        initial={reduce ? false : { clipPath: 'inset(0 0 100% 0)' }}
        animate={{ clipPath: 'inset(0 0 0% 0)' }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="paper-ticket rounded-t-2xl lg:flex lg:min-h-0 lg:flex-1 lg:flex-col"
      >
        {/* Top Summary */}
        <div className="border-b-2 border-dashed border-[var(--line-default)] px-5 pb-3.5 pt-4 lg:flex-shrink-0">
          <div className="flex items-center gap-3">
            <Stamp phase={event.bookingPhase} />
            <span className="font-mono text-sm font-semibold text-[var(--text-muted)]">
              {event.sessions.length} meals · {event.totalGuestCount} pax
            </span>
          </div>

          <h3 className="mt-2 font-display text-xl font-semibold leading-tight tracking-tight text-[var(--text-strong)]">
            {event.eventName}
          </h3>

          {/* Weight & Mandi Estimate Strip */}
          <div className="mt-3 grid grid-cols-2 gap-3 rounded-xl bg-[var(--bg-sunken)] px-3.5 py-2.5">
            <div>
              <span className="block text-xs font-semibold text-[var(--text-muted)]">
                Dry &amp; liquids
              </span>
              <span className="font-mono text-base font-bold tabular-nums text-[var(--text-strong)]">
                {weightKg.toFixed(1)} kg
              </span>
              <span className="ml-1 font-mono text-xs font-semibold tabular-nums text-[var(--text-muted)]">
                + {volumeL.toFixed(1)} L
              </span>
            </div>

            <div className="text-right">
              <span className="block text-xs font-semibold text-[var(--text-muted)]">
                Est. mandi cost
              </span>
              <span className="font-mono text-base font-bold tabular-nums text-[var(--color-copper)]">
                ₹{totalEstimatedCost.toLocaleString('en-IN')}
              </span>
            </div>
          </div>
        </div>

        {/* Clean Ledger Ingredient Rows */}
        <div className="scrollbar-none divide-y divide-dashed divide-[var(--line-default)] px-5 py-1 lg:min-h-0 lg:flex-1 lg:overflow-y-auto">
          {calculatedItems.length === 0 ? (
            <div className="py-10 text-center">
              <p className="font-display text-base italic text-[var(--text-muted)]">
                Pick dishes on the left to calculate wholesale mandi quantities.
              </p>
            </div>
          ) : (
            calculatedItems.map((item) => (
              <div key={item.ingredientId} className="flex items-baseline justify-between gap-3 py-3 text-[15px] leading-snug">
                <div className="min-w-0">
                  <p className="font-semibold text-[var(--text-strong)]">
                    {item.name}
                    {item.vernacularName !== item.name && (
                      <span className="ml-1.5 text-sm font-normal text-[var(--color-copper)]">
                        ({item.vernacularName})
                      </span>
                    )}
                  </p>
                  <p className="text-xs font-medium text-[var(--status-vacant-ink)]">
                    {item.commercialPackDescription}
                  </p>
                </div>

                <div className="flex-shrink-0 text-right font-mono tabular-nums">
                  <span className="block font-bold text-[var(--text-strong)]">
                    {item.rawExactQuantity} {item.unit}
                  </span>
                  <span className="text-xs text-[var(--text-muted)]">
                    ₹{item.estimatedCost.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Pinned Footer matching BookingSlip */}
        <div className="border-t-2 border-dashed border-[var(--line-default)] px-5 pb-7 pt-3 lg:flex-shrink-0">
          <p
            role="status"
            className="mb-3 flex items-center gap-2.5 rounded-xl border-2 border-[var(--status-vacant)] bg-[var(--status-vacant-soft)] p-3 text-[15px] font-semibold leading-snug text-[var(--status-vacant-ink)]"
          >
            <CheckCircle2 aria-hidden className="h-5 w-5 flex-shrink-0" />
            <span>
              {calculatedItems.length > 0
                ? `${totalPlatedDishes} dishes plated · ${calculatedItems.length} wholesale items ready`
                : 'Select dishes to generate grocery list'}
            </span>
          </p>

          <button
            type="button"
            onClick={handleOpenWhatsAppPreview}
            disabled={calculatedItems.length === 0}
            className="inline-flex min-h-[60px] w-full items-center justify-center gap-3 rounded-xl bg-[var(--brand)] px-5 text-lg font-semibold text-white shadow-[var(--shadow-2)] transition-[background-color,transform,box-shadow] hover:bg-[var(--brand-strong)] hover:shadow-[var(--shadow-3)] active:translate-y-px active:shadow-[var(--shadow-1)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <MessageSquare aria-hidden className="h-6 w-6" />
            <span>Send list on WhatsApp</span>
          </button>
        </div>
      </motion.aside>

      {/* WhatsApp Message Preview Modal */}
      {showWhatsAppPreview &&
        typeof document !== 'undefined' &&
        createPortal(
          <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
            <div
              role="dialog"
              aria-modal="true"
              aria-label="WhatsApp grocery list preview"
              className="w-full max-w-lg overflow-hidden rounded-3xl border-2 border-[#25d366] bg-[var(--bg-surface)] shadow-2xl"
            >
              <div className="flex items-center justify-between bg-[#075e54] px-5 py-4 text-white">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#25d366] text-xs font-bold text-white">
                    WA
                  </div>
                  <div>
                    <h4 className="text-sm font-bold leading-tight">WhatsApp Grocery Dispatch</h4>
                    <p className="text-xs text-green-100">
                      To: {event.customer.fullName} ({event.customer.phoneNumber})
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Close"
                  onClick={() => {
                    soundEngine.playClick();
                    setShowWhatsAppPreview(false);
                    setDispatchedSuccess(false);
                  }}
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-white/80 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="max-h-[380px] overflow-y-auto bg-[#efeae2] p-4 sm:p-6">
                <div className="whitespace-pre-wrap rounded-2xl border border-[var(--line-default)] bg-white p-4 font-sans text-xs leading-relaxed text-[var(--text-strong)] shadow-sm">
                  {whatsappText}
                </div>
              </div>

              <div className="flex flex-col items-center justify-between gap-3 border-t border-[var(--line-default)] bg-[var(--bg-raised)] px-5 py-4 sm:flex-row">
                <div className="text-xs text-[var(--text-muted)]">
                  {dispatchedSuccess ? (
                    <span className="flex items-center gap-1.5 font-bold text-[var(--status-vacant)]">
                      <CheckCircle2 className="h-4 w-4" /> Dispatched to WhatsApp
                    </span>
                  ) : (
                    <span>Translated in {event.customer.preferredLanguages.join(', ')}</span>
                  )}
                </div>

                <div className="flex w-full items-center gap-2 sm:w-auto">
                  <button
                    type="button"
                    onClick={() => setShowWhatsAppPreview(false)}
                    className="kbtn kbtn-cream flex-1 sm:flex-initial"
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmDispatch}
                    disabled={isDispatching || dispatchedSuccess}
                    className="kbtn kbtn-vacant flex-1 sm:flex-initial"
                  >
                    {isDispatching ? (
                      'Sending…'
                    ) : dispatchedSuccess ? (
                      'Sent'
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        <span>Send now</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
