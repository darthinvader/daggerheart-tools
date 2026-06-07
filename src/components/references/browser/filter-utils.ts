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

/** Case-insensitive search with optional per-item text cache. */
export function filterBySearchText<T extends object>(
  items: T[],
  search: string,
  getText: (item: T) => string,
  cache?: WeakMap<T, string>
): T[] {
  if (!search) return items;
  const q = search.toLowerCase();
  return items.filter(item => {
    let text = cache?.get(item);
    if (text === undefined) {
      text = getText(item);
      cache?.set(item, text);
    }
    return text.includes(q);
  });
}
