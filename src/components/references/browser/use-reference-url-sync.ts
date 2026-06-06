import { useNavigate } from '@tanstack/react-router';
import * as React from 'react';

interface UrlSyncOptions {
  routePath: string;
  searchQuery: string;
  sortBy: string;
  sortDir: 'asc' | 'desc';
  activeFilters: Set<string>;
  defaultSort?: string;
}

/**
 * Sync reference browser state (search, sort, filters) to URL query params.
 *
 * URL schema:
 * - `q` — search query
 * - `sort` — sort key
 * - `dir` — 'asc' or 'desc'
 * - `f` — comma-separated active filter IDs
 *
 * Call this in a useEffect to sync state changes to the URL.
 */
export function useReferenceUrlSync({
  routePath,
  searchQuery,
  sortBy,
  sortDir,
  activeFilters,
  defaultSort = 'name',
}: UrlSyncOptions) {
  const navigate = useNavigate();

  const searchTimerRef = React.useRef<ReturnType<typeof setTimeout>>(undefined);

  // Sync sort + filters immediately
  React.useEffect(() => {
    const filterStr =
      activeFilters.size > 0 ? Array.from(activeFilters).join(',') : undefined;

    void navigate({
      to: routePath,
      search: {
        sort: sortBy === defaultSort ? undefined : sortBy,
        dir: sortDir === 'asc' ? undefined : sortDir,
        f: filterStr,
      } as Record<string, unknown>,
      replace: true,
    });
  }, [sortBy, sortDir, activeFilters, routePath, defaultSort, navigate]);

  // Sync search with debounce
  React.useEffect(() => {
    clearTimeout(searchTimerRef.current);
    searchTimerRef.current = setTimeout(() => {
      void navigate({
        to: routePath,
        search: (prev: Record<string, unknown>) => ({
          ...prev,
          q: searchQuery || undefined,
        }),
        replace: true,
      });
    }, 300);
    return () => clearTimeout(searchTimerRef.current);
  }, [searchQuery, routePath, navigate]);
}

/**
 * Parse filter string from URL into a Set of active filter IDs.
 */
export function parseUrlFilters(filterStr: string | undefined): Set<string> {
  if (!filterStr) return new Set();
  return new Set(filterStr.split(',').filter(Boolean));
}
