'use client';

import React from 'react';
import { useChefStore } from '@/stores/chef-store';
import { AwningHeader } from '@/components/ui/awning-header';
import { TactileCalendar } from '@/components/calendar/tactile-calendar';
import { GuestbookLedger } from '@/components/intake/guestbook-ledger';
import { CulinaryBoard } from '@/components/planner/culinary-board';
import { HighwayCorridorPass } from '@/components/travel/highway-corridor-pass';
import { WeddingBookingExperience } from '@/components/client/wedding-booking-experience';

export default function ChefDashboardPage() {
  const { activeTab } = useChefStore();

  return (
    <div className="min-h-screen flex flex-col">
      <AwningHeader />

      {/* Full-bleed content stage */}
      <main className="flex-1 w-full px-3 sm:px-6 md:px-8 xl:px-12 py-4 sm:py-6 pb-10">
        {activeTab === 'client' && <WeddingBookingExperience />}
        {activeTab === 'calendar' && <TactileCalendar />}
        {activeTab === 'intake' && <GuestbookLedger />}
        {activeTab === 'planner' && <CulinaryBoard />}
        {activeTab === 'travel' && <HighwayCorridorPass />}
      </main>
    </div>
  );
}
