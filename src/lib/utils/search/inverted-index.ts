import { rankAdvanced, rankings } from '@/lib/utils/search/rank';
import { rankByRelevance } from '@/lib/utils/search/score';
import {
  cleanedQueryPhrase,
  meaningfulQueryTokens,
  tokenizeText,
} from '@/lib/utils/search/tokenize';

export interface SearchIndexEntry<T> {
  id: string;
  item: T;
  text: string;
}

export interface SearchIndex<T> {
  items: Map<string, T>;
  inverted: Map<string, Set<string>>;
}

export function buildSearchIndex<T>(
  entries: SearchIndexEntry<T>[]
): SearchIndex<T> {
  const items = new Map<string, T>();
  const inverted = new Map<string, Set<string>>();

  for (const entry of entries) {
    items.set(entry.id, entry.item);
    const tokens = new Set(tokenizeText(entry.text));

    for (const token of tokens) {
      let bucket = inverted.get(token);
      if (!bucket) {
        bucket = new Set();
        inverted.set(token, bucket);
      }
      bucket.add(entry.id);
    }
  }

  return { items, inverted };
}

export interface IndexedSearchResult<T> {
  items: T[];
  approximate: boolean;
  queryTokens: string[];
}

/** Collect phrase and token matches without ranking. */
export function gatherIndexedCandidates<T>(
  index: SearchIndex<T>,
  pool: T[],
  query: string,
  getText: (item: T) => string,
  getId: (item: T) => string,
  queryTokens = meaningfulQueryTokens(query)
): T[] {
  const phrase = cleanedQueryPhrase(query).toLowerCase();
  const lowerRaw = query.trim().toLowerCase();
  const seen = new Set<string>();
  const candidates: T[] = [];

  const add = (item: T) => {
    const id = getId(item);
    if (seen.has(id)) return;
    seen.add(id);
    candidates.push(item);
  };

  for (const item of pool) {
    const text = getText(item).toLowerCase();
    if (phrase && text.includes(phrase)) add(item);
    else if (lowerRaw && text.includes(lowerRaw)) add(item);
  }

  for (const token of queryTokens) {
    const ids = index.inverted.get(token);
    if (!ids) continue;
    for (const id of ids) {
      const item = index.items.get(id);
      if (item) add(item);
    }
  }

  return candidates;
}

export function searchIndexed<T>(
  index: SearchIndex<T>,
  pool: T[],
  query: string,
  getText: (item: T) => string,
  getId: (item: T) => string,
  fallbackLimit: number,
  getTitle?: (item: T) => string
): IndexedSearchResult<T> {
  const trimmed = query.trim();
  if (!trimmed) {
    return { items: pool, approximate: false, queryTokens: [] };
  }

  let candidates = gatherIndexedCandidates(
    index,
    pool,
    trimmed,
    getText,
    getId
  );
  let forceApproximate = false;

  if (candidates.length === 0) {
    const fuzzyQuery = cleanedQueryPhrase(trimmed) || trimmed;
    candidates = rankAdvanced(
      pool,
      fuzzyQuery,
      [getTitle ?? getText, getText],
      rankings.MATCHES
    );
    forceApproximate = true;
  }

  if (candidates.length === 0) {
    const queryTokens = meaningfulQueryTokens(trimmed);
    if (fallbackLimit <= 0) {
      return { items: [], approximate: true, queryTokens };
    }
    return {
      items: pool.slice(0, Math.min(fallbackLimit, pool.length)),
      approximate: true,
      queryTokens,
    };
  }

  return rankByRelevance(candidates, trimmed, getText, {
    getTitle,
    forceApproximate,
  });
}
