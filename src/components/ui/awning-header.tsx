'use client';

import React from 'react';
import { useChefStore, ActiveTab } from '@/stores/chef-store';
import { soundEngine } from '@/lib/sound';
import { Calendar, UserPlus, UtensilsCrossed, Navigation, Volume2, Sparkles, Heart } from 'lucide-react';

export function AwningHeader() {
  const { activeTab, setActiveTab } = useChefStore();

  const handleTab = (tab: ActiveTab) => {
    soundEngine.playClick();
    setActiveTab(tab);
  };

  const navItems: { id: ActiveTab; label: string; icon: React.ReactNode; badge?: string }[] = [
    { id: 'client', label: 'Book Wedding Catering', icon: <Heart className="w-4 h-4 text-rose-300" />, badge: 'Hire Chef' },
    { id: 'calendar', label: 'Chef Calendar', icon: <Calendar className="w-4 h-4" /> },
    { id: 'intake', label: 'Customer Intake', icon: <UserPlus className="w-4 h-4" /> },
    { id: 'planner', label: 'Menu & Live KOT', icon: <UtensilsCrossed className="w-4 h-4" />, badge: 'AI Calc' },
    { id: 'travel', label: '48h Route Pass', icon: <Navigation className="w-4 h-4" /> },
  ];

  return (
    <header className="sticky top-0 z-40 w-full shadow-md">
      {/* Awning Scallop Pattern */}
      <div className="h-5 w-full awning-scallop" />

      {/* Main Bar */}
      <div className="bg-[var(--ink)] text-[var(--paper)] px-4 py-3 md:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Logo & Brand Identity */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[var(--color-copper)] flex items-center justify-center text-white shadow-inner font-serif italic text-2xl font-bold border border-amber-300/30">
              C
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl md:text-2xl font-black tracking-tight font-sans text-white">
                  CHEF<span className="text-[var(--color-talks)]">-OS</span>
                </h1>
                <span className="text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded bg-[var(--color-vacant)] text-white">
                  v2.0.0 Artisanal
                </span>
              </div>
              <p className="text-xs text-amber-200/70 font-serif italic hidden sm:block">
                Automated Catering, Schedule & Ingredient Logistics Platform
              </p>
            </div>
          </div>

          {/* Nav Pills with 3D Depth */}
          <nav className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto max-w-full pb-1 md:pb-0">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleTab(item.id)}
                  className={`relative flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all duration-150 whitespace-nowrap select-none ${
                    isActive
                      ? 'bg-[var(--color-vacant)] text-white shadow-[0_4px_0_#0f3d26] -translate-y-0.5'
                      : 'bg-white/10 text-white/80 hover:bg-white/20 hover:text-white'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-[var(--color-talks)] text-[var(--ink)] font-extrabold uppercase">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Quick Sound / Bell Check */}
          <button
            onClick={() => soundEngine.playBrassChime()}
            title="Acoustic Kitchen Chime Test"
            className="hidden lg:flex items-center gap-1.5 text-xs text-amber-200/80 hover:text-amber-100 bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-lg border border-white/10"
          >
            <Volume2 className="w-3.5 h-3.5 text-[var(--color-talks)]" />
            <span>Kitchen Chime</span>
          </button>
        </div>
      </div>
    </header>
  );
}
