import * as React from 'react';

import type { ComparisonItem } from '@/components/references/compare-context';
import {
  CompareDrawer,
  CompareProvider,
  CompareToggleButton,
} from '@/components/references/comparison-drawer';
import type { ListGroup } from './compact-list';
import type { FilterChip } from './filter-chip-bar';
import { searchFilterItems } from './filter-utils';
import { ReferenceBrowser } from './reference-browser';
import { REFERENCE_GLOSSARY } from './reference-tooltips';
import { parseUrlFilters, useReferenceUrlSync } from './use-reference-url-sync';

interface SortOption<T> {
  key: string;
  label: string;
  sort: (a: T, b: T) => number;
}

interface FilterConfig<T> {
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
  /** Rich text for indexed search; defaults to item name. */
  getSearchText?: (item: T) => string;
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
  detailMeta?: (item: T) => React.ReactNode;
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

interface UseReferenceFilteringInput<T> {
  items: T[];
  deferredQuery: string;
  activeFilters: Set<string>;
  filterConfig?: FilterConfig<T>;
  sortOptions: SortOption<T>[];
  sortBy: string;
  sortDir: 'asc' | 'desc';
  getId: (item: T) => string;
  getName: (item: T) => string;
  getSearchText?: (item: T) => string;
  groupBy: (items: T[]) => ListGroup<T>[];
}

function useReferenceFiltering<T>({
  items,
  deferredQuery,
  activeFilters,
  filterConfig,
  sortOptions,
  sortBy,
  sortDir,
  getId,
  getName,
  getSearchText,
  groupBy,
}: UseReferenceFilteringInput<T>) {
  const sorter = React.useMemo(
    () => sortOptions.find(o => o.key === sortBy)?.sort,
    [sortOptions, sortBy]
  );

  const resolveSearchText = React.useCallback(
    (item: T) => getSearchText?.(item) ?? getName(item).toLowerCase(),
    [getSearchText, getName]
  );

  const searchMeta = React.useMemo(() => {
    if (!deferredQuery.trim()) {
      return { queryTokens: [] as string[], approximate: false };
    }
    const pool = filterConfig
      ? filterConfig.apply(items, '', activeFilters)
      : items;
    const result = searchFilterItems(
      pool,
      deferredQuery,
      resolveSearchText,
      getId,
      { getTitle: item => getName(item).toLowerCase() }
    );
    return {
      queryTokens: result.queryTokens,
      approximate: result.approximate,
    };
  }, [
    deferredQuery,
    items,
    activeFilters,
    filterConfig,
    resolveSearchText,
    getId,
  ]);

  const filteredItems = React.useMemo(() => {
    let result = items;
    if (filterConfig) {
      result = filterConfig.apply(items, deferredQuery, activeFilters);
    } else if (deferredQuery) {
      result = searchFilterItems(
        items,
        deferredQuery,
        resolveSearchText,
        getId,
        { getTitle: item => getName(item).toLowerCase() }
      ).items;
    }
    if (!sorter) return result;
    const sorted = [...result].sort(sorter);
    return sortDir === 'asc' ? sorted : sorted.reverse();
  }, [
    items,
    deferredQuery,
    activeFilters,
    filterConfig,
    sorter,
    sortDir,
    resolveSearchText,
    getId,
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

  return { searchMeta, filteredItems, listGroups, flatItems, filterChips };
}

interface SortHeaderProps<T> {
  sortOptions: SortOption<T>[];
  sortBy: string;
  sortDir: 'asc' | 'desc';
  onSort: (key: string) => void;
}

function SortHeader<T>({
  sortOptions,
  sortBy,
  sortDir,
  onSort,
}: SortHeaderProps<T>) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-muted-foreground text-xs">Sort:</span>
      {sortOptions.map(opt => (
        <button
          key={opt.key}
          type="button"
          title={sortTooltipForKey(opt.key)}
          onClick={() => onSort(opt.key)}
          className={`rounded px-2 py-0.5 text-xs font-medium transition-colors ${
            sortBy === opt.key
              ? 'bg-primary text-primary-foreground'
              : 'text-muted-foreground hover:bg-muted'
          }`}
        >
          {opt.label}
          {sortBy === opt.key && (sortDir === 'asc' ? ' ↑' : ' ↓')}
        </button>
      ))}
    </div>
  );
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
    getSearchText,
    sortOptions,
    defaultSortKey,
    filterConfig,
    groupBy,
    renderListItem,
    renderDetail,
    detailTitle,
    detailSubtitle,
    detailMeta,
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

  const { searchMeta, filteredItems, listGroups, flatItems, filterChips } =
    useReferenceFiltering({
      items,
      deferredQuery,
      activeFilters,
      filterConfig,
      sortOptions,
      sortBy,
      sortDir,
      getId,
      getName,
      getSearchText,
      groupBy,
    });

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
      <SortHeader
        sortOptions={sortOptions}
        sortBy={sortBy}
        sortDir={sortDir}
        onSort={handleSort}
      />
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
        searchQueryTokens={searchMeta.queryTokens}
        searchApproximate={searchMeta.approximate}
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
        detailMeta={detailMeta}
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
