import { X } from 'lucide-react';
import * as React from 'react';

import { cn } from '@/lib/utils';

export interface FilterChip {
  id: string;
  label: string;
  active: boolean;
}

interface FilterChipBarProps {
  chips: FilterChip[];
  onToggle: (chipId: string) => void;
  onClear: () => void;
  activeCount: number;
  hasSearch: boolean;
}

/**
 * Horizontal scrollable filter chip bar.
 *
 * Design:
 * - Chips are compact pills with clear active/inactive states
 * - Horizontal scroll with subtle fade indicator on right edge
 * - "Clear all" appears as a text button when filters are active
 */
export function FilterChipBar({
  chips,
  onToggle,
  onClear,
  activeCount,
  hasSearch,
}: FilterChipBarProps) {
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const [canScrollRight, setCanScrollRight] = React.useState(false);

  React.useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const check = () => {
      setCanScrollRight(el.scrollWidth > el.clientWidth + el.scrollLeft + 2);
    };

    check();
    el.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    return () => {
      el.removeEventListener('scroll', check);
      window.removeEventListener('resize', check);
    };
  }, [chips]);

  const hasActive = activeCount > 0 || hasSearch;

  return (
    <div className="relative flex items-center gap-2 px-3 py-2">
      <div
        ref={scrollRef}
        className="scrollbar-hide flex flex-1 gap-1.5 overflow-x-auto pb-0.5"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {chips.map(chip => (
          <button
            key={chip.id}
            onClick={() => onToggle(chip.id)}
            className={cn(
              'shrink-0 rounded-full px-2.5 py-1 text-xs font-medium transition-all',
              chip.active
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground'
            )}
          >
            {chip.label}
          </button>
        ))}
      </div>

      {/* Fade indicator for scrollable content */}
      {canScrollRight && (
        <div className="from-background pointer-events-none absolute top-0 right-0 bottom-0 w-8 bg-gradient-to-l to-transparent" />
      )}

      {/* Clear all button */}
      {hasActive && (
        <button
          onClick={onClear}
          className="text-muted-foreground hover:text-foreground flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors"
        >
          <X className="size-3" />
          Clear
        </button>
      )}
    </div>
  );
}
