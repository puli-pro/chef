import { create } from 'zustand';
import { CateringEvent, BookingPhase, Dish } from '@/types/catering';
import { INITIAL_EVENTS, MASTER_DISHES } from '@/lib/mock-data';

export type ActiveTab = 'client' | 'calendar' | 'intake' | 'planner' | 'travel';

interface ChefState {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;

  // Calendar
  events: CateringEvent[];
  selectedDateRange: { start: string | null; end: string | null };
  calendarFilter: 'ALL' | BookingPhase;
  setSelectedDateRange: (range: { start: string | null; end: string | null }) => void;
  setCalendarFilter: (filter: 'ALL' | BookingPhase) => void;

  // Selected Active Event for Planner / Travel
  activeEventId: string;
  setActiveEventId: (id: string) => void;
  activeSessionId: string;
  setActiveSessionId: (id: string) => void;

  // Planner actions
  toggleDishInSession: (eventId: string, sessionId: string, dishId: string) => void;
  
  // Intake actions
  createEventFromIntake: (newEvent: Omit<CateringEvent, 'id' | 'createdAt' | 'sessions'>) => string;

  // Collision detection
  checkDateCollision: (start: string, end: string) => CateringEvent | null;
}

export const useChefStore = create<ChefState>((set, get) => ({
  activeTab: 'client',
  setActiveTab: (tab) => set({ activeTab: tab }),

  events: INITIAL_EVENTS,
  selectedDateRange: { start: '2026-12-14', end: '2026-12-16' },
  calendarFilter: 'ALL',
  setSelectedDateRange: (range) => set({ selectedDateRange: range }),
  setCalendarFilter: (calendarFilter) => set({ calendarFilter }),

  activeEventId: 'evt-verma-wedding',
  setActiveEventId: (id) => {
    const event = get().events.find((e) => e.id === id);
    const initialSession = event?.sessions[0]?.id || '';
    set({ activeEventId: id, activeSessionId: initialSession });
  },
  activeSessionId: 'sess-1',
  setActiveSessionId: (id) => set({ activeSessionId: id }),

  toggleDishInSession: (eventId, sessionId, dishId) => {
    set((state) => ({
      events: state.events.map((evt) => {
        if (evt.id !== eventId) return evt;
        return {
          ...evt,
          sessions: evt.sessions.map((sess) => {
            if (sess.id !== sessionId) return sess;
            const exists = sess.selectedDishIds.includes(dishId);
            return {
              ...sess,
              selectedDishIds: exists
                ? sess.selectedDishIds.filter((id) => id !== dishId)
                : [...sess.selectedDishIds, dishId],
            };
          }),
        };
      }),
    }));
  },

  createEventFromIntake: (intakeData) => {
    const newId = `evt-${Date.now()}`;
    const newEvent: CateringEvent = {
      ...intakeData,
      id: newId,
      createdAt: new Date().toISOString(),
      sessions: [
        {
          id: `sess-${newId}-1`,
          date: intakeData.startDate,
          sessionType: 'dinner',
          label: 'Day 1: Dinner Reception',
          expectedAdults: Math.round(intakeData.totalGuestCount * 0.9),
          expectedChildren: Math.round(intakeData.totalGuestCount * 0.1),
          selectedDishIds: ['dish-shahi-paneer', 'dish-dal-makhani', 'dish-butter-naan', 'dish-gulab-jamun'],
        },
      ],
    };

    set((state) => ({
      events: [newEvent, ...state.events],
      activeEventId: newId,
      activeSessionId: newEvent.sessions[0].id,
      activeTab: 'planner',
    }));

    return newId;
  },

  checkDateCollision: (start, end) => {
    const startDate = new Date(start);
    const endDate = new Date(end);

    return (
      get().events.find((evt) => {
        if (evt.bookingPhase !== 'finalized') return false;
        const eStart = new Date(evt.startDate);
        const eEnd = new Date(evt.endDate);
        return startDate <= eEnd && endDate >= eStart;
      }) || null
    );
  },
}));
