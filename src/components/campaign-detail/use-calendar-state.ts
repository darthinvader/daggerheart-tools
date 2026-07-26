import { useCallback, useMemo } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import { toast } from 'sonner';

import { getCategoryColor } from '@/lib/calendar/calendar-category-utils';
import {
  advanceDay,
  dayIndexToDate,
  getMoonPhase,
  getMoonPhaseName,
  getSeasonAtDay,
  getTotalDaysInYear,
  getWeekdayName,
  groupEventsByDay,
} from '@/lib/calendar/calendar-engine';
import type { CalendarDate } from '@/lib/calendar/calendar-engine';
import {
  addCalendar as addCalendarToEnvelope,
  deleteCalendar as deleteCalendarFromEnvelope,
  getActiveCalendar,
  setActiveCalendar as setActiveCalendarInEnvelope,
  updateCalendarInEnvelope,
} from '@/lib/calendar/calendar-multi';
import type {
  Calendar,
  CalendarEvent,
  CalendarSeason,
  CalendarState,
  CustomCategory,
  MultiCalendarEnvelope,
} from '@/lib/schemas/calendar';
import {
  MAX_EVENTS_PER_CALENDAR,
  MAX_TOTAL_EVENTS,
} from '@/lib/schemas/calendar';
import type { Campaign } from '@/lib/schemas/campaign';
import { generateId } from '@/lib/utils';

interface UseCalendarStateInput {
  campaign: Campaign;
  setCampaign: Dispatch<SetStateAction<Campaign | null>>;
  markChanged: () => void;
}

export interface MoonPhaseInfo {
  name: string;
  phase: number;
  phaseName: string;
  illumination: number;
}

export interface DayViewModel {
  dayIndex: number;
  dayOfMonth: number;
  weekday: string;
  eventCount: number;
  /** Up to 3 category accent colors for event dots in the grid. */
  eventDotColors: string[];
  moonPhases: MoonPhaseInfo[];
}

interface UseCalendarStateReturn {
  envelope: MultiCalendarEnvelope | undefined;
  calendars: readonly Calendar[];
  activeCalendar: Calendar | undefined;
  activeCalendarId: string | undefined;
  currentDate: CalendarDate | null;
  currentWeekday: string | null;
  currentSeason: CalendarSeason | null;
  currentMoonPhases: readonly MoonPhaseInfo[];
  currentDayEvents: readonly CalendarEvent[];
  eventsByDay: Map<number, CalendarEvent[]>;
  advanceCampaignDay: (amount: number) => void;
  addEvent: (event: Omit<CalendarEvent, 'id'>) => void;
  updateEvent: (event: CalendarEvent) => void;
  deleteEvent: (eventId: string) => void;
  setCalendar: (state: CalendarState) => void;
  createCalendar: (calendar: Calendar) => void;
  removeCalendar: (calendarId: string) => void;
  switchCalendar: (calendarId: string) => void;
  renameCalendar: (calendarId: string, newName: string) => void;
  setCalendarColor: (calendarId: string, color: string) => void;
  addCustomCategory: (category: CustomCategory) => void;
  updateCustomCategory: (category: CustomCategory) => void;
  deleteCustomCategory: (categoryId: string) => void;
}

export function useCalendarState({
  campaign,
  setCampaign,
  markChanged,
}: UseCalendarStateInput): UseCalendarStateReturn {
  const envelope = campaign.calendar;

  const activeCalendar = useMemo(
    () => (envelope ? getActiveCalendar(envelope) : undefined),
    [envelope]
  );

  // ---------------------------------------------------------------------------
  // Derived values (narrow dependencies)
  // ---------------------------------------------------------------------------

  const currentDate = useMemo(() => {
    if (!activeCalendar) return null;
    return dayIndexToDate(activeCalendar.currentDay, activeCalendar.definition);
  }, [activeCalendar]);

  const currentWeekday = useMemo(() => {
    if (!activeCalendar) return null;
    return getWeekdayName(activeCalendar.currentDay, activeCalendar.definition);
  }, [activeCalendar]);

  const currentSeason = useMemo(() => {
    if (!activeCalendar) return null;
    return getSeasonAtDay(activeCalendar.currentDay, activeCalendar.definition);
  }, [activeCalendar]);

  const currentMoonPhases = useMemo<readonly MoonPhaseInfo[]>(() => {
    if (!activeCalendar) return [];
    return activeCalendar.definition.moons.map(moon => {
      const phase = getMoonPhase(activeCalendar.currentDay, moon);
      const phaseName = getMoonPhaseName(phase);
      const illumination = Math.round(
        ((1 - Math.cos(phase * 2 * Math.PI)) / 2) * 100
      );
      return { name: moon.name, phase, phaseName, illumination };
    });
  }, [activeCalendar]);

  const eventsByDay = useMemo(() => {
    if (!activeCalendar) return new Map<number, CalendarEvent[]>();
    return groupEventsByDay(activeCalendar.events);
  }, [activeCalendar]);

  const currentDayEvents = useMemo<readonly CalendarEvent[]>(() => {
    if (!activeCalendar) return [];
    return eventsByDay.get(activeCalendar.currentDay) ?? [];
  }, [activeCalendar, eventsByDay]);

  // ---------------------------------------------------------------------------
  // Internal helpers
  // ---------------------------------------------------------------------------

  const updateEnvelope = useCallback(
    (updater: (env: MultiCalendarEnvelope) => MultiCalendarEnvelope) => {
      setCampaign(current => {
        if (!current?.calendar) return current;
        markChanged();
        return {
          ...current,
          calendar: updater(current.calendar as MultiCalendarEnvelope),
        };
      });
    },
    [setCampaign, markChanged]
  );

  const updateActive = useCallback(
    (updater: (cal: Calendar) => Calendar) => {
      updateEnvelope(env =>
        updateCalendarInEnvelope(env, env.activeCalendarId, updater)
      );
    },
    [updateEnvelope]
  );

  // ---------------------------------------------------------------------------
  // Existing mutations (refactored for envelope)
  // ---------------------------------------------------------------------------

  const advanceCampaignDay = useCallback(
    (amount: number) => {
      updateActive(cal => ({
        ...cal,
        currentDay: advanceDay(cal.currentDay, amount),
      }));
    },
    [updateActive]
  );

  const eventActions = useEventActions(updateEnvelope, updateActive);

  const setCalendar = useCallback(
    (state: CalendarState) => {
      setCampaign(current => {
        if (!current) return current;
        markChanged();
        return { ...current, calendar: state };
      });
    },
    [setCampaign, markChanged]
  );

  // ---------------------------------------------------------------------------
  // New multi-calendar mutations
  // ---------------------------------------------------------------------------

  const multiCalendarActions = useMultiCalendarActions(updateEnvelope);

  const categoryActions = useCategoryActions(updateActive);

  return {
    envelope,
    calendars: envelope?.calendars ?? [],
    activeCalendar,
    activeCalendarId: envelope?.activeCalendarId,
    currentDate,
    currentWeekday,
    currentSeason,
    currentMoonPhases,
    currentDayEvents,
    eventsByDay,
    advanceCampaignDay,
    ...eventActions,
    setCalendar,
    ...multiCalendarActions,
    ...categoryActions,
  };
}

/** Build DayViewModel[] for a given month view. */
export function buildDayViewModels(
  calendar: Calendar,
  viewYear: number,
  viewMonthIndex: number,
  eventsByDay: Map<number, CalendarEvent[]>
): DayViewModel[] {
  const totalDaysInYear = getTotalDaysInYear(calendar.definition);
  const daysInMonth = calendar.definition.months[viewMonthIndex]?.days ?? 0;

  // Calculate the absolute day index of the first day of the view month
  let startIdx = viewYear * totalDaysInYear;
  for (let m = 0; m < viewMonthIndex; m++) {
    startIdx += calendar.definition.months[m].days;
  }

  const days: DayViewModel[] = [];
  for (let d = 0; d < daysInMonth; d++) {
    const dayIndex = startIdx + d;
    const weekday = getWeekdayName(dayIndex, calendar.definition);
    const events = eventsByDay.get(dayIndex);
    const moonPhases = calendar.definition.moons.map(moon => {
      const phase = getMoonPhase(dayIndex, moon);
      const phaseName = getMoonPhaseName(phase);
      const illumination = Math.round(
        ((1 - Math.cos(phase * 2 * Math.PI)) / 2) * 100
      );
      return { name: moon.name, phase, phaseName, illumination };
    });

    const eventDotColors = (events ?? [])
      .slice(0, 3)
      .map(event =>
        getCategoryColor(event.category, calendar.customCategories)
      );

    days.push({
      dayIndex,
      dayOfMonth: d,
      weekday,
      eventCount: events?.length ?? 0,
      eventDotColors,
      moonPhases,
    });
  }

  return days;
}

type EnvelopeUpdater = (
  updater: (env: MultiCalendarEnvelope) => MultiCalendarEnvelope
) => void;

type ActiveCalendarUpdater = (updater: (cal: Calendar) => Calendar) => void;

function useEventActions(
  updateEnvelope: EnvelopeUpdater,
  updateActive: ActiveCalendarUpdater
) {
  return useMemo(
    () => ({
      addEvent: (event: Omit<CalendarEvent, 'id'>) => {
        updateEnvelope(env => addEventToEnvelope(env, event));
      },
      updateEvent: (event: CalendarEvent) => {
        updateActive(cal => ({
          ...cal,
          events: cal.events.map(e => (e.id === event.id ? event : e)),
        }));
      },
      deleteEvent: (eventId: string) => {
        updateActive(cal => ({
          ...cal,
          events: cal.events.filter(e => e.id !== eventId),
        }));
      },
    }),
    [updateEnvelope, updateActive]
  );
}

function addEventToEnvelope(
  env: MultiCalendarEnvelope,
  event: Omit<CalendarEvent, 'id'>
): MultiCalendarEnvelope {
  const totalEvents = env.calendars.reduce(
    (sum, cal) => sum + cal.events.length,
    0
  );
  const active = getActiveCalendar(env);

  if (active && active.events.length >= MAX_EVENTS_PER_CALENDAR) {
    toast.error(
      `This calendar is at the ${MAX_EVENTS_PER_CALENDAR}-event limit.`
    );
    return env;
  }
  if (!active || totalEvents >= MAX_TOTAL_EVENTS) {
    if (totalEvents >= MAX_TOTAL_EVENTS) {
      toast.error(
        `Campaign is at the ${MAX_TOTAL_EVENTS}-event limit across all calendars.`
      );
    }
    return env;
  }
  return updateCalendarInEnvelope(env, env.activeCalendarId, cal => ({
    ...cal,
    events: [...cal.events, { ...event, id: generateId() }],
  }));
}

function useMultiCalendarActions(updateEnvelope: EnvelopeUpdater) {
  return useMemo(
    () => ({
      createCalendar: (calendar: Calendar) => {
        updateEnvelope(env => addCalendarToEnvelope(env, calendar));
      },
      removeCalendar: (calendarId: string) => {
        updateEnvelope(env => deleteCalendarFromEnvelope(env, calendarId));
      },
      switchCalendar: (calendarId: string) => {
        updateEnvelope(env => setActiveCalendarInEnvelope(env, calendarId));
      },
      renameCalendar: (calendarId: string, newName: string) => {
        updateEnvelope(env =>
          updateCalendarInEnvelope(env, calendarId, cal => ({
            ...cal,
            name: newName,
          }))
        );
      },
      setCalendarColor: (calendarId: string, color: string) => {
        updateEnvelope(env =>
          updateCalendarInEnvelope(env, calendarId, cal => ({ ...cal, color }))
        );
      },
    }),
    [updateEnvelope]
  );
}

function useCategoryActions(updateActive: ActiveCalendarUpdater) {
  return useMemo(
    () => ({
      addCustomCategory: (category: CustomCategory) => {
        updateActive(cal => ({
          ...cal,
          customCategories: [...cal.customCategories, category],
        }));
      },
      updateCustomCategory: (category: CustomCategory) => {
        updateActive(cal => ({
          ...cal,
          customCategories: cal.customCategories.map(c =>
            c.id === category.id ? category : c
          ),
        }));
      },
      deleteCustomCategory: (categoryId: string) => {
        updateActive(cal => ({
          ...cal,
          customCategories: cal.customCategories.filter(
            c => c.id !== categoryId
          ),
          events: cal.events.map(event =>
            event.category === categoryId
              ? { ...event, category: 'custom' }
              : event
          ),
        }));
      },
    }),
    [updateActive]
  );
}
