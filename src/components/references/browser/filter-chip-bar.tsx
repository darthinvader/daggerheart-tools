import { X } from 'lucide-react';
import * as React from 'react';

import { cn } from '@/lib/utils';

import { getFilterChipTooltip, ReferenceTooltip } from './reference-tooltips';

export interface FilterChip {
  id: string;
  label: string;
  active: boolean;
  /** Optional tooltip override; otherwise inferred from chip id. */
  description?: string;
}

interface FilterChipBarProps {
  chips: FilterChip[];
  onToggle: (chipId: string) => void;
  onClear: () => void;
  activeCount: number;
  hasSearch: boolean;
}

function ChipButton({
  chip,
  onToggle,
}: {
  chip: FilterChip;
  onToggle: (id: string) => void;
}) {
  const tooltip = chip.description ?? getFilterChipTooltip(chip.id);

  const button = (
    <button
      type="button"
      aria-pressed={chip.active}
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
  );

  if (!tooltip) return button;

  return (
    <ReferenceTooltip content={tooltip} side="bottom">
      {button}
    </ReferenceTooltip>
  );
}

export function FilterChipBar({
  chips,
  onToggle,
  onClear,
  activeCount,
  hasSearch,
}: FilterChipBarProps) {
  const hasActive = activeCount > 0 || hasSearch;

  return (
    <div
      role="group"
      aria-label="Filters"
      className="flex items-start gap-2 px-3 py-2"
    >
      <div className="flex min-w-0 flex-1 flex-wrap content-start gap-1.5">
        {chips.map(chip => (
          <ChipButton key={chip.id} chip={chip} onToggle={onToggle} />
        ))}
      </div>

      {hasActive && (
        <button
          type="button"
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
