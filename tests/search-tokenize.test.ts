import { describe, expect, it } from 'vitest';

import { searchRules } from '@/lib/data/rules/rules-meta';
import {
  buildSearchIndex,
  searchIndexed,
} from '@/lib/utils/search/inverted-index';
import {
  cleanedQueryPhrase,
  meaningfulQueryTokens,
} from '@/lib/utils/search/tokenize';

describe('search tokenization', () => {
  it('removes stop words from natural-language queries', () => {
    expect(meaningfulQueryTokens('how does hope and fear work')).toEqual([
      'hope',
      'fear',
    ]);
  });

  it('keeps raw tokens when query is only stop words', () => {
    expect(meaningfulQueryTokens('how to')).toEqual(['how', 'to']);
  });

  it('builds a cleaned phrase from meaningful tokens', () => {
    expect(cleanedQueryPhrase('what is the death move')).toBe('death move');
  });
});

describe('inverted index search', () => {
  it('ranks documents by meaningful token overlap', () => {
    const index = buildSearchIndex([
      { id: 'a', item: 'alpha', text: 'hope fear duality dice' },
      { id: 'b', item: 'beta', text: 'armor thresholds damage' },
    ]);

    const result = searchIndexed(
      index,
      ['alpha', 'beta'],
      'how does hope work',
      item =>
        item === 'alpha' ? 'hope fear duality dice' : 'armor thresholds',
      item => item,
      2
    );

    expect(result.items[0]).toBe('alpha');
    expect(result.queryTokens).toEqual(['hope']);
  });
});

describe('searchRules with stop words', () => {
  it('finds hope content from a verbose question', () => {
    const { cards, queryTokens } = searchRules(
      'how does hope and fear work',
      'all'
    );
    expect(queryTokens).toContain('hope');
    expect(queryTokens).toContain('fear');
    expect(cards.length).toBeGreaterThan(0);
  });
});
