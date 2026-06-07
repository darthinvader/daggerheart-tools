import {
  buildSearchIndex,
  type IndexedSearchResult,
  type SearchIndex,
  searchIndexed,
} from '@/lib/utils/search/inverted-index';

import type { FilterChip } from './filter-chip-bar';

/** Parse `prefix:value` filter chip ids into sets keyed by prefix. */
export function parseFilterChips<const P extends string>(
  activeFilters: Set<string>,
  prefixes: readonly P[]
): Record<P, Set<string>> {
  const result = Object.fromEntries(
    prefixes.map(prefix => [prefix, new Set<string>()])
  ) as Record<P, Set<string>>;

  for (const id of activeFilters) {
    const colon = id.indexOf(':');
    if (colon === -1) continue;
    const type = id.slice(0, colon) as P;
    const value = id.slice(colon + 1);
    if (prefixes.includes(type)) {
      result[type].add(value);
    }
  }

  return result;
}

/** True when no filters of this dimension are active, or value is included. */
export function matchesFilterSet(active: Set<string>, value: string): boolean {
  return active.size === 0 || active.has(value);
}

export function buildTierFilterChips(
  tiers: readonly string[],
  activeFilters: Set<string>,
  prefix = 'tier'
): FilterChip[] {
  return tiers.map(tier => ({
    id: `${prefix}:${tier}`,
    label: `Tier ${tier}`,
    active: activeFilters.has(`${prefix}:${tier}`),
  }));
}

export type SearchFilterResult<T> = IndexedSearchResult<T>;

const searchIndexCache = new WeakMap<
  object,
  { index: SearchIndex<unknown>; size: number }
>();

function getCachedSearchIndex<T>(
  items: T[],
  getText: (item: T) => string,
  getId: (item: T) => string
): SearchIndex<T> {
  const cached = searchIndexCache.get(items);
  if (cached && cached.size === items.length) {
    return cached.index as SearchIndex<T>;
  }

  const index = buildSearchIndex(
    items.map(item => ({
      id: getId(item),
      item,
      text: getText(item),
    }))
  );
  searchIndexCache.set(items, { index, size: items.length });
  return index;
}

export interface SearchFilterOptions<T> {
  /** When 0, return no items if nothing matches (browser default). Hub pages use a positive limit. */
  fallbackLimit?: number;
  /** Display name used for relevance scoring (title matches rank above body-only hits). */
  getTitle?: (item: T) => string;
}

/**
 * Stop-word aware, inverted-index search with fuzzy fallback.
 * Rebuilds the index when the items array reference or length changes.
 */
export function searchFilterItems<T>(
  items: T[],
  search: string,
  getText: (item: T) => string,
  getId: (item: T) => string,
  options: SearchFilterOptions<T> = {}
): SearchFilterResult<T> {
  const fallbackLimit = options.fallbackLimit ?? 0;
  if (!search.trim()) {
    return { items, approximate: false, queryTokens: [] };
  }

  const index = getCachedSearchIndex(items, getText, getId);
  return searchIndexed(
    index,
    items,
    search,
    getText,
    getId,
    fallbackLimit,
    options.getTitle
  );
}

function syntheticGetId<T>(items: T[]): (item: T) => string {
  const map = new Map<T, string>();
  items.forEach((item, index) => {
    map.set(item, `idx-${index}`);
  });
  return item => map.get(item) ?? String(item);
}

/** Indexed search with optional per-item text cache. No arbitrary fallback hits. */
export function filterBySearchText<T extends object>(
  items: T[],
  search: string,
  getText: (item: T) => string,
  cache?: WeakMap<T, string>,
  getId?: (item: T) => string,
  getTitle?: (item: T) => string
): T[] {
  if (!search.trim()) return items;

  const getTextCached = cache
    ? (item: T) => {
        let text = cache.get(item);
        if (text === undefined) {
          text = getText(item);
          cache.set(item, text);
        }
        return text;
      }
    : getText;

  const resolveId = getId ?? syntheticGetId(items);

  return searchFilterItems(items, search, getTextCached, resolveId, {
    fallbackLimit: 0,
    getTitle,
  }).items;
}
