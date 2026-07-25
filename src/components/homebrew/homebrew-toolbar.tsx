/**
 * Homebrew Toolbar
 *
 * Canonical controlled filter toolbar for homebrew surfaces (my-homebrew
 * list, official browser, public browse). Merges the legacy FilterToolbar
 * (homebrew-list-toolbar) and FilterBarSection (official-content-browser)
 * idioms into one dumb, props-driven component: search + 0..N filter selects
 * + optional sort select + optional grid/list view toggle.
 */
import { Grid, List, Search, SortAsc, X } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';

export interface HomebrewToolbarOption {
  value: string;
  label: string;
}

export interface HomebrewToolbarSelect {
  /** Unique key for React reconciliation, e.g. 'tier'. */
  key: string;
  /** Trigger placeholder, e.g. 'Tier'. */
  label: string;
  value: string;
  options: HomebrewToolbarOption[];
  onChange: (value: string) => void;
}

interface HomebrewToolbarSort {
  value: string;
  options: HomebrewToolbarOption[];
  onChange: (value: string) => void;
}

type HomebrewToolbarViewMode = 'grid' | 'list';

interface HomebrewToolbarView {
  value: HomebrewToolbarViewMode;
  onChange: (value: HomebrewToolbarViewMode) => void;
}

export interface HomebrewToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder?: string;
  /** 0..N filter selects (tier / role / domain / type / ...). */
  selects?: HomebrewToolbarSelect[];
  /** Sort select with SortAsc icon. Omit to hide. */
  sort?: HomebrewToolbarSort;
  /** Grid/list toggle. Omit to hide. */
  view?: HomebrewToolbarView;
  className?: string;
}

const VIEW_MODES = [
  { mode: 'grid', label: 'Grid view', icon: Grid },
  { mode: 'list', label: 'List view', icon: List },
] as const;

export function HomebrewToolbar({
  search,
  onSearchChange,
  searchPlaceholder = 'Search...',
  selects = [],
  sort,
  view,
  className,
}: HomebrewToolbarProps) {
  return (
    <div className={cn('flex flex-wrap items-center gap-2', className)}>
      {/* Search */}
      <div className="relative">
        <Search
          className="text-muted-foreground absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2"
          aria-hidden
        />
        <Input
          value={search}
          onChange={e => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder}
          className="h-8 w-56 pr-7 pl-8 text-xs"
        />
        {search && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => onSearchChange('')}
            aria-label="Clear search"
            className="absolute top-1/2 right-1 size-6 -translate-y-1/2"
          >
            <X className="size-3.5" aria-hidden />
          </Button>
        )}
      </div>

      {/* Filter selects */}
      {selects.map(select => (
        <Select
          key={select.key}
          value={select.value}
          onValueChange={select.onChange}
        >
          <SelectTrigger className="h-8 w-[120px] text-xs">
            <SelectValue placeholder={select.label} />
          </SelectTrigger>
          <SelectContent>
            {select.options.map(option => (
              <SelectItem
                key={option.value}
                value={option.value}
                className="text-xs"
              >
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ))}

      {/* Sort */}
      {sort && (
        <Select value={sort.value} onValueChange={sort.onChange}>
          <SelectTrigger className="h-8 w-36 text-xs">
            <SortAsc className="mr-1.5 size-3.5" aria-hidden />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {sort.options.map(option => (
              <SelectItem
                key={option.value}
                value={option.value}
                className="text-xs"
              >
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}

      {/* View toggle */}
      {view && (
        <div className="border-border/60 flex items-center rounded-md border p-0.5">
          {VIEW_MODES.map(({ mode, label, icon: ModeIcon }) => {
            const isActive = view.value === mode;
            return (
              <Button
                key={mode}
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => view.onChange(mode)}
                aria-pressed={isActive}
                aria-label={label}
                className={cn(
                  'size-6',
                  isActive
                    ? 'bg-muted text-foreground'
                    : 'text-muted-foreground'
                )}
              >
                <ModeIcon className="size-3.5" aria-hidden />
              </Button>
            );
          })}
        </div>
      )}
    </div>
  );
}
