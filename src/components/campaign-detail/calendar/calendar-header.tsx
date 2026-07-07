import {
  ChevronLeft,
  ChevronRight,
  ChevronsRight,
  RotateCcw,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import type { CalendarDate } from '@/lib/calendar/calendar-engine';
import type {
  CalendarDefinition,
  CalendarSeason,
} from '@/lib/schemas/calendar';

import type { MoonPhaseInfo } from '../use-calendar-state';
import { MoonPhaseIcon } from './moon-phase-icon';

interface CalendarHeaderProps {
  currentDate: CalendarDate;
  definition: CalendarDefinition;
  currentSeason: CalendarSeason | null;
  currentWeekday: string;
  currentMoonPhases: readonly MoonPhaseInfo[];
  epochLabel: string;
  eraName: string;
  calendarColor: string;
  onAdvanceDay: (amount: number) => void;
  onNavigateMonth: (direction: -1 | 1) => void;
  onGoToCampaignToday: () => void;
  viewMonth: { year: number; monthIndex: number };
  viewingCampaignMonth: boolean;
}

export function CalendarHeader({
  currentDate,
  definition,
  currentSeason,
  currentWeekday,
  currentMoonPhases,
  epochLabel,
  eraName,
  calendarColor,
  onAdvanceDay,
  onNavigateMonth,
  onGoToCampaignToday,
  viewMonth,
  viewingCampaignMonth,
}: CalendarHeaderProps) {
  const monthName = definition.months[currentDate.monthIndex]?.name ?? '';
  const viewMonthName = definition.months[viewMonth.monthIndex]?.name ?? '';
  const yearLabel = eraName
    ? `${currentDate.year + 1} ${epochLabel || eraName}`
    : `Year ${currentDate.year + 1}`;

  return (
    <div
      className="calendar-header space-y-3 rounded-xl border p-4"
      style={{ borderTopWidth: 3, borderTopColor: calendarColor }}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
            Campaign date
          </p>
          <div className="mt-1 flex flex-wrap items-baseline gap-2">
            <h3 className="text-xl font-semibold">
              {currentWeekday}, {monthName} {currentDate.dayOfMonth + 1}
            </h3>
            <span className="text-muted-foreground text-sm">{yearLabel}</span>
            {currentSeason ? (
              <span className="text-muted-foreground text-sm">
                — {currentSeason.name}
              </span>
            ) : null}
          </div>
        </div>

        {!viewingCampaignMonth ? (
          <Button
            variant="outline"
            size="sm"
            onClick={onGoToCampaignToday}
            className="shrink-0"
          >
            <RotateCcw className="mr-1 h-3.5 w-3.5" />
            Jump to today
          </Button>
        ) : null}
      </div>

      {currentMoonPhases.length > 0 ? (
        <div className="flex flex-wrap items-center gap-3">
          {currentMoonPhases.map(mp => (
            <span
              key={mp.name}
              className="text-muted-foreground flex items-center gap-1 text-xs"
            >
              <MoonPhaseIcon
                phase={mp.phase}
                moonName={mp.name}
                phaseName={mp.phaseName}
                illumination={mp.illumination}
                size={16}
              />
              <span>
                {mp.name}: {mp.phaseName}
              </span>
            </span>
          ))}
        </div>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
        <div className="flex flex-wrap items-center gap-1">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onAdvanceDay(1)}
            aria-label="Advance 1 day"
          >
            +1 Day
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onAdvanceDay(7)}
            aria-label="Advance 1 week"
          >
            +1 Week
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onAdvanceDay(30)}
            aria-label="Advance 30 days"
          >
            <ChevronsRight className="mr-1 h-3 w-3" />
            +30 Days
          </Button>
        </div>

        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onNavigateMonth(-1)}
            aria-label="Previous month"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="min-w-[10rem] text-center text-sm font-medium">
            {viewMonthName} — Year {viewMonth.year + 1}
          </span>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onNavigateMonth(1)}
            aria-label="Next month"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
