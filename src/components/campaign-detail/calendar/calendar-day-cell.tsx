import { memo } from 'react';

import { Badge } from '@/components/ui/badge';

import type { MoonPhaseInfo } from '../use-calendar-state';
import { MoonPhaseIcon } from './moon-phase-icon';

interface CalendarDayCellProps {
  dayIndex: number;
  dayOfMonth: number;
  eventCount: number;
  eventDotColors: string[];
  moonPhases: MoonPhaseInfo[];
  isSelected: boolean;
  isToday: boolean;
  tabIndex: number;
  onSelect: (dayIndex: number) => void;
}

export const CalendarDayCell = memo(function CalendarDayCell({
  dayIndex,
  dayOfMonth,
  eventCount,
  eventDotColors,
  moonPhases,
  isSelected,
  isToday,
  tabIndex,
  onSelect,
}: CalendarDayCellProps) {
  return (
    <td role="gridcell">
      <button
        type="button"
        tabIndex={tabIndex}
        onClick={() => onSelect(dayIndex)}
        onKeyDown={e => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelect(dayIndex);
          }
        }}
        aria-current={isToday ? 'date' : undefined}
        aria-selected={isSelected}
        className={[
          'flex h-14 w-full min-w-11 flex-col items-center justify-center rounded-md text-sm transition-colors',
          'hover:bg-accent hover:text-accent-foreground',
          'focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none',
          isToday && 'ring-primary bg-primary/5 ring-2',
          isSelected &&
            'bg-primary text-primary-foreground hover:bg-primary/90',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <span className="font-medium">{dayOfMonth + 1}</span>
        <span className="flex min-h-3 items-center gap-0.5">
          {eventDotColors.length > 0 ? (
            eventDotColors.map((color, i) => (
              <span
                key={`${color}-${i}`}
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: color }}
                aria-hidden="true"
              />
            ))
          ) : eventCount > 0 ? (
            <Badge variant="secondary" className="h-3 px-1 text-[9px]">
              {eventCount}
            </Badge>
          ) : null}
          {moonPhases.map(mp => (
            <MoonPhaseIcon
              key={mp.name}
              phase={mp.phase}
              moonName={mp.name}
              phaseName={mp.phaseName}
              illumination={mp.illumination}
              size={10}
            />
          ))}
        </span>
      </button>
    </td>
  );
});
