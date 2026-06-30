import { matchSorter, rankings } from 'match-sorter';
import {
  buildSearchIndex,
  gatherIndexedCandidates,
  type SearchIndex,
  searchIndexed,
} from '@/lib/utils/search/inverted-index';
import {
  cleanedQueryPhrase,
  meaningfulQueryTokens,
} from '@/lib/utils/search/tokenize';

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

const EMPTY_RESULT: GlobalSearchResult = {
  hits: [],
  approximate: false,
  queryTokens: [],
};

const hitText = (hit: GlobalSearchHit) => hit.searchText;
const hitTitle = (hit: GlobalSearchHit) => hit.title;
const hitId = (hit: GlobalSearchHit) => hit.id;

function dedupeHits(hits: GlobalSearchHit[]): GlobalSearchHit[] {
  const seen = new Set<string>();
  const merged: GlobalSearchHit[] = [];

  for (const hit of hits) {
    if (seen.has(hit.id)) continue;
    seen.add(hit.id);
    merged.push(hit);
  }

  return merged;
}

function gatherPool(hits: GlobalSearchHit[], query: string): GlobalSearchHit[] {
  if (!hits.length) return [];
  return gatherIndexedCandidates(getIndex(hits), hits, query, hitText, hitId);
}

export interface GlobalSearchPools {
  static: GlobalSearchHit[];
  reference: GlobalSearchHit[];
  user: GlobalSearchHit[];
}

/**
 * Search stable pools separately so indexes are not rebuilt when one segment
 * changes (e.g. SRD load or user data refresh).
 */
export function searchGlobalPools(
  pools: GlobalSearchPools,
  query: string,
  supplementalHits: GlobalSearchHit[] = [],
  limit = 24
): GlobalSearchResult {
  const trimmed = query.trim();
  if (!trimmed) return EMPTY_RESULT;

  let candidates = dedupeHits([
    ...supplementalHits,
    ...gatherPool(pools.static, trimmed),
    ...gatherPool(pools.reference, trimmed),
    ...gatherPool(pools.user, trimmed),
  ]);

  let forceApproximate = false;

  if (candidates.length === 0) {
    const fuzzyPool = (hits: GlobalSearchHit[]) =>
      hits.length
        ? searchIndexed(
            getIndex(hits),
            hits,
            trimmed,
            hitText,
            hitId,
            0,
            hitTitle
          ).items
        : [];

    candidates = dedupeHits([
      ...fuzzyPool(pools.static),
      ...fuzzyPool(pools.reference),
      ...fuzzyPool(pools.user),
    ]);
    forceApproximate = true;
  }

  const queryTokens = meaningfulQueryTokens(trimmed);
  const rankQuery = cleanedQueryPhrase(trimmed) || trimmed;
  const ranked = matchSorter(candidates, rankQuery, {
    keys: [
      { key: hitTitle, threshold: rankings.MATCHES },
      { key: hitText, threshold: rankings.CONTAINS },
    ],
  });

  if (queryTokens.length > 0) {
    const score = (hit: GlobalSearchHit) => {
      const text = hitText(hit).toLowerCase();
      return queryTokens.reduce(
        (sum, token) => sum + (text.includes(token) ? 1 : 0),
        0
      );
    };
    ranked.sort((a, b) => score(b) - score(a));
  }

  const hits = (ranked.length > 0 ? ranked : candidates).slice(0, limit);

  return {
    hits,
    approximate: forceApproximate || ranked.length === 0,
    queryTokens,
  };
}

/** Single-pool search — used by tests and simple callers. */
export function searchGlobalHits(
  hits: GlobalSearchHit[],
  query: string,
  limit = 24
): GlobalSearchResult {
  const trimmed = query.trim();
  if (!trimmed || !hits.length) return EMPTY_RESULT;

  const result = searchIndexed(
    getIndex(hits),
    hits,
    trimmed,
    hitText,
    hitId,
    0,
    hitTitle
  );

  return {
    hits: result.items.slice(0, limit),
    approximate: result.approximate,
    queryTokens: result.queryTokens,
  };
}
