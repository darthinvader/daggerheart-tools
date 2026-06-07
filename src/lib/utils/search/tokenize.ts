import { SEARCH_STOP_WORDS } from '@/lib/utils/search/stop-words';

/** Split text into lowercase alphanumeric tokens (min length 2). */
export function tokenizeText(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/['']/g, '')
    .split(/[^a-z0-9]+/)
    .filter(token => token.length >= 2);
}

/** Drop stop words; if nothing remains, keep the raw tokens. */
export function meaningfulQueryTokens(query: string): string[] {
  const raw = tokenizeText(query);
  const filtered = raw.filter(token => !SEARCH_STOP_WORDS.has(token));
  return filtered.length > 0 ? filtered : raw;
}

/** Joined meaningful tokens — used for phrase-style matching after cleanup. */
export function cleanedQueryPhrase(query: string): string {
  return meaningfulQueryTokens(query).join(' ');
}
