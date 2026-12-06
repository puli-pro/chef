import { create } from 'zustand';
import { CateringEvent, BookingPhase, MealSession } from '@/types/catering';
import { INITIAL_EVENTS } from '@/lib/mock-data';

export type ActiveTab = 'client' | 'calendar' | 'intake' | 'planner' | 'travel';

/** Phases that occupy a date on the calendar. Completed/cancelled events are archive only. */
const ACTIVE_PHASES: BookingPhase[] = ['in_talks', 'finalized'];

export type IntakeData = Omit<CateringEvent, 'id' | 'createdAt' | 'sessions'>;

export type CreateEventResult =
  | { ok: true; id: string }
  | { ok: false; conflict: CateringEvent };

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

  // Planner & Route actions
  toggleDishInSession: (eventId: string, sessionId: string, dishId: string) => void;
  setSessionDishes: (eventId: string, sessionId: string, dishIds: string[]) => void;
  updateEventLogistics: (
    eventId: string,
    patch: Partial<Pick<CateringEvent, 'macroRouteCorridor' | 'bypassTown' | 'venueAddress' | 'venueLandmark'>>,
  ) => void;

  // Intake actions — refuses dates that overlap a finalized booking
  createEventFromIntake: (newEvent: IntakeData, options?: { openPlanner?: boolean }) => CreateEventResult;

  // Collision detection (dates are YYYY-MM-DD strings, compared as strings)
  checkDateCollision: (start: string, end: string) => CateringEvent | null;
}

/** All YYYY-MM-DD dates from start to end inclusive (UTC-based, so no timezone drift). */
export function listDates(start: string, end: string): string[] {
  const dates: string[] = [];
  const cursor = new Date(`${start}T00:00:00Z`);
  const last = new Date(`${end}T00:00:00Z`);
  while (cursor <= last) {
    dates.push(cursor.toISOString().slice(0, 10));
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return dates;
}

/** One Breakfast, Lunch and Dinner per event day, so every meal on every day is planned and calculated. */
function buildSessions(eventId: string, data: IntakeData): MealSession[] {
  const adults = Math.round(data.totalGuestCount * 0.9);
  const children = data.totalGuestCount - adults;
  const days = listDates(data.startDate, data.endDate);

  return days.flatMap((date, i) => {
    const day = i + 1;
    const breakfast: MealSession = {
      id: `sess-${eventId}-d${day}-breakfast`,
      date,
      sessionType: 'breakfast',
      label: `Day ${day}: Breakfast`,
      expectedAdults: Math.round(adults * 0.75),
      expectedChildren: Math.round(children * 0.75),
      selectedDishIds: day === 1 ? ['dish-banana-chips', 'dish-chutneys'] : [],
    };
    const lunch: MealSession = {
      id: `sess-${eventId}-d${day}-lunch`,
      date,
      sessionType: 'lunch',
      label: `Day ${day}: Lunch`,
      expectedAdults: adults,
      expectedChildren: children,
      selectedDishIds: [],
    };
    const dinner: MealSession = {
      id: `sess-${eventId}-d${day}-dinner`,
      date,
      sessionType: 'dinner',
      label: day === days.length && days.length > 1 ? `Day ${day}: Grand Dinner` : `Day ${day}: Dinner`,
      expectedAdults: adults,
      expectedChildren: children,
      // Starter menu on the first dinner so the KOT has something to show; the chef edits from there
      selectedDishIds: day === 1 ? ['dish-shahi-paneer', 'dish-dal-makhani', 'dish-butter-naan', 'dish-gulab-jamun'] : [],
    };
    return [breakfast, lunch, dinner];
  });
}

export const useChefStore = create<ChefState>((set, get) => ({
  activeTab: 'client',
  setActiveTab: (tab) => set({ activeTab: tab }),

  events: INITIAL_EVENTS,
  selectedDateRange: { start: null, end: null },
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

  setSessionDishes: (eventId, sessionId, dishIds) => {
    const unique = Array.from(new Set(dishIds));
    set((state) => ({
      events: state.events.map((evt) => {
        if (evt.id !== eventId) return evt;
        return {
          ...evt,
          sessions: evt.sessions.map((sess) =>
            sess.id === sessionId ? { ...sess, selectedDishIds: unique } : sess,
          ),
        };
      }),
    }));
  },

  updateEventLogistics: (eventId, patch) => {
    set((state) => ({
      events: state.events.map((evt) => (evt.id === eventId ? { ...evt, ...patch } : evt)),
    }));
  },

  createEventFromIntake: (intakeData, options) => {
    // Guard lives in the store so every entry point (intake, calendar, public inquiry) is protected
    const conflict = get().checkDateCollision(intakeData.startDate, intakeData.endDate);
    if (conflict) return { ok: false, conflict };

    const newId = `evt-${Date.now()}`;
    const newEvent: CateringEvent = {
      ...intakeData,
      id: newId,
      createdAt: new Date().toISOString(),
      sessions: buildSessions(newId, intakeData),
    };

    const openPlanner = options?.openPlanner ?? true;
    set((state) => ({
      events: [newEvent, ...state.events],
      ...(openPlanner
        ? { activeEventId: newId, activeSessionId: newEvent.sessions[0].id, activeTab: 'planner' as const }
        : {}),
    }));

    return { ok: true, id: newId };
  },

  checkDateCollision: (start, end) =>
    get().events.find(
      (evt) => evt.bookingPhase === 'finalized' && start <= evt.endDate && end >= evt.startDate,
    ) ?? null,
}));

export { ACTIVE_PHASES };
