import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';

import {
  dayIndexToDate,
  getMoonPhase,
  getMoonPhaseName,
  getWeekdayName,
} from '@/lib/calendar/calendar-engine';
import type { CalendarDate } from '@/lib/calendar/calendar-engine';
import type {
  CalendarEvent,
  CalendarMoon,
  CustomCategory,
} from '@/lib/schemas/calendar';
import type { Campaign } from '@/lib/schemas/campaign';

import { CalendarDayList } from './calendar/calendar-day-list';
import { CalendarHeader } from './calendar/calendar-header';
import { CalendarMonthGrid } from './calendar/calendar-month-grid';
import { CalendarSelector } from './calendar/calendar-selector';
import { CalendarSetup } from './calendar/calendar-setup';
import { CalendarTodayPanel } from './calendar/calendar-today-panel';
import { CategoryManager } from './calendar/category-manager';
import { DayDetailPanel } from './calendar/day-detail-panel';
import { DeleteCalendarDialog } from './calendar/delete-calendar-dialog';
import {
  buildDayViewModels,
  type MoonPhaseInfo,
  useCalendarState,
} from './use-calendar-state';

interface SelectedDayDetailProps {
  dayIndex: number;
  date: CalendarDate;
  monthName: string;
  weekday: string;
  events: readonly CalendarEvent[];
  moonPhases: readonly MoonPhaseInfo[];
  customCategories: readonly CustomCategory[];
  onAddEvent: (event: Omit<CalendarEvent, 'id'>) => void;
  onUpdateEvent: (event: CalendarEvent) => void;
  onDeleteEvent: (eventId: string) => void;
  onClose: () => void;
}

function SelectedDayDetail(props: SelectedDayDetailProps) {
  return <DayDetailPanel {...props} />;
}

interface CalendarResponsiveGridProps {
  days: ReturnType<typeof buildDayViewModels>;
  selectedDay: number | null;
  currentDay: number;
  weekdays: string[];
  onSelectDay: (dayIndex: number) => void;
}

function CalendarResponsiveGrid({
  days,
  selectedDay,
  currentDay,
  weekdays,
  onSelectDay,
}: CalendarResponsiveGridProps) {
  return (
    <div className="calendar-grid min-w-0 flex-1">
      <div className="hidden md:block">
        <CalendarMonthGrid
          days={days}
          selectedDay={selectedDay}
          currentDay={currentDay}
          weekdays={weekdays}
          onSelectDay={onSelectDay}
        />
      </div>
      <div className="block md:hidden">
        <CalendarDayList
          days={days}
          selectedDay={selectedDay}
          currentDay={currentDay}
          onSelectDay={onSelectDay}
        />
      </div>
    </div>
  );
}

interface CalendarTabContentProps {
  campaign: Campaign;
  setCampaign: Dispatch<SetStateAction<Campaign | null>>;
  markChanged: () => void;
}

export function CalendarTabContent({
  campaign,
  setCampaign,
  markChanged,
}: CalendarTabContentProps) {
  const {
    calendars,
    activeCalendar,
    activeCalendarId,
    currentDate,
    currentWeekday,
    currentSeason,
    currentMoonPhases,
    currentDayEvents,
    eventsByDay,
    advanceCampaignDay,
    addEvent,
    updateEvent,
    deleteEvent,
    setCalendar,
    createCalendar,
    removeCalendar,
    switchCalendar,
    renameCalendar,
    setCalendarColor,
    addCustomCategory,
    updateCustomCategory,
    deleteCustomCategory,
  } = useCalendarState({ campaign, setCampaign, markChanged });

  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const calendarToDelete = deleteTarget
    ? (calendars.find(c => c.id === deleteTarget) ?? null)
    : null;

  const [viewMonth, setViewMonth] = useState<{
    year: number;
    monthIndex: number;
  }>(() => {
    if (currentDate) {
      return { year: currentDate.year, monthIndex: currentDate.monthIndex };
    }
    return { year: 0, monthIndex: 0 };
  });

  const [selectedDay, setSelectedDay] = useState<number | null>(null);

  useEffect(() => {
    if (currentDate) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setViewMonth({
        year: currentDate.year,
        monthIndex: currentDate.monthIndex,
      });
    }
    setSelectedDay(null);
  }, [activeCalendarId]);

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
  }, [activeCalendar, currentDate]);

  const days = useMemo(() => {
    if (!activeCalendar) return [];
    return buildDayViewModels(
      activeCalendar,
      viewMonth.year,
      viewMonth.monthIndex,
      eventsByDay
    );
  }, [activeCalendar, viewMonth.year, viewMonth.monthIndex, eventsByDay]);

  const selectedDayDetails = useMemo(() => {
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

  const handleSelectDay = useCallback((dayIndex: number) => {
    setSelectedDay(prev => (prev === dayIndex ? null : dayIndex));
  }, []);

  const handleCloseDetail = useCallback(() => {
    setSelectedDay(null);
  }, []);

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

  if (!activeCalendar || !currentDate || !currentWeekday) {
    return <CalendarSetup onSetup={setCalendar} />;
  }

  const monthName =
    activeCalendar.definition.months[currentDate.monthIndex]?.name ?? '';

  return (
    <div className="calendar-workspace space-y-4 py-2">
      <div className="calendar-toolbar flex flex-wrap items-center gap-2">
        <CalendarSelector
          calendars={calendars}
          activeCalendarId={activeCalendarId}
          onSwitch={switchCalendar}
          onCreate={createCalendar}
          onDelete={setDeleteTarget}
          onRename={renameCalendar}
          onSetColor={setCalendarColor}
        />
        <CategoryManager
          categories={activeCalendar.customCategories}
          onAdd={addCustomCategory}
          onUpdate={updateCustomCategory}
          onDelete={deleteCustomCategory}
        />
      </div>

      <CalendarHeader
        currentDate={currentDate}
        definition={activeCalendar.definition}
        currentSeason={currentSeason}
        currentWeekday={currentWeekday}
        currentMoonPhases={currentMoonPhases}
        epochLabel={activeCalendar.epochLabel}
        eraName={activeCalendar.eraName}
        calendarColor={activeCalendar.color}
        onAdvanceDay={advanceCampaignDay}
        onNavigateMonth={handleNavigateMonth}
        onGoToCampaignToday={handleGoToCampaignToday}
        viewMonth={viewMonth}
        viewingCampaignMonth={viewingCampaignMonth}
      />

      <div className="calendar-body grid gap-4 lg:grid-cols-[minmax(0,1fr)_18rem] xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="calendar-main min-w-0 rounded-xl border p-3 md:p-4">
          <CalendarResponsiveGrid
            days={days}
            selectedDay={selectedDay}
            currentDay={activeCalendar.currentDay}
            weekdays={activeCalendar.definition.weekdays}
            onSelectDay={handleSelectDay}
          />
        </div>

        <aside className="calendar-sidebar space-y-4">
          <CalendarTodayPanel
            weekday={currentWeekday}
            monthName={monthName}
            dayOfMonth={currentDate.dayOfMonth}
            yearLabel={yearLabel}
            seasonName={currentSeason?.name ?? null}
            moonPhases={currentMoonPhases}
            events={currentDayEvents}
            customCategories={activeCalendar.customCategories}
            onSelectDay={handleGoToCampaignToday}
          />

          {selectedDayDetailProps ? (
            <div className="hidden md:block">
              <SelectedDayDetail {...selectedDayDetailProps} />
            </div>
          ) : (
            <div className="text-muted-foreground hidden rounded-xl border border-dashed p-4 text-center text-sm md:block">
              Select a day on the grid to add or edit events.
            </div>
          )}
        </aside>
      </div>

      {selectedDayDetailProps ? (
        <div className="md:hidden">
          <SelectedDayDetail {...selectedDayDetailProps} />
        </div>
      ) : null}

      <DeleteCalendarDialog
        calendar={calendarToDelete}
        open={deleteTarget !== null}
        onOpenChange={handleDeleteDialogChange}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
