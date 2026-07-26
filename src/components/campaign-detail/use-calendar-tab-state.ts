import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';

import {
  dayIndexToDate,
  getMoonPhase,
  getMoonPhaseName,
  getWeekdayName,
} from '@/lib/calendar/calendar-engine';
import type { CalendarMoon } from '@/lib/schemas/calendar';
import type { Campaign } from '@/lib/schemas/campaign';

import { buildDayViewModels, useCalendarState } from './use-calendar-state';

type CalendarState = ReturnType<typeof useCalendarState>;

function useDeleteCalendarDialog(
  calendars: CalendarState['calendars'],
  removeCalendar: CalendarState['removeCalendar']
) {
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const calendarToDelete = deleteTarget
    ? (calendars.find(c => c.id === deleteTarget) ?? null)
    : null;

  const handleDeleteDialogChange = useCallback((open: boolean) => {
    if (!open) setDeleteTarget(null);
  }, []);

  const handleConfirmDelete = useCallback(
    (id: string) => {
      removeCalendar(id);
      setDeleteTarget(null);
    },
    [removeCalendar]
  );

  return {
    deleteTarget,
    setDeleteTarget,
    calendarToDelete,
    handleDeleteDialogChange,
    handleConfirmDelete,
  };
}

function useViewMonth(
  currentDate: CalendarState['currentDate'],
  activeCalendar: CalendarState['activeCalendar'],
  setSelectedDay: Dispatch<SetStateAction<number | null>>
) {
  const [viewMonth, setViewMonth] = useState<{
    year: number;
    monthIndex: number;
  }>(() => {
    if (currentDate) {
      return { year: currentDate.year, monthIndex: currentDate.monthIndex };
    }
    return { year: 0, monthIndex: 0 };
  });

  const viewingCampaignMonth = useMemo(() => {
    if (!currentDate) return true;
    return (
      viewMonth.year === currentDate.year &&
      viewMonth.monthIndex === currentDate.monthIndex
    );
  }, [currentDate, viewMonth]);

  const handleNavigateMonth = useCallback(
    (direction: -1 | 1) => {
      if (!activeCalendar) return;
      setViewMonth(prev => {
        let newMonth = prev.monthIndex + direction;
        let newYear = prev.year;
        if (newMonth < 0) {
          newMonth = activeCalendar.definition.months.length - 1;
          newYear -= 1;
        } else if (newMonth >= activeCalendar.definition.months.length) {
          newMonth = 0;
          newYear += 1;
        }
        return { year: newYear, monthIndex: newMonth };
      });
    },
    [activeCalendar]
  );

  const handleGoToCampaignToday = useCallback(() => {
    if (!currentDate || !activeCalendar) return;
    setViewMonth({
      year: currentDate.year,
      monthIndex: currentDate.monthIndex,
    });
    setSelectedDay(activeCalendar.currentDay);
  }, [activeCalendar, currentDate, setSelectedDay]);

  return {
    viewMonth,
    setViewMonth,
    viewingCampaignMonth,
    handleNavigateMonth,
    handleGoToCampaignToday,
  };
}

function useSelectedDayDetails(
  selectedDay: number | null,
  activeCalendar: CalendarState['activeCalendar'],
  eventsByDay: CalendarState['eventsByDay']
) {
  return useMemo(() => {
    if (selectedDay === null || !activeCalendar) return null;
    const date = dayIndexToDate(selectedDay, activeCalendar.definition);
    const weekday = getWeekdayName(selectedDay, activeCalendar.definition);
    const monthName =
      activeCalendar.definition.months[date.monthIndex]?.name ?? '';
    const events = eventsByDay.get(selectedDay) ?? [];
    const moonPhases = activeCalendar.definition.moons.map(
      (moon: CalendarMoon) => {
        const phase = getMoonPhase(selectedDay, moon);
        const phaseName = getMoonPhaseName(phase);
        const illumination = Math.round(
          ((1 - Math.cos(phase * 2 * Math.PI)) / 2) * 100
        );
        return { name: moon.name, phase, phaseName, illumination };
      }
    );
    return { date, weekday, monthName, events, moonPhases };
  }, [selectedDay, activeCalendar, eventsByDay]);
}

interface UseCalendarTabStateParams {
  campaign: Campaign;
  setCampaign: Dispatch<SetStateAction<Campaign | null>>;
  markChanged: () => void;
}

export function useCalendarTabState({
  campaign,
  setCampaign,
  markChanged,
}: UseCalendarTabStateParams) {
  const calendarState = useCalendarState({
    campaign,
    setCampaign,
    markChanged,
  });
  const {
    calendars,
    activeCalendar,
    activeCalendarId,
    currentDate,
    eventsByDay,
    addEvent,
    updateEvent,
    deleteEvent,
    removeCalendar,
  } = calendarState;

  const [selectedDay, setSelectedDay] = useState<number | null>(null);

  const {
    deleteTarget,
    setDeleteTarget,
    calendarToDelete,
    handleDeleteDialogChange,
    handleConfirmDelete,
  } = useDeleteCalendarDialog(calendars, removeCalendar);

  const {
    viewMonth,
    setViewMonth,
    viewingCampaignMonth,
    handleNavigateMonth,
    handleGoToCampaignToday,
  } = useViewMonth(currentDate, activeCalendar, setSelectedDay);

  useEffect(() => {
    if (currentDate) {
      setViewMonth({
        year: currentDate.year,
        monthIndex: currentDate.monthIndex,
      });
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSelectedDay(null);
  }, [activeCalendarId]);

  const days = useMemo(() => {
    if (!activeCalendar) return [];
    return buildDayViewModels(
      activeCalendar,
      viewMonth.year,
      viewMonth.monthIndex,
      eventsByDay
    );
  }, [activeCalendar, viewMonth.year, viewMonth.monthIndex, eventsByDay]);

  const selectedDayDetails = useSelectedDayDetails(
    selectedDay,
    activeCalendar,
    eventsByDay
  );

  const handleSelectDay = useCallback((dayIndex: number) => {
    setSelectedDay(prev => (prev === dayIndex ? null : dayIndex));
  }, []);

  const handleCloseDetail = useCallback(() => {
    setSelectedDay(null);
  }, []);

  const yearLabel = useMemo(() => {
    if (!currentDate || !activeCalendar) return '';
    return activeCalendar.eraName
      ? `${currentDate.year + 1} ${activeCalendar.epochLabel || activeCalendar.eraName}`
      : `Year ${currentDate.year + 1}`;
  }, [activeCalendar, currentDate]);

  const selectedDayDetailProps =
    selectedDayDetails && selectedDay !== null && activeCalendar
      ? {
          dayIndex: selectedDay,
          date: selectedDayDetails.date,
          monthName: selectedDayDetails.monthName,
          weekday: selectedDayDetails.weekday,
          events: selectedDayDetails.events,
          moonPhases: selectedDayDetails.moonPhases,
          customCategories: activeCalendar.customCategories,
          onAddEvent: addEvent,
          onUpdateEvent: updateEvent,
          onDeleteEvent: deleteEvent,
          onClose: handleCloseDetail,
        }
      : null;

  return {
    ...calendarState,
    viewMonth,
    selectedDay,
    deleteTarget,
    calendarToDelete,
    viewingCampaignMonth,
    handleNavigateMonth,
    handleGoToCampaignToday,
    days,
    selectedDayDetailProps,
    yearLabel,
    handleSelectDay,
    handleDeleteDialogChange,
    handleConfirmDelete,
    setDeleteTarget,
  };
}
