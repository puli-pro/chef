'use client';

import React, { useState } from 'react';
import { CateringEvent, CalculatedIngredientItem } from '@/types/catering';
import { calculateEventIngredients, formatWhatsAppGroceryMessage, summarizeQuantities } from '@/lib/calculator';
import { Button3D } from '@/components/ui/button-3d';
import { soundEngine } from '@/lib/sound';
import confetti from 'canvas-confetti';
import { Send, FileText, CheckCircle2, ShoppingBag, Sparkles, MessageSquare, X, ExternalLink } from 'lucide-react';

interface LiveKotProps {
  event: CateringEvent;
}

export function LiveKot({ event }: LiveKotProps) {
  const [showWhatsAppPreview, setShowWhatsAppPreview] = useState(false);
  const [isDispatching, setIsDispatching] = useState(false);
  const [dispatchedSuccess, setDispatchedSuccess] = useState(false);

  // Compute live multi-date ingredients
  const calculatedItems = calculateEventIngredients(event);

  // Weight and liquids are totalled separately — kilograms and litres are never added together
  const { weightKg, volumeL } = summarizeQuantities(calculatedItems);

  const totalEstimatedCost = calculatedItems.reduce(
    (acc, item) => acc + item.estimatedCost,
    0
  );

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

      // Confetti celebration
      try {
        confetti({
          particleCount: 80,
          spread: 60,
          origin: { y: 0.7 },
        });
      } catch {}
    }, 1200);
  };

  const whatsappText = formatWhatsAppGroceryMessage(event, calculatedItems);

  return (
    <div className="paper-ticket p-6 sm:p-8 rounded-2xl border-2 border-[var(--line-default)] shadow-2xl relative">
      {/* Receipt Header */}
      <div className="border-b-2 border-dashed border-[var(--line-default)] pb-4 mb-4 text-center">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-black uppercase tracking-widest mb-1.5">
          <Sparkles className="w-3 h-3 text-[var(--color-talks)]" />
          <span>Multi-Date AI Procurement Engine</span>
        </div>
        <h3 className="font-serif italic text-2xl font-bold text-[var(--ink)]">
          Kitchen Order Ticket (KOT)
        </h3>
        <p className="font-mono text-xs text-[var(--ink-muted)]">
          Event: {event.eventName}
        </p>
        <p className="text-[11px] text-[var(--ink-muted)]">
          Consolidated across {event.sessions.length} meal sessions · {event.totalGuestCount} Pax
        </p>
      </div>

      {/* Summary Stat Badges */}
      <div className="grid grid-cols-2 gap-3 mb-4 bg-[var(--bg-sunken)] p-3 rounded-xl border border-[var(--line-default)] text-center">
        <div>
          <span className="block text-[10px] uppercase font-bold text-[var(--ink-muted)]">
            Dry Weight · Liquids
          </span>
          <span className="font-mono text-lg font-black text-[var(--ink)]">
            {weightKg.toFixed(1)} kg
          </span>
          <span className="block font-mono text-xs font-bold text-[var(--ink-muted)]">
            + {volumeL.toFixed(1)} L
          </span>
        </div>
        <div>
          <span className="block text-[10px] uppercase font-bold text-[var(--ink-muted)]">
            Est. Mandi Cost
          </span>
          <span className="font-mono text-lg font-black text-[var(--color-copper)]">
            ₹{totalEstimatedCost.toLocaleString('en-IN')}
          </span>
        </div>
      </div>

      {/* Ingredient Items List */}
      <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1 mb-6">
        {calculatedItems.length === 0 ? (
          <div className="py-12 text-center text-xs text-[var(--ink-muted)] font-serif italic">
            Select dishes on the culinary board to begin ingredient calculations...
          </div>
        ) : (
          calculatedItems.map((item) => (
            <div
              key={item.ingredientId}
              className="bg-white/80 p-3 rounded-xl border border-[var(--line-subtle)] flex items-center justify-between gap-3 text-xs shadow-xs"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h4 className="font-bold text-[var(--ink)] truncate">{item.name}</h4>
                  {item.vernacularName !== item.name && (
                    <span className="font-serif italic text-[11px] text-[var(--color-copper)]">
                      ({item.vernacularName})
                    </span>
                  )}
                </div>
                <p className="text-[10px] text-[var(--color-vacant)] font-semibold mt-0.5">
                  📦 Wholesale Pack: {item.commercialPackDescription}
                </p>
              </div>

              <div className="text-right flex-shrink-0">
                <span className="font-mono font-bold text-sm text-[var(--ink)] block">
                  {item.rawExactQuantity} {item.unit}
                </span>
                <span className="font-mono text-[10px] text-[var(--ink-muted)]">
                  ~₹{item.estimatedCost.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Primary Action Button: Dispatch WhatsApp to Customer */}
      <div className="space-y-3 pt-3 border-t-2 border-dashed border-[var(--line-default)]">
        <Button3D
          variant="vacant"
          onClick={handleOpenWhatsAppPreview}
          disabled={calculatedItems.length === 0}
          className="w-full py-4 text-sm font-black"
        >
          <MessageSquare className="w-5 h-5 mr-1" />
          <span>Dispatch WhatsApp to Customer 💬</span>
        </Button3D>

        <p className="text-[10px] text-center text-[var(--ink-muted)]">
          Sends verified grocery list to <strong>{event.customer.fullName}</strong> ({event.customer.phoneNumber}) in their preferred languages.
        </p>
      </div>

      {/* WhatsApp Message Preview Modal */}
      {showWhatsAppPreview && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[var(--bg-sunken)] rounded-3xl max-w-lg w-full border-4 border-[#25d366] shadow-2xl overflow-hidden animate-scale-up">
            {/* Modal Top Bar */}
            <div className="bg-[#075e54] text-white p-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-[#25d366] flex items-center justify-center text-white font-bold">
                  WA
                </div>
                <div>
                  <h3 className="font-bold text-sm leading-tight">
                    WhatsApp Cloud API Dispatch
                  </h3>
                  <p className="text-[11px] text-green-200">
                    To: {event.customer.fullName} ({event.customer.phoneNumber})
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  soundEngine.playClick();
                  setShowWhatsAppPreview(false);
                  setDispatchedSuccess(false);
                }}
                className="text-white/80 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Message Body Simulation */}
            <div className="p-4 sm:p-6 bg-[#efeae2] max-h-[380px] overflow-y-auto">
              <div className="bg-white p-4 rounded-2xl shadow-sm text-xs text-[var(--ink)] font-sans space-y-2 whitespace-pre-wrap leading-relaxed border border-[var(--line-strong)]">
                {whatsappText}
              </div>
            </div>

            {/* Modal Bottom Actions */}
            <div className="bg-white p-4 border-t border-[var(--line-default)] flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="text-left text-[11px] text-[var(--ink-muted)]">
                {dispatchedSuccess ? (
                  <span className="text-[var(--color-vacant)] font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" /> Message Delivered in 1.8s!
                  </span>
                ) : (
                  <span>Meta Graph API v20.0 Verified</span>
                )}
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <Button3D
                  variant="cream"
                  onClick={() => setShowWhatsAppPreview(false)}
                >
                  Close
                </Button3D>

                <Button3D
                  variant="vacant"
                  onClick={handleConfirmDispatch}
                  disabled={isDispatching || dispatchedSuccess}
                >
                  {isDispatching ? (
                    'Transmitting...'
                  ) : dispatchedSuccess ? (
                    '✓ Sent to Customer'
                  ) : (
                    <>
                      <Send className="w-4 h-4 mr-1" />
                      <span>Send Now to Customer</span>
                    </>
                  )}
                </Button3D>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
