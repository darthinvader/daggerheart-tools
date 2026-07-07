import { CalendarDays } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getCategoryColor } from '@/lib/calendar/calendar-category-utils';
import type { CalendarEvent, CustomCategory } from '@/lib/schemas/calendar';

import type { MoonPhaseInfo } from '../use-calendar-state';
import { MoonPhasesSection } from './calendar-moon-phases-section';

export function CalendarTodayPanel({
  weekday,
  monthName,
  dayOfMonth,
  yearLabel,
  seasonName,
  moonPhases,
  events,
  customCategories,
  onSelectDay,
}: {
  weekday: string;
  monthName: string;
  dayOfMonth: number;
  yearLabel: string;
  seasonName: string | null;
  moonPhases: readonly MoonPhaseInfo[];
  events: readonly CalendarEvent[];
  customCategories: readonly CustomCategory[];
  onSelectDay: () => void;
}) {
  return (
    <Card className="calendar-today-panel">
      <CardHeader className="pb-2">
        <div className="flex items-center gap-2">
          <CalendarDays className="text-primary h-4 w-4" aria-hidden="true" />
          <CardTitle className="text-sm">Campaign Today</CardTitle>
        </div>
        <button
          type="button"
          onClick={onSelectDay}
          className="hover:bg-accent mt-1 w-full rounded-md px-2 py-1.5 text-left transition-colors"
        >
          <div className="font-medium">
            {weekday}, {monthName} {dayOfMonth + 1}
          </div>
          <div className="text-muted-foreground text-xs">{yearLabel}</div>
          {seasonName ? (
            <div className="text-muted-foreground text-xs">{seasonName}</div>
          ) : null}
        </button>
      </CardHeader>
      <CardContent className="space-y-2">
        <MoonPhasesSection moonPhases={moonPhases} />
        {events.length === 0 ? (
          <p className="text-muted-foreground text-xs">No events today.</p>
        ) : (
          <ul className="space-y-1">
            {events.slice(0, 4).map(event => (
              <li key={event.id} className="flex items-center gap-2 text-xs">
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{
                    backgroundColor: getCategoryColor(
                      event.category,
                      customCategories
                    ),
                  }}
                  aria-hidden="true"
                />
                <span className="truncate">{event.title}</span>
              </li>
            ))}
            {events.length > 4 ? (
              <li className="text-muted-foreground text-xs">
                +{events.length - 4} more
              </li>
            ) : null}
          </ul>
        )}
        <Button
          variant="outline"
          size="sm"
          className="w-full"
          onClick={onSelectDay}
        >
          Open today&apos;s events
        </Button>
      </CardContent>
    </Card>
  );
}
