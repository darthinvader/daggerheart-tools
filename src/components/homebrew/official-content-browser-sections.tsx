/**
 * Official Content Browser Section Components
 *
 * Results count line + grouped content grid. Category tabs, the filter bar,
 * and the empty state are covered by the shared HomebrewChipTabs /
 * HomebrewToolbar / GmEmptyState idioms (see official-content-browser.tsx).
 */
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

import type { OfficialItem } from './use-official-content-filter';

// ─────────────────────────────────────────────────────────────────────────────
// Results Count
// ─────────────────────────────────────────────────────────────────────────────

interface ResultsCountProps {
  Icon: React.ElementType;
  iconColor: string;
  count: number;
  label: string;
  hasActiveFilters: boolean;
}

export function ResultsCountSection({
  Icon,
  iconColor,
  count,
  label,
  hasActiveFilters,
}: ResultsCountProps) {
  return (
    <div className="flex items-center gap-1.5">
      <Icon className={cn('size-3.5', iconColor)} />
      <span className="text-muted-foreground text-xs">
        <span className="tabular-nums">{count}</span> {label}
        {hasActiveFilters ? ' matching filters' : ''}
      </span>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Grouped Content Grid
// ─────────────────────────────────────────────────────────────────────────────

interface GroupInfo {
  key: string;
  label: string;
  colorClass: string;
}

interface GroupedContentGridProps {
  orderedGroups: GroupInfo[];
  groupedItems: Map<string, OfficialItem[]>;
  onViewItem: (item: OfficialItem) => void;
  onForkItem: (item: OfficialItem) => void;
  renderCard: (
    item: OfficialItem,
    onView: () => void,
    onFork: () => void
  ) => React.ReactNode;
}

export function GroupedContentGrid({
  orderedGroups,
  groupedItems,
  onViewItem,
  onForkItem,
  renderCard,
}: GroupedContentGridProps) {
  return (
    <div className="space-y-5">
      {orderedGroups.map(group => {
        const groupItemList = groupedItems.get(group.key) ?? [];
        if (groupItemList.length === 0) return null;

        return (
          <div key={group.key} className="scroll-mt-24">
            {/* Group Header */}
            <div className="border-border/60 mb-2 flex items-center gap-2 border-b pb-1.5">
              <span className="text-sm font-semibold">{group.label}</span>
              <Badge
                variant="outline"
                className={cn(
                  'px-1.5 py-0 text-[10px] tabular-nums',
                  group.colorClass
                )}
              >
                {groupItemList.length}
              </Badge>
            </div>

            {/* Items Grid */}
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
              {groupItemList.map(item =>
                renderCard(
                  item,
                  () => onViewItem(item),
                  () => onForkItem(item)
                )
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
