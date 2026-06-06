import * as React from 'react';

export interface FilterChip {
  id: string;
  label: string;
  active: boolean;
}

interface UseBrowserFilterOptions {
  filterChips?: FilterChip[];
  onFilterToggle?: (chipId: string) => void;
  onClearFilters?: () => void;
}

/**
 * Hook for managing search query and filter chip state in a browser.
 *
 * Combines text search with toggleable filter chips.
 */
export function useBrowserFilter({
  filterChips,
  onFilterToggle,
  onClearFilters,
}: UseBrowserFilterOptions) {
  const [searchQuery, setSearchQuery] = React.useState('');
  const deferredQuery = React.useDeferredValue(searchQuery);

  const activeFilterCount = React.useMemo(
    () => filterChips?.filter(c => c.active).length ?? 0,
    [filterChips]
  );

  const hasActiveFilters = activeFilterCount > 0 || deferredQuery.length > 0;

  const clearAll = React.useCallback(() => {
    setSearchQuery('');
    onClearFilters?.();
  }, [onClearFilters]);

  return {
    searchQuery,
    setSearchQuery,
    deferredQuery,
    filterChips,
    onFilterToggle,
    activeFilterCount,
    hasActiveFilters,
    clearAll,
  };
}
