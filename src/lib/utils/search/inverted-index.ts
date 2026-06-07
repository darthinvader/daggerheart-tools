import { rankAdvanced, rankings } from '@/lib/utils/search/rank';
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
  /** Inverted map: token → document ids that contain it */
  inverted: Map<string, Set<string>>;
  /** Forward map: document id → token set */
  documentTokens: Map<string, Set<string>>;
}

export function buildSearchIndex<T>(
  entries: SearchIndexEntry<T>[]
): SearchIndex<T> {
  const items = new Map<string, T>();
  const inverted = new Map<string, Set<string>>();
  const documentTokens = new Map<string, Set<string>>();

  for (const entry of entries) {
    items.set(entry.id, entry.item);
    const tokens = new Set(tokenizeText(entry.text));
    documentTokens.set(entry.id, tokens);

    for (const token of tokens) {
      let bucket = inverted.get(token);
      if (!bucket) {
        bucket = new Set();
        inverted.set(token, bucket);
      }
      bucket.add(entry.id);
    }
  }

  return { items, inverted, documentTokens };
}

function scoreDocumentTokens(
  docTokens: Set<string>,
  queryTokens: string[]
): number {
  let score = 0;
  for (const token of queryTokens) {
    if (docTokens.has(token)) {
      score += token.length;
      continue;
    }
    for (const docToken of docTokens) {
      if (docToken.startsWith(token) || token.startsWith(docToken)) {
        score += Math.min(token.length, docToken.length) * 0.5;
      }
    }
  }
  return score;
}

function itemsFromIds<T>(index: SearchIndex<T>, ids: string[]): T[] {
  const seen = new Set<string>();
  const result: T[] = [];
  for (const id of ids) {
    if (seen.has(id)) continue;
    seen.add(id);
    const item = index.items.get(id);
    if (item) result.push(item);
  }
  return result;
}

export interface IndexedSearchResult<T> {
  items: T[];
  approximate: boolean;
  /** Meaningful tokens used after stop-word removal */
  queryTokens: string[];
}

/**
 * Search-engine style ranking: stop-word cleanup → inverted index token match
 * → fuzzy match → always return top fallback hits.
 */
export function searchIndexed<T>(
  index: SearchIndex<T>,
  pool: T[],
  query: string,
  getText: (item: T) => string,
  getId: (item: T) => string,
  fallbackLimit: number
): IndexedSearchResult<T> {
  const trimmed = query.trim();
  if (!trimmed) {
    return { items: pool, approximate: false, queryTokens: [] };
  }

  const queryTokens = meaningfulQueryTokens(trimmed);
  const phrase = cleanedQueryPhrase(trimmed);
  const lowerPhrase = phrase.toLowerCase();
  const lowerRaw = trimmed.toLowerCase();

  if (lowerPhrase) {
    const phraseHits = pool.filter(item =>
      getText(item).toLowerCase().includes(lowerPhrase)
    );
    if (phraseHits.length > 0) {
      return { items: phraseHits, approximate: false, queryTokens };
    }
  }

  if (lowerRaw !== lowerPhrase) {
    const rawPhraseHits = pool.filter(item =>
      getText(item).toLowerCase().includes(lowerRaw)
    );
    if (rawPhraseHits.length > 0) {
      return { items: rawPhraseHits, approximate: false, queryTokens };
    }
  }

  if (queryTokens.length > 0) {
    const scored = pool
      .map(item => {
        const id = getId(item);
        const docTokens = index.documentTokens.get(id) ?? new Set();
        return { item, score: scoreDocumentTokens(docTokens, queryTokens) };
      })
      .filter(entry => entry.score > 0)
      .sort((a, b) => b.score - a.score);

    if (scored.length > 0) {
      return {
        items: scored.map(entry => entry.item),
        approximate: true,
        queryTokens,
      };
    }

    const unionIds = new Set<string>();
    for (const token of queryTokens) {
      const ids = index.inverted.get(token);
      if (ids) ids.forEach(id => unionIds.add(id));
    }
    if (unionIds.size > 0) {
      return {
        items: itemsFromIds(index, [...unionIds]),
        approximate: true,
        queryTokens,
      };
    }
  }

  const fuzzyQuery = phrase || trimmed;
  const fuzzyHits = rankAdvanced(pool, fuzzyQuery, [getText], rankings.MATCHES);
  if (fuzzyHits.length > 0) {
    return { items: fuzzyHits, approximate: true, queryTokens };
  }

  if (fallbackLimit <= 0) {
    return { items: [], approximate: true, queryTokens };
  }

  return {
    items: pool.slice(0, Math.min(fallbackLimit, pool.length)),
    approximate: true,
    queryTokens,
  };
}
