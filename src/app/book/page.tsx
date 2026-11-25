'use client';

import React from 'react';
import { AwningHeader } from '@/components/ui/awning-header';
import { WeddingBookingExperience } from '@/components/client/wedding-booking-experience';

export default function BookChefPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <AwningHeader />
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 md:p-8">
        <WeddingBookingExperience />
      </main>
      <footer className="mt-auto border-t-2 border-[var(--line-default)] bg-[var(--paper)] py-6 text-center text-xs text-[var(--ink-muted)]">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="font-serif italic font-bold text-sm text-[var(--ink)]">CHEF-OS</span>
            <span>• Master Chef Anand Wedding & Event Catering</span>
          </div>
          <div className="flex items-center gap-4 text-[11px] font-mono">
            <span>Direct WhatsApp Booking</span>
            <span>100% Grocery Transparency</span>
            <span>Punctual Highway Transport</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
