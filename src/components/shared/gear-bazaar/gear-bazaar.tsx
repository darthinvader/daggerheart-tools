import { Check } from 'lucide-react';
import type { ReactNode } from 'react';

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

interface GearBazaarRowProps {
  id: string;
  name: string;
  stripeClass: string;
  icon: ReactNode;
  meta: ReactNode;
  snippet?: string;
  selected?: boolean;
  onClick: () => void;
  rightContent?: ReactNode;
  dense?: boolean;
}

export function GearBazaarRow({
  id,
  name,
  stripeClass,
  icon,
  meta,
  snippet,
  selected = false,
  onClick,
  rightContent,
  dense,
}: GearBazaarRowProps) {
  return (
    <div
      role="option"
      aria-selected={selected}
      data-item-id={id}
      tabIndex={0}
      className={cn('gear-bazaar-row', selected && 'gear-bazaar-row-selected')}
      onClick={onClick}
      onKeyDown={event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onClick();
        }
      }}
    >
      <span className={cn('gear-bazaar-row-stripe', stripeClass)} aria-hidden />
      <span className="gear-bazaar-row-icon">{icon}</span>
      <div className="gear-bazaar-row-body">
        <div className="gear-bazaar-row-title-line">
          <span className="gear-bazaar-row-title">{name}</span>
        </div>
        <div className="gear-bazaar-row-meta">{meta}</div>
        {!dense && snippet ? (
          <p className="gear-bazaar-row-snippet">{snippet}</p>
        ) : null}
      </div>
      <div className="gear-bazaar-row-side">
        {selected ? (
          <span className="gear-bazaar-row-check" aria-hidden>
            <Check className="size-3.5" />
          </span>
        ) : null}
        {rightContent}
      </div>
    </div>
  );
}
