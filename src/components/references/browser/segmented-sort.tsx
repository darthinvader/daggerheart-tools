import { ArrowDown, ArrowUp } from 'lucide-react';
import * as React from 'react';

import { cn } from '@/lib/utils';

interface SortOption<T extends string = string> {
  value: T;
  label: string;
}

interface SegmentedSortProps<T extends string = string> {
  options: SortOption<T>[];
  value: T;
  direction: 'asc' | 'desc';
  onChange: (value: T) => void;
  onDirectionChange: (direction: 'asc' | 'desc') => void;
}

/**
 * Segmented sort control — iOS-style button group for sorting.
 *
 * Click a segment to select it, click again to toggle direction.
 * Active segment is filled; inactive are outlined.
 */
export function SegmentedSort<T extends string = string>({
  options,
  value,
  direction,
  onChange,
  onDirectionChange,
}: SegmentedSortProps<T>) {
  return (
    <div className="flex items-center gap-1.5">
      <span className="text-muted-foreground hidden text-xs sm:inline">
        Sort
      </span>
      <div className="bg-muted/60 inline-flex items-center rounded-lg p-0.5">
        {options.map(opt => {
          const isActive = value === opt.value;
          return (
            <button
              key={opt.value}
              onClick={() => {
                if (isActive) {
                  onDirectionChange(direction === 'asc' ? 'desc' : 'asc');
                } else {
                  onChange(opt.value);
                  onDirectionChange('asc');
                }
              }}
              className={cn(
                'relative flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-all',
                isActive
                  ? 'bg-background text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {opt.label}
              {isActive && (
                <span className="text-muted-foreground/70">
                  {direction === 'asc' ? (
                    <ArrowUp className="size-3" />
                  ) : (
                    <ArrowDown className="size-3" />
                  )}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
