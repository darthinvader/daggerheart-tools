import * as React from 'react';

const STORAGE_KEY = 'dh-ref-recent';
const MAX_RECENT = 8;

interface RecentItem {
  id: string;
  name: string;
  route: string;
  timestamp: number;
}

function loadRecent(): RecentItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as RecentItem[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveRecent(items: RecentItem[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Storage might be full — ignore
  }
}

/**
 * Track recently viewed reference items per route.
 */
export function useRecentItems(route: string) {
  const [recent, setRecent] = React.useState<RecentItem[]>(() =>
    typeof window === 'undefined' ? [] : loadRecent()
  );

  const recordView = React.useCallback(
    (id: string, name: string) => {
      setRecent(prev => {
        const others = prev.filter(r => !(r.route === route && r.id === id));
        const next = [
          { id, name, route, timestamp: Date.now() },
          ...others,
        ].slice(0, MAX_RECENT);
        saveRecent(next);
        return next;
      });
    },
    [route]
  );

  const routeRecent = React.useMemo(
    () => recent.filter(r => r.route === route),
    [recent, route]
  );

  return { recent: routeRecent, recordView };
}
