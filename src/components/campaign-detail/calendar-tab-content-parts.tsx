import type { CalendarDate } from '@/lib/calendar/calendar-engine';
import type { CalendarEvent, CustomCategory } from '@/lib/schemas/calendar';

import { CalendarTodayPanel } from './calendar/calendar-today-panel';
import { DayDetailPanel } from './calendar/day-detail-panel';
import type { MoonPhaseInfo } from './use-calendar-state';

export interface SelectedDayDetailProps {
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

interface CalendarSidebarProps {
  weekday: string;
  monthName: string;
  dayOfMonth: number;
  yearLabel: string;
  seasonName: string | null;
  moonPhases: readonly MoonPhaseInfo[];
  events: readonly CalendarEvent[];
  customCategories: readonly CustomCategory[];
  onSelectDay: () => void;
  selectedDayDetailProps: SelectedDayDetailProps | null;
}

export function CalendarSidebar({
  weekday,
  monthName,
  dayOfMonth,
  yearLabel,
  seasonName,
  moonPhases,
  events,
  customCategories,
  onSelectDay,
  selectedDayDetailProps,
}: CalendarSidebarProps) {
  return (
    <aside className="calendar-sidebar space-y-4">
      <CalendarTodayPanel
        weekday={weekday}
        monthName={monthName}
        dayOfMonth={dayOfMonth}
        yearLabel={yearLabel}
        seasonName={seasonName}
        moonPhases={moonPhases}
        events={events}
        customCategories={customCategories}
        onSelectDay={onSelectDay}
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
  );
}

export function MobileDayDetail({
  selectedDayDetailProps,
}: {
  selectedDayDetailProps: SelectedDayDetailProps | null;
}) {
  if (!selectedDayDetailProps) return null;
  return (
    <div className="md:hidden">
      <SelectedDayDetail {...selectedDayDetailProps} />
    </div>
  );
}
