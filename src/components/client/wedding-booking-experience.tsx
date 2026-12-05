'use client';

import React, { useCallback, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { HeroStage } from '@/components/booking/hero-stage';
import { FeastBelt } from '@/components/booking/feast-belt';
import { EnquiryDialog } from '@/components/booking/enquiry-dialog';
import { KitchenDiary } from '@/components/booking/kitchen-diary';
import { ClosingInvite, HostNotes, MenuCard, PromisePass } from '@/components/booking/story-sections';
import { useFeastOrder } from '@/components/booking/use-feast-order';
import { FoodPlate } from '@/components/booking/food-plate';

/**
 * The home page of the site, for families planning a wedding.
 * One screen to fall in love with (the hero), the whole menu going round (the belt), the chef's diary,
 * the promises, the menu card, a few host words, and a last invitation.
 */
export function WeddingBookingExperience() {
  const order = useFeastOrder();
  const reduce = useReducedMotion();
  const [asking, setAsking] = useState(false);
  const closeAsk = useCallback(() => setAsking(false), []);
  const plan = () => setAsking(true);
  const toId = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <div className="mx-auto max-w-[1440px] space-y-20 pb-32 pt-1 sm:space-y-28">
      <HeroStage order={order} onPlan={plan} onBelt={() => toId('feast-belt')} />
      <div id="feast-belt" className="scroll-mt-6"><FeastBelt order={order} onPlan={plan} /></div>
      <KitchenDiary order={order} />
      <PromisePass />
      <MenuCard />
      <HostNotes />
      <ClosingInvite onBook={() => toId('feast-stage')} />

      <footer className="border-t-2 border-dashed border-[var(--line-default)] pt-6 text-center text-sm leading-relaxed text-[var(--text-muted)]">
        Photographs are temporary stand-ins from Wikimedia Commons, credited in <code className="font-mono">public/images/food/CREDITS.md</code>, until our own are added.
      </footer>

      <EnquiryDialog order={order} open={asking} onClose={closeAsk} />

      {/* Appears once a dish is chosen, and stays in reach on every screen size */}
      <AnimatePresence>
        {order.dishes.length > 0 && !asking && (
          <motion.div
            initial={reduce ? false : { y: 90, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 90, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-0 bottom-0 z-40 flex justify-center px-4 pb-[max(1rem,env(safe-area-inset-bottom))]"
          >
            <button
              type="button"
              onClick={plan}
              className="flex min-h-[64px] w-full max-w-[460px] items-center gap-3 rounded-full border-2 border-[var(--brand-strong)] bg-[var(--brand)] py-2 pl-2.5 pr-5 text-left text-white shadow-[var(--shadow-3)] transition-transform hover:-translate-y-0.5 active:translate-y-px"
            >
              <span className="flex -space-x-3">
                {order.dishes.slice(-3).map((d) => <FoodPlate key={d.id} dish={d} sizes="48px" rim={2} className="w-12 ring-2 ring-[var(--brand)]" />)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold opacity-80">My feast</span>
                <span className="block truncate text-lg font-bold leading-tight">{order.dishes.length} {order.dishes.length === 1 ? 'dish' : 'dishes'} chosen</span>
              </span>
              <span className="flex items-center gap-1.5 text-base font-bold">Plan it <ArrowRight aria-hidden className="h-5 w-5" /></span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
