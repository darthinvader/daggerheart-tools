import * as React from 'react';

import type { FilterChip, ListGroup } from '@/components/references/browser';
import {
  parseUrlFilters,
  REFERENCE_GLOSSARY,
  ReferenceBrowser,
  ReferenceTooltip,
  useReferenceUrlSync,
} from '@/components/references/browser';
import type { ComparisonItem } from '@/components/references/compare-context';
import {
  CompareDrawer,
  CompareProvider,
  CompareToggleButton,
} from '@/components/references/comparison-drawer';

export interface SortOption<T> {
  key: string;
  label: string;
  sort: (a: T, b: T) => number;
}

export interface FilterConfig<T> {
  generateChips: (items: T[], activeFilters: Set<string>) => FilterChip[];
  apply: (items: T[], search: string, activeFilters: Set<string>) => T[];
}

function sortTooltipForKey(key: string) {
  const map: Record<string, string> = {
    name: REFERENCE_GLOSSARY.sortName,
    tier: REFERENCE_GLOSSARY.sortTier,
    domain: REFERENCE_GLOSSARY.sortDomain,
    level: REFERENCE_GLOSSARY.sortLevel,
    type: 'Sort by type, then name.',
    trait: 'Sort by trait, then name.',
    role: 'Sort by combat role, then name.',
  };
  return map[key] ?? `Sort by ${key}`;
}

export interface ReferencePageConfig<T> {
  routePath: string;
  routeName: string;
  title: string;
  items: T[];
  getId: (item: T) => string;
  getName: (item: T) => string;
  sortOptions: SortOption<T>[];
  defaultSortKey: string;
  filterConfig?: FilterConfig<T>;
  groupBy: (items: T[]) => ListGroup<T>[];
  renderListItem: (ctx: {
    item: T;
    isSelected: boolean;
    onClick: () => void;
    compareButton: React.ReactNode;
  }) => React.ReactNode;
  renderDetail: (item: T) => React.ReactNode;
  detailTitle: (item: T) => React.ReactNode;
  detailSubtitle?: (item: T) => React.ReactNode;
  getCopyText?: (item: T) => string;
  getCompareItem: (item: T) => ComparisonItem<T>;
  renderComparison?: (items: ComparisonItem<T>[]) => React.ReactNode;
  compareTitle?: string;
}

interface ReferencePageProps<T> {
  config: ReferencePageConfig<T>;
  initialSearchQuery?: string;
  initialSortBy?: string;
  initialSortDir?: 'asc' | 'desc';
  initialFilters?: string;
  initialSelectedId?: string;
}

/**
 * Unified reference page component.
 *
 * Encapsulates ALL common logic: state management, URL sync, filtering,
 * sorting, grouping, compare support, and responsive list/detail layout.
 */
export function ReferencePage<T>({
  config,
  initialSearchQuery = '',
  initialSortBy,
  initialSortDir,
  initialFilters,
  initialSelectedId,
}: ReferencePageProps<T>) {
  const {
    routePath,
    routeName,
    title,
    items,
    getId,
    getName,
    sortOptions,
    defaultSortKey,
    filterConfig,
    groupBy,
    renderListItem,
    renderDetail,
    detailTitle,
    detailSubtitle,
    getCopyText,
    getCompareItem,
    renderComparison,
    compareTitle,
  } = config;

  const [searchQuery, setSearchQuery] = React.useState(
    initialSearchQuery ?? ''
  );
  const deferredQuery = React.useDeferredValue(searchQuery);

  const [sortBy, setSortBy] = React.useState(
    initialSortBy && sortOptions.some(o => o.key === initialSortBy)
      ? initialSortBy
      : defaultSortKey
  );
  const [sortDir, setSortDir] = React.useState<'asc' | 'desc'>(
    initialSortDir ?? 'asc'
  );

  const [activeFilters, setActiveFilters] = React.useState<Set<string>>(() =>
    parseUrlFilters(initialFilters)
  );
  const [selectedId, setSelectedId] = React.useState<string | null>(
    initialSelectedId ?? null
  );

  const sorter = React.useMemo(
    () => sortOptions.find(o => o.key === sortBy)?.sort,
    [sortOptions, sortBy]
  );

  const filteredItems = React.useMemo(() => {
    let result = [...items];
    if (filterConfig) {
      result = filterConfig.apply(result, deferredQuery, activeFilters);
    } else if (deferredQuery) {
      const q = deferredQuery.toLowerCase();
      result = result.filter(item => getName(item).toLowerCase().includes(q));
    }
    if (sorter) {
      result.sort(sorter);
    }
    return sortDir === 'asc' ? result : result.reverse();
  }, [
    items,
    deferredQuery,
    activeFilters,
    filterConfig,
    sorter,
    sortDir,
    getName,
  ]);

  const listGroups = React.useMemo(
    () => groupBy(filteredItems),
    [filteredItems, groupBy]
  );

  const flatItems = React.useMemo(
    () => listGroups.flatMap(g => g.items),
    [listGroups]
  );

  const filterChips = React.useMemo(
    () =>
      filterConfig ? filterConfig.generateChips(items, activeFilters) : [],
    [filterConfig, items, activeFilters]
  );

  useReferenceUrlSync({
    routePath,
    searchQuery,
    sortBy,
    sortDir,
    activeFilters,
    selectedId,
    defaultSort: defaultSortKey,
  });

  const handleSort = React.useCallback(
    (key: string) => {
      if (sortBy === key) {
        setSortDir(d => (d === 'asc' ? 'desc' : 'asc'));
      } else {
        setSortBy(key);
        setSortDir('asc');
      }
    },
    [sortBy]
  );

  const handleFilterToggle = React.useCallback((chipId: string) => {
    setActiveFilters(prev => {
      const next = new Set(prev);
      if (next.has(chipId)) next.delete(chipId);
      else next.add(chipId);
      return next;
    });
  }, []);

  const handleClearFilters = React.useCallback(() => {
    setActiveFilters(new Set());
  }, []);

  const sortHeader = React.useMemo(
    () => (
      <div className="flex flex-wrap items-center gap-2">
        <ReferenceTooltip content="Change how the list is ordered">
          <span className="text-muted-foreground cursor-help text-xs">
            Sort:
          </span>
        </ReferenceTooltip>
        {sortOptions.map(opt => (
          <ReferenceTooltip
            key={opt.key}
            content={sortTooltipForKey(opt.key)}
            side="bottom"
          >
            <button
              onClick={() => handleSort(opt.key)}
              className={`rounded px-2 py-0.5 text-xs font-medium transition-colors ${
                sortBy === opt.key
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-muted'
              }`}
            >
              {opt.label}
              {sortBy === opt.key && (sortDir === 'asc' ? ' ↑' : ' ↓')}
            </button>
          </ReferenceTooltip>
        ))}
      </div>
    ),
    [sortOptions, sortBy, sortDir, handleSort]
  );

  return (
    <CompareProvider maxItems={4}>
      <ReferenceBrowser
        listHeader={sortHeader}
        items={flatItems}
        groups={listGroups}
        getItemId={getId}
        getItemName={getName}
        routeName={routeName}
        initialSelectedId={selectedId}
        onSelectionChange={setSelectedId}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        renderListItem={(item, isSelected, onClick) =>
          renderListItem({
            item,
            isSelected,
            onClick,
            compareButton: (
              <CompareToggleButton
                item={getCompareItem(item)}
                size="icon"
                className="size-7"
              />
            ),
          })
        }
        renderDetail={renderDetail}
        renderDetailCopyText={getCopyText}
        filterChips={filterChips}
        onFilterToggle={handleFilterToggle}
        onClearFilters={handleClearFilters}
        title={title}
        itemCount={filteredItems.length}
        totalCount={items.length}
        detailTitle={detailTitle}
        detailSubtitle={detailSubtitle}
      />
      {renderComparison && (
        <CompareDrawer
          title={compareTitle ?? 'Compare Items'}
          renderComparison={renderComparison}
        />
      )}
    </CompareProvider>
  );
}
