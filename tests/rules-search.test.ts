import { describe, expect, it } from 'vitest';

import {
  getPageKeyFromCard,
  isGmRulesTopic,
  isPlayerRulesTopic,
  matchesAudience,
  searchRules,
} from '@/lib/data/rules/rules-meta';

describe('searchRules', () => {
  it('returns all topics when query is empty', () => {
    const { cards, sections, approximate } = searchRules('', 'all');
    expect(cards.length).toBeGreaterThan(0);
    expect(sections).toHaveLength(0);
    expect(approximate).toBe(false);
  });

  it('finds topics by substring', () => {
    const { cards, approximate } = searchRules('combat', 'all');
    expect(cards.some(card => card.title.includes('Combat'))).toBe(true);
    expect(approximate).toBe(false);
  });

  it('fuzzy-matches typos', () => {
    const { cards, approximate } = searchRules('combt', 'all');
    expect(cards.length).toBeGreaterThan(0);
    expect(approximate).toBe(true);
  });

  it('always returns topic suggestions for nonsense queries', () => {
    const { cards, approximate } = searchRules('zzzxqwmno', 'all');
    expect(cards.length).toBeGreaterThan(0);
    expect(approximate).toBe(true);
  });

  it('returns section hits for search queries', () => {
    const { sections } = searchRules('hope', 'all');
    expect(sections.length).toBeGreaterThan(0);
  });

  it('filters by audience', () => {
    const { cards } = searchRules('', 'gm');
    expect(
      cards.every(card => matchesAudience(getPageKeyFromCard(card), 'gm'))
    ).toBe(true);
    expect(cards.some(card => isGmRulesTopic(getPageKeyFromCard(card)))).toBe(
      true
    );
  });
});

describe('rules topic grouping', () => {
  it('classifies shared topics as player essentials', () => {
    expect(isPlayerRulesTopic('core-mechanics')).toBe(true);
    expect(isGmRulesTopic('core-mechanics')).toBe(false);
  });

  it('classifies gm-only topics', () => {
    expect(isGmRulesTopic('gm-guide')).toBe(true);
    expect(isPlayerRulesTopic('gm-guide')).toBe(false);
  });
});
