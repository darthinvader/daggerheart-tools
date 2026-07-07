import { ArrowDownAZ, ArrowUpAZ, Search } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

import { getComplexityLabel } from './campaign-labels';

interface CampaignSearchBarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  complexityFilter: string | null;
  onComplexityFilterChange: (value: string | null) => void;
  sortOrder: 'asc' | 'desc';
  onSortOrderToggle: () => void;
}

export function CampaignSearchBar({
  searchQuery,
  onSearchChange,
  complexityFilter,
  onComplexityFilterChange,
  sortOrder,
  onSortOrderToggle,
}: CampaignSearchBarProps) {
  const activeFiltersCount = complexityFilter ? 1 : 0;

  return (
    <div className="gm-tools-panel__filter mb-6 space-y-3 p-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
          <Input
            placeholder="Search campaigns by name, pitch, or theme..."
            value={searchQuery}
            onChange={e => onSearchChange(e.target.value)}
            className="pl-10"
            aria-label="Search campaigns"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="text-muted-foreground hover:text-foreground absolute top-1/2 right-3 -translate-y-1/2 text-xs"
              aria-label="Clear search"
            >
              Clear
            </button>
          ) : null}
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={onSortOrderToggle}
            title={sortOrder === 'asc' ? 'Sort A→Z' : 'Sort Z→A'}
            aria-label={sortOrder === 'asc' ? 'Sort A to Z' : 'Sort Z to A'}
            className="shrink-0"
          >
            {sortOrder === 'asc' ? (
              <ArrowDownAZ className="size-4" />
            ) : (
              <ArrowUpAZ className="size-4" />
            )}
          </Button>
        </div>
      </div>

      {/* Filter chips */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-muted-foreground text-xs font-medium">
          Filter by complexity:
        </span>
        {(['1', '2', '3', '4'] as const).map(level => {
          const { label, color } = getComplexityLabel(level);
          const isActive = complexityFilter === level;
          return (
            <button
              key={level}
              type="button"
              onClick={() => onComplexityFilterChange(isActive ? null : level)}
              className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium transition-all ${
                isActive
                  ? `${color} ring-1 ring-current`
                  : 'bg-muted text-muted-foreground hover:bg-accent hover:text-accent-foreground'
              }`}
            >
              {isActive && (
                <span className="mr-1.5 inline-block size-1.5 rounded-full bg-current" />
              )}
              {label}
            </button>
          );
        })}
        {activeFiltersCount > 0 && (
          <button
            type="button"
            onClick={() => onComplexityFilterChange(null)}
            className="text-muted-foreground hover:text-foreground text-xs underline underline-offset-2"
          >
            Reset
          </button>
        )}
      </div>
    </div>
  );
}
