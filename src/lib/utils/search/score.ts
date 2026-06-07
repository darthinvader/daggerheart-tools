import { meaningfulQueryTokens } from '@/lib/utils/search/tokenize';

function hasWord(text: string, term: string): boolean {
  const index = text.indexOf(term);
  if (index === -1) return false;
  const before = index === 0 || !/\w/.test(text[index - 1]!);
  const after =
    index + term.length >= text.length ||
    !/\w/.test(text[index + term.length]!);
  return before && after;
}

/** Score how well a document matches a query. Higher = more relevant. */
export function scoreSearchMatch(
  text: string,
  title: string,
  query: string,
  queryTokens: string[] = meaningfulQueryTokens(query)
): number {
  const lowerText = text.toLowerCase();
  const lowerTitle = title.toLowerCase();
  const lowerQuery = query.trim().toLowerCase();
  const phrase = queryTokens.join(' ');

  if (!lowerQuery && queryTokens.length === 0) return 0;

  let score = 0;

  if (lowerTitle === lowerQuery || (phrase && lowerTitle === phrase))
    score += 1000;
  else if (
    lowerTitle.startsWith(lowerQuery) ||
    (phrase && lowerTitle.startsWith(phrase))
  ) {
    score += 700;
  } else if (phrase && hasWord(lowerTitle, phrase)) score += 500;
  else if (phrase && lowerTitle.includes(phrase)) score += 350;

  for (const token of queryTokens) {
    if (hasWord(lowerTitle, token)) score += 120;
    else if (lowerTitle.includes(token)) score += 40;
  }

  if (phrase && hasWord(lowerText, phrase)) score += 200;
  else if (phrase && lowerText.includes(phrase)) score += 80;

  for (const token of queryTokens) {
    if (hasWord(lowerText, token)) score += 30;
    else if (lowerText.includes(token)) score += 10;
  }

  return score;
}

export interface RankedSearchResult<T> {
  items: T[];
  approximate: boolean;
  queryTokens: string[];
}

function applyCutoff<T>(
  scored: Array<{ item: T; score: number }>
): Array<{ item: T; score: number }> {
  if (scored.length === 0) return scored;

  const sorted = [...scored].sort((a, b) => b.score - a.score);
  const top = sorted[0]?.score ?? 0;
  const cutoff = top >= 400 ? Math.max(24, top * 0.22) : top >= 120 ? 24 : 8;
  const kept = sorted.filter(entry => entry.score >= cutoff);

  return kept.length > 0 ? kept : sorted.slice(0, 1);
}

/** Sort items by relevance and drop weak tail matches. */
export function rankByRelevance<T>(
  items: T[],
  query: string,
  getText: (item: T) => string,
  options?: {
    getTitle?: (item: T) => string;
    limit?: number;
    forceApproximate?: boolean;
  }
): RankedSearchResult<T> {
  const trimmed = query.trim();
  const queryTokens = meaningfulQueryTokens(trimmed);

  if (!trimmed) {
    const limit = options?.limit;
    return {
      items: limit ? items.slice(0, limit) : items,
      approximate: false,
      queryTokens: [],
    };
  }

  const scored = items.map(item => {
    const text = getText(item);
    const title = options?.getTitle?.(item) ?? text;
    return {
      item,
      score: scoreSearchMatch(text, title, trimmed, queryTokens),
    };
  });

  const hasScoredMatch = scored.some(entry => entry.score > 0);
  const ranked = applyCutoff(
    hasScoredMatch ? scored.filter(entry => entry.score > 0) : scored
  );
  const topScore = ranked[0]?.score ?? 0;
  const limit = options?.limit;
  const slice = limit ? ranked.slice(0, limit) : ranked;

  return {
    items: slice.map(entry => entry.item),
    approximate: options?.forceApproximate ?? (topScore > 0 && topScore < 400),
    queryTokens,
  };
}
