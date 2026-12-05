'use client';

import React, { useMemo } from 'react';
import { ArrowRight } from 'lucide-react';
import { SushiConveyorMenu, type ConveyorDish, type DishTier } from '@/components/ui/sushi-conveyor-menu';
import { Button3D } from '@/components/ui/button-3d';
import { HOME_DISHES, RING_COLOUR, type HomeDish } from './food-photos';
import type { FeastOrder } from './use-feast-order';

const RING_TIER: Record<HomeDish['ring'], DishTier> = {
  curry: 1,
  bread: 2,
  rice: 3,
  sweet: 4,
  counter: 5,
};

const TIER_LEGEND: { [tier: number]: string } = {
  1: RING_COLOUR.curry.label,
  2: RING_COLOUR.bread.label,
  3: RING_COLOUR.rice.label,
  4: RING_COLOUR.sweet.label,
  5: RING_COLOUR.counter.label,
};

/**
 * The wedding belt, powered by the @dhxwhy/sushi-conveyor-menu template from 21st.dev.
 * Hover lifts any dish and pauses the belt, drag/flick scrubs it with inertia,
 * and clicking a plate flies it into a full-detail dialog to add or remove it from the feast.
 */
export function FeastBelt({ order, onPlan }: { order: FeastOrder; onPlan?: () => void }) {
  const items: ConveyorDish[] = useMemo(
    () =>
      HOME_DISHES.map((d) => ({
        id: d.id,
        name: d.name,
        description: d.blurb,
        price: d.rate ? `₹${d.rate} / guest` : 'Live counter',
        tier: RING_TIER[d.ring],
        image: d.photo,
        imagePosition: d.pos,
        imageScale: d.zoom,
        details: [d.course, d.local, d.tag],
      })),
    [],
  );

  return (
    <div className="overflow-hidden rounded-[32px] border-2 border-[var(--line-default)] bg-[var(--bg-surface)] shadow-[var(--shadow-2)] sm:rounded-[40px]">
      <SushiConveyorMenu
        items={items}
        eyebrow="The Wedding Belt · Interactive Menu"
        heading="The wedding belt, going round"
        caption="Hover to pause and lift a dish, drag or flick to spin the counter, or tap any plate to add it to your feast."
        speed={26}
        autoplay
        interval={3400}
        legend={TIER_LEGEND}
        pickedIds={order.dishIds}
        onAdd={(item) => order.toggleDish(item.id)}
        labels={{
          add: 'Add to my feast',
          remove: 'Remove from feast',
          close: 'Close',
          previous: 'Previous plate',
          next: 'Next plate',
          pause: 'Pause wedding belt',
        }}
        action={
          onPlan ? (
            <Button3D variant="booked" sound="chime" onClick={onPlan} className="!min-h-[52px] px-6 text-base">
              <span>
                {order.dishes.length > 0
                  ? `Plan my feast (${order.dishes.length} ${order.dishes.length === 1 ? 'dish' : 'dishes'})`
                  : 'Plan my feast'}
              </span>
              <ArrowRight aria-hidden className="ml-2 h-4 w-4" />
            </Button3D>
          ) : undefined
        }
        className="bg-transparent"
      />
    </div>
  );
}
