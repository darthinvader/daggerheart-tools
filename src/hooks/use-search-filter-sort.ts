/**
 * Shared search/filter/sort hook for list pages.
 * Eliminates duplicated useState + useMemo patterns across routes.
 */
import { useCallback, useMemo, useState } from 'react';

interface UseSearchFilterSortOptions<T> {
  /** The full list of items to filter/sort */
  items: T[];
  /** Function to extract searchable text from an item */
  getSearchText: (item: T) => string;
  /** Default sort direction */
  defaultSortDirection?: 'asc' | 'desc';
  /** Sorting comparator (default: localeCompare by name) */
  sortCompare?: (a: T, b: T) => number;
  /** Max items to return (for pagination; 0 = unlimited) */
  limit?: number;
}

interface UseSearchFilterSortResult<T> {
  /** Filtered and sorted items */
  results: T[];
  /** Current search query */
  searchQuery: string;
  /** Set search query */
  setSearchQuery: (value: string) => void;
  /** Active filter keys */
  activeFilters: string[];
  /** Toggle a filter on/off */
  toggleFilter: (key: string) => void;
  /** Clear all filters */
  clearFilters: () => void;
  /** Current sort direction */
  sortDirection: 'asc' | 'desc';
  /** Toggle sort direction */
  toggleSort: () => void;
  /** Whether results are being filtered */
  isFiltered: boolean;
}

/**
 * Generic search/filter/sort logic for list pages.
 * Reduces ~30 lines of repeated useState + useMemo per list page.
 */
export function useSearchFilterSort<T>({
  items,
  getSearchText,
  defaultSortDirection = 'asc',
  sortCompare,
  limit = 0,
}: UseSearchFilterSortOptions<T>): UseSearchFilterSortResult<T> {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilters, setActiveFilters] = useState<string[]>([]);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>(
    defaultSortDirection
  );

  const toggleFilter = useCallback((key: string) => {
    setActiveFilters(prev =>
      prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]
    );
  }, []);

  const clearFilters = useCallback(() => {
    setSearchQuery('');
    setActiveFilters([]);
  }, []);

  const toggleSort = useCallback(
    () => setSortDirection(prev => (prev === 'asc' ? 'desc' : 'asc')),
    []
  );

  const results = useMemo(() => {
    let result = items;

    // Text search
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(item =>
        getSearchText(item).toLowerCase().includes(query)
      );
    }

    // Sorting
    const cmp =
      sortCompare ??
      ((a: T, b: T) =>
        String(getSearchText(a)).localeCompare(String(getSearchText(b))));
    result = [...result].sort((a, b) => {
      const comparison = cmp(a, b);
      return sortDirection === 'asc' ? comparison : -comparison;
    });

    // Limit
    if (limit > 0) {
      result = result.slice(0, limit);
    }

    return result;
  }, [
    items,
    searchQuery,
    activeFilters,
    sortDirection,
    getSearchText,
    sortCompare,
    limit,
  ]);

  const isFiltered = searchQuery.trim().length > 0 || activeFilters.length > 0;

  return {
    results,
    searchQuery,
    setSearchQuery,
    activeFilters,
    toggleFilter,
    clearFilters,
    sortDirection,
    toggleSort,
    isFiltered,
  };
}
