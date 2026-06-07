import { useNavigate } from '@tanstack/react-router';
import * as React from 'react';

interface UrlSyncOptions {
  routePath: string;
  searchQuery: string;
  sortBy: string;
  sortDir: 'asc' | 'desc';
  activeFilters: Set<string>;
  selectedId?: string | null;
  defaultSort?: string;
}

/**
 * Sync reference browser state (search, sort, filters, selection) to URL query params.
 */
export function useReferenceUrlSync({
  routePath,
  searchQuery,
  sortBy,
  sortDir,
  activeFilters,
  selectedId,
  defaultSort = 'name',
}: UrlSyncOptions) {
  const navigate = useNavigate();
  const searchTimerRef = React.useRef<ReturnType<typeof setTimeout>>(undefined);

  React.useEffect(() => {
    const filterStr =
      activeFilters.size > 0 ? Array.from(activeFilters).join(',') : undefined;

    void navigate({
      to: routePath,
      search: (prev: Record<string, unknown>) => ({
        ...prev,
        sort: sortBy === defaultSort ? undefined : sortBy,
        dir: sortDir === 'asc' ? undefined : sortDir,
        f: filterStr,
        id: selectedId || undefined,
      }),
      replace: true,
    });
  }, [
    sortBy,
    sortDir,
    activeFilters,
    selectedId,
    routePath,
    defaultSort,
    navigate,
  ]);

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

export function parseUrlFilters(filterStr: string | undefined): Set<string> {
  if (!filterStr) return new Set();
  return new Set(filterStr.split(',').filter(Boolean));
}
