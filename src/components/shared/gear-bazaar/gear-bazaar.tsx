import type { FilterChip } from '@/components/references/browser/filter-chip-bar';
import { cn } from '@/lib/utils';

import { GearBazaarSearchField } from './gear-bazaar-catalog-parts';

interface GearBazaarQueryBarProps {
  search: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder: string;
  chips: FilterChip[];
  onToggleChip: (chipId: string) => void;
  onClear: () => void;
  activeCount: number;
  resultCount: number;
}

export function GearBazaarQueryBar({
  search,
  onSearchChange,
  searchPlaceholder,
  chips,
  onToggleChip,
  onClear,
  activeCount,
  resultCount,
}: GearBazaarQueryBarProps) {
  const hasActive = activeCount > 0 || search.trim().length > 0;

  return (
    <div className="gear-bazaar-query" role="search">
      <div className="gear-bazaar-query-top">
        <GearBazaarSearchField
          value={search}
          onChange={onSearchChange}
          placeholder={searchPlaceholder}
          aria-label={searchPlaceholder}
        />

        {hasActive ? (
          <button
            type="button"
            className="gear-bazaar-query-clear"
            onClick={onClear}
          >
            Clear
          </button>
        ) : null}

        <span className="gear-bazaar-query-count" aria-live="polite">
          {resultCount}
        </span>
      </div>

      {chips.length > 0 ? (
        <div
          className="gear-bazaar-filters-wrap"
          role="group"
          aria-label="Filters"
        >
          {chips.map(chip => (
            <button
              key={chip.id}
              type="button"
              aria-pressed={chip.active}
              title={chip.description ?? chip.label}
              className={cn(
                'gear-bazaar-chip',
                chip.active && 'gear-bazaar-chip-on'
              )}
              onClick={() => onToggleChip(chip.id)}
            >
              {chip.label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
