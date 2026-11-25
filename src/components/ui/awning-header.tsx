'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useChefStore, ActiveTab } from '@/stores/chef-store';
import { soundEngine } from '@/lib/sound';
import { Calendar, UserPlus, UtensilsCrossed, Navigation, Heart, ChevronLeft, ChevronRight } from 'lucide-react';

const NAV_ITEMS: { id: ActiveTab; label: string; icon: React.ReactNode; badge?: string }[] = [
  { id: 'client', label: 'Book Wedding Catering', icon: <Heart className="w-4 h-4 text-rose-300" />, badge: 'Hire Chef' },
  { id: 'calendar', label: 'Chef Calendar', icon: <Calendar className="w-4 h-4" /> },
  { id: 'intake', label: 'Customer Intake', icon: <UserPlus className="w-4 h-4" /> },
  { id: 'planner', label: 'Menu & Live KOT', icon: <UtensilsCrossed className="w-4 h-4" />, badge: 'AI Calc' },
  { id: 'travel', label: '48h Route Pass', icon: <Navigation className="w-4 h-4" /> },
];

export function AwningHeader() {
  const { activeTab, setActiveTab } = useChefStore();
  const navRef = useRef<HTMLElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  // Show the arrow buttons only when there are hidden tabs in that direction
  const updateScrollState = useCallback(() => {
    const el = navRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = navRef.current;
    if (!el) return;
    updateScrollState();

    // Mouse wheel scrolls the tab strip sideways (desktop users without a trackpad)
    const onWheel = (e: WheelEvent) => {
      if (el.scrollWidth <= el.clientWidth || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      e.preventDefault();
      el.scrollBy({ left: e.deltaY });
    };

    // Watch the strip and every tab: tabs grow when web fonts finish loading
    const observer = new ResizeObserver(updateScrollState);
    observer.observe(el);
    Array.from(el.children).forEach((child) => observer.observe(child));
    document.fonts?.ready.then(updateScrollState).catch(() => {});
    el.addEventListener('scroll', updateScrollState, { passive: true });
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      observer.disconnect();
      el.removeEventListener('scroll', updateScrollState);
      el.removeEventListener('wheel', onWheel);
    };
  }, [updateScrollState]);

  // Keep the selected tab visible, e.g. when another screen switches tabs.
  // Scrolls only the tab strip (scrollIntoView would also scroll the page).
  useEffect(() => {
    const el = navRef.current;
    const tab = el?.querySelector<HTMLElement>(`[data-tab="${activeTab}"]`);
    if (!el || !tab) return;
    const margin = 48; // room for the arrow buttons
    const left = tab.offsetLeft - el.offsetLeft;
    const right = left + tab.offsetWidth;
    const fullyVisible = left >= el.scrollLeft + margin && right <= el.scrollLeft + el.clientWidth - margin;
    if (!fullyVisible) {
      // Centre the selected tab in the strip
      el.scrollTo({ left: Math.max(0, left - (el.clientWidth - tab.offsetWidth) / 2), behavior: 'smooth' });
    }
  }, [activeTab]);

  const scrollTabs = (direction: -1 | 1) => {
    const el = navRef.current;
    if (!el) return;
    soundEngine.playClick();
    el.scrollBy({ left: direction * el.clientWidth * 0.7, behavior: 'smooth' });
  };

  const handleTab = (tab: ActiveTab) => {
    soundEngine.playClick();
    setActiveTab(tab);
  };

  return (
    <header className="sticky top-0 z-40 w-full shadow-md">
      {/* Awning Scallop Pattern */}
      <div className="h-5 w-full awning-scallop" />

      {/* Main Bar: logo row on top, tabs get their own full-width row below 1280px */}
      <div className="bg-[var(--ink)] text-[var(--paper)] px-4 py-3 md:px-8 xl:px-12">
        <div className="w-full flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3 xl:gap-6">
          <div className="flex items-center justify-between gap-3">
            {/* Logo & Brand Identity */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-[10px] bg-[var(--color-talks)] flex items-center justify-center text-[var(--ink)] font-display italic text-2xl font-semibold shadow-[inset_0_1px_0_rgb(255_255_255/0.35)]">
                C
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl md:text-2xl font-semibold tracking-tight font-display text-white">
                    CHEF<span className="text-[var(--color-talks)]">-OS</span>
                  </h1>
                </div>
                <p className="text-xs text-white/60 hidden sm:block">
                  Catering, scheduling and ingredient logistics
                </p>
              </div>
            </div>

          </div>

          {/* Tab strip: no visible scrollbar; swipe, mouse wheel or the arrow buttons reveal hidden tabs */}
          <div className="relative min-w-0 flex-1 xl:max-w-fit">
            {canScrollLeft && (
              <button
                type="button"
                aria-label="Show previous tabs"
                onClick={() => scrollTabs(-1)}
                className="absolute left-0 top-0 bottom-0 z-10 w-12 flex items-center justify-start bg-gradient-to-r from-[var(--ink)] via-[var(--ink)] to-transparent"
              >
                <ChevronLeft className="w-5 h-5 text-white" />
              </button>
            )}

            <nav
              ref={navRef}
              aria-label="Main sections"
              className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto scrollbar-none scroll-smooth py-1"
            >
              {NAV_ITEMS.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    data-tab={item.id}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => handleTab(item.id)}
                    className={`relative flex-shrink-0 flex items-center gap-1.5 min-h-[48px] px-3.5 sm:px-4 rounded-full text-sm font-semibold transition-colors duration-150 whitespace-nowrap select-none focus-visible:outline-white ${
                      isActive
                        ? 'bg-white text-[var(--ink)] shadow-[0_1px_2px_rgb(0_0_0/0.3)]'
                        : 'text-white/75 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                    {item.badge && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[var(--color-talks)] text-[var(--ink)] font-bold">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            {canScrollRight && (
              <button
                type="button"
                aria-label="Show more tabs"
                onClick={() => scrollTabs(1)}
                className="absolute right-0 top-0 bottom-0 z-10 w-12 flex items-center justify-end bg-gradient-to-l from-[var(--ink)] via-[var(--ink)] to-transparent"
              >
                <ChevronRight className="w-5 h-5 text-white" />
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
