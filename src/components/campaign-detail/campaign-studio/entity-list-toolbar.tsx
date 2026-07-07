import {
  ChevronsDownUp,
  ChevronsUpDown,
  Columns2,
  LayoutList,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { SmartTooltip } from '@/components/ui/smart-tooltip';
import { cn } from '@/lib/utils';

export type EntityListViewMode = 'list' | 'split';

export function EntityListToolbar({
  totalCount,
  visibleCount,
  expandedCount,
  onExpandAll,
  onCollapseAll,
  viewMode = 'list',
  onViewModeChange,
  showSplitToggle = false,
  className,
  children,
}: {
  totalCount: number;
  visibleCount: number;
  expandedCount: number;
  onExpandAll: () => void;
  onCollapseAll: () => void;
  viewMode?: EntityListViewMode;
  onViewModeChange?: (mode: EntityListViewMode) => void;
  showSplitToggle?: boolean;
  className?: string;
  children?: React.ReactNode;
}) {
  const allExpanded = totalCount > 0 && expandedCount >= visibleCount;

  return (
    <div
      className={cn(
        'border-border/60 bg-card/80 flex flex-col gap-2 rounded-xl border p-2 shadow-sm backdrop-blur-sm sm:flex-row sm:items-center',
        className
      )}
    >
      <div className="flex flex-wrap items-center gap-2">{children}</div>

      <div className="flex flex-1 flex-wrap items-center justify-end gap-1 sm:gap-1.5">
        <span className="text-muted-foreground mr-1 hidden text-[11px] tabular-nums sm:inline">
          {visibleCount}
          {visibleCount !== totalCount ? ` / ${totalCount}` : ''} shown
          {expandedCount > 0 ? ` · ${expandedCount} open` : ''}
        </span>

        {showSplitToggle && onViewModeChange ? (
          <>
            <SmartTooltip content="Classic stacked list">
              <Button
                type="button"
                variant={viewMode === 'list' ? 'secondary' : 'ghost'}
                size="icon"
                className="size-8"
                onClick={() => onViewModeChange('list')}
                aria-label="List view"
              >
                <LayoutList className="size-4" />
              </Button>
            </SmartTooltip>
            <SmartTooltip content="Split list + detail (desktop)">
              <Button
                type="button"
                variant={viewMode === 'split' ? 'secondary' : 'ghost'}
                size="icon"
                className="hidden size-8 md:inline-flex"
                onClick={() => onViewModeChange('split')}
                aria-label="Split view"
              >
                <Columns2 className="size-4" />
              </Button>
            </SmartTooltip>
          </>
        ) : null}

        <SmartTooltip content={allExpanded ? 'Collapse all' : 'Expand all'}>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-8 gap-1.5"
            onClick={allExpanded ? onCollapseAll : onExpandAll}
            disabled={visibleCount === 0}
          >
            {allExpanded ? (
              <>
                <ChevronsDownUp className="size-3.5" />
                <span className="hidden sm:inline">Collapse all</span>
              </>
            ) : (
              <>
                <ChevronsUpDown className="size-3.5" />
                <span className="hidden sm:inline">Expand all</span>
              </>
            )}
          </Button>
        </SmartTooltip>
      </div>
    </div>
  );
}
