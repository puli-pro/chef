'use client';

import React from 'react';
import { useChefStore } from '@/stores/chef-store';
import { AwningHeader } from '@/components/ui/awning-header';
import { TactileCalendar } from '@/components/calendar/tactile-calendar';
import { GuestbookLedger } from '@/components/intake/guestbook-ledger';
import { CulinaryBoard } from '@/components/planner/culinary-board';
import { HighwayCorridorPass } from '@/components/travel/highway-corridor-pass';
import { WeddingBookingExperience } from '@/components/client/wedding-booking-experience';
import { Calendar, UserPlus, UtensilsCrossed, Navigation, Shield, Award, Sparkles } from 'lucide-react';

export default function ChefDashboardPage() {
  const { activeTab, events } = useChefStore();

  const finalizedCount = events.filter((e) => e.bookingPhase === 'finalized').length;
  const inTalksCount = events.filter((e) => e.bookingPhase === 'in_talks').length;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Artisanal Awning Header */}
      <AwningHeader />

      {/* Main Content Stage - Full-Bleed Width to utilize 100% of wide screens */}
      <main className="flex-1 w-full px-3 sm:px-6 md:px-8 xl:px-12 py-3 space-y-4">
        {/* Active Feature Render */}
        {activeTab === 'client' && <WeddingBookingExperience />}
        {activeTab === 'calendar' && <TactileCalendar />}
        {activeTab === 'intake' && <GuestbookLedger />}
        {activeTab === 'planner' && <CulinaryBoard />}
        {activeTab === 'travel' && <HighwayCorridorPass />}
      </main>

      {/* Artisanal Footer */}
      <footer className="mt-auto border-t-2 border-[#dfd1b5] bg-[var(--paper)] py-6 text-center text-xs text-[var(--ink-muted)]">
        <div className="w-full px-4 sm:px-8 xl:px-12 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="font-serif italic font-bold text-sm text-[var(--ink)]">CHEF-OS</span>
            <span>• Artisanal Culinary & Logistics Engine</span>
          </div>
          <div className="flex items-center gap-4 text-[11px] font-mono">
            <span>Next.js 15 App Router</span>
            <span>React 19</span>
            <span>Tailwind CSS</span>
            <span>Meta WhatsApp API</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
