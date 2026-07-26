import type { Dispatch, SetStateAction } from 'react';

import type { Campaign } from '@/lib/schemas/campaign';

import { CalendarSidebar, MobileDayDetail } from './calendar-tab-content-parts';
import { CalendarDayList } from './calendar/calendar-day-list';
import { CalendarHeader } from './calendar/calendar-header';
import { CalendarMonthGrid } from './calendar/calendar-month-grid';
import { CalendarSelector } from './calendar/calendar-selector';
import { CalendarSetup } from './calendar/calendar-setup';
import { CategoryManager } from './calendar/category-manager';
import { DeleteCalendarDialog } from './calendar/delete-calendar-dialog';
import type { buildDayViewModels } from './use-calendar-state';
import { useCalendarTabState } from './use-calendar-tab-state';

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
    advanceCampaignDay,
    setCalendar,
    createCalendar,
    switchCalendar,
    renameCalendar,
    setCalendarColor,
    addCustomCategory,
    updateCustomCategory,
    deleteCustomCategory,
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
  } = useCalendarTabState({ campaign, setCampaign, markChanged });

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

        <CalendarSidebar
          weekday={currentWeekday}
          monthName={monthName}
          dayOfMonth={currentDate.dayOfMonth}
          yearLabel={yearLabel}
          seasonName={currentSeason?.name ?? null}
          moonPhases={currentMoonPhases}
          events={currentDayEvents}
          customCategories={activeCalendar.customCategories}
          onSelectDay={handleGoToCampaignToday}
          selectedDayDetailProps={selectedDayDetailProps}
        />
      </div>

      <MobileDayDetail selectedDayDetailProps={selectedDayDetailProps} />

      <DeleteCalendarDialog
        calendar={calendarToDelete}
        open={deleteTarget !== null}
        onOpenChange={handleDeleteDialogChange}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
