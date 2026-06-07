import {
  buildSearchIndex,
  type SearchIndex,
  searchIndexed,
} from '@/lib/utils/search/inverted-index';

import type { GlobalSearchHit } from './types';

const indexCache = new WeakMap<object, SearchIndex<GlobalSearchHit>>();

function getIndex(hits: GlobalSearchHit[]): SearchIndex<GlobalSearchHit> {
  const cached = indexCache.get(hits);
  if (cached) return cached;

  const index = buildSearchIndex(
    hits.map(hit => ({
      id: hit.id,
      item: hit,
      text: hit.searchText,
    }))
  );
  indexCache.set(hits, index);
  return index;
}

export interface GlobalSearchResult {
  hits: GlobalSearchHit[];
  approximate: boolean;
  queryTokens: string[];
}

export function searchGlobalHits(
  hits: GlobalSearchHit[],
  query: string,
  limit = 24
): GlobalSearchResult {
  const trimmed = query.trim();
  if (!trimmed) {
    return { hits: [], approximate: false, queryTokens: [] };
  }

  const result = searchIndexed(
    getIndex(hits),
    hits,
    trimmed,
    hit => hit.searchText,
    hit => hit.id,
    0
  );

  return {
    hits: result.items.slice(0, limit),
    approximate: result.approximate,
    queryTokens: result.queryTokens,
  };
}
