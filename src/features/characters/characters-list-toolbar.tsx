import {
  ArrowDownAZ,
  ArrowUpAZ,
  Clock,
  LayoutGrid,
  List,
  Search,
  SlidersHorizontal,
  TrendingUp,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { cn } from '@/lib/utils';
import { getClassVisualConfig } from '@/lib/utils/class-visual-config';

import type {
  CharacterSortDir,
  CharacterSortKey,
  CharacterViewMode,
} from './character-list-utils';

interface CharactersListToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  sortKey: CharacterSortKey;
  sortDir: CharacterSortDir;
  onSortKeyChange: (key: CharacterSortKey) => void;
  onSortDirToggle: () => void;
  viewMode: CharacterViewMode;
  onViewModeChange: (mode: CharacterViewMode) => void;
  classFilter: string | null;
  onClassFilterChange: (value: string | null) => void;
  availableClasses: string[];
  resultCount: number;
  totalCount: number;
}

const SORT_OPTIONS: {
  key: CharacterSortKey;
  label: string;
  icon: typeof Clock;
}[] = [
  { key: 'recent', label: 'Recent', icon: Clock },
  { key: 'name', label: 'Name', icon: ArrowDownAZ },
  { key: 'level', label: 'Level', icon: TrendingUp },
];

export function CharactersListToolbar({
  search,
  onSearchChange,
  sortKey,
  sortDir,
  onSortKeyChange,
  onSortDirToggle,
  viewMode,
  onViewModeChange,
  classFilter,
  onClassFilterChange,
  availableClasses,
  resultCount,
  totalCount,
}: CharactersListToolbarProps) {
  const hasFilters = Boolean(search.trim() || classFilter);
  const showClassFilters = availableClasses.length > 1;
  const sortLabel =
    SORT_OPTIONS.find(option => option.key === sortKey)?.label ?? 'Recent';

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <div className="relative min-w-0 flex-1">
          <Search className="text-muted-foreground/70 absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2" />
          <Input
            value={search}
            onChange={e => onSearchChange(e.target.value)}
            placeholder="Search…"
            className="h-8 pl-8 text-sm"
          />
        </div>

        <Select
          value={sortKey}
          onValueChange={value => onSortKeyChange(value as CharacterSortKey)}
        >
          <SelectTrigger
            className="h-8 w-[7.5rem] shrink-0 gap-1 px-2 text-xs sm:w-28"
            aria-label="Sort characters"
          >
            <SlidersHorizontal className="size-3.5 shrink-0 opacity-60" />
            <SelectValue>{sortLabel}</SelectValue>
          </SelectTrigger>
          <SelectContent align="end">
            {SORT_OPTIONS.map(option => (
              <SelectItem key={option.key} value={option.key}>
                <span className="inline-flex items-center gap-2">
                  <option.icon className="size-3.5" />
                  {option.label}
                </span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {sortKey !== 'recent' && (
          <Button
            variant="outline"
            size="icon"
            className="size-8 shrink-0"
            onClick={onSortDirToggle}
            title={sortDir === 'asc' ? 'Ascending' : 'Descending'}
          >
            {sortDir === 'asc' ? (
              <ArrowDownAZ className="size-3.5" />
            ) : (
              <ArrowUpAZ className="size-3.5" />
            )}
          </Button>
        )}

        <ToggleGroup
          type="single"
          value={viewMode}
          onValueChange={value => {
            if (value) onViewModeChange(value as CharacterViewMode);
          }}
          variant="outline"
          size="sm"
          spacing={0}
          className="shrink-0"
        >
          <ToggleGroupItem
            value="grid"
            aria-label="Grid view"
            className="size-8 px-0"
          >
            <LayoutGrid className="size-3.5" />
          </ToggleGroupItem>
          <ToggleGroupItem
            value="list"
            aria-label="List view"
            className="size-8 px-0"
          >
            <List className="size-3.5" />
          </ToggleGroupItem>
        </ToggleGroup>
      </div>

      {showClassFilters && (
        <div className="-mx-1 flex scrollbar-none gap-1.5 overflow-x-auto px-1 pb-0.5">
          {availableClasses.map(className => {
            const config = getClassVisualConfig(className);
            const isActive =
              classFilter?.toLowerCase() === className.toLowerCase();
            return (
              <button
                key={className}
                type="button"
                onClick={() =>
                  onClassFilterChange(isActive ? null : className.toLowerCase())
                }
                className={cn(
                  'inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-colors',
                  isActive
                    ? cn(config.bg, config.text, 'ring-1 ring-current')
                    : 'bg-muted/70 text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                )}
              >
                <config.icon className="size-3" />
                {className}
              </button>
            );
          })}
          {classFilter && (
            <button
              type="button"
              onClick={() => onClassFilterChange(null)}
              className="text-muted-foreground shrink-0 px-1 text-[11px] underline underline-offset-2"
            >
              Clear
            </button>
          )}
        </div>
      )}

      {hasFilters && (
        <p className="text-muted-foreground text-[11px]">
          {resultCount} of {totalCount} shown
        </p>
      )}
    </div>
  );
}
