import { describe, expect, it } from 'vitest';

import {
  buildSearchIndex,
  searchIndexed,
} from '@/lib/utils/search/inverted-index';
import { scoreSearchMatch } from '@/lib/utils/search/score';

describe('scoreSearchMatch', () => {
  it('ranks exact title matches above body-only mentions', () => {
    const titleScore = scoreSearchMatch(
      'horde captain bruiser tier 2',
      'horde captain',
      'horde'
    );
    const bodyScore = scoreSearchMatch(
      'goblin scout uses horde tactics in combat',
      'goblin scout',
      'horde'
    );

    expect(titleScore).toBeGreaterThan(bodyScore);
  });

  it('ranks word-boundary title matches above substring body hits', () => {
    const boundaryScore = scoreSearchMatch(
      'skeleton horde minion',
      'skeleton horde',
      'horde'
    );
    const substringScore = scoreSearchMatch(
      'abhorrent creature from the depths',
      'abhorrent creature',
      'horde'
    );

    expect(boundaryScore).toBeGreaterThan(substringScore);
  });
});

describe('searchIndexed relevance ranking', () => {
  interface Monster {
    id: string;
    name: string;
    text: string;
  }

  const monsters: Monster[] = [
    {
      id: 'goblin',
      name: 'Goblin Scout',
      text: 'mentions horde tactics in the description',
    },
    {
      id: 'horde-captain',
      name: 'Horde Captain',
      text: 'bruiser tier 2 leader of a horde',
    },
    {
      id: 'skeleton',
      name: 'Skeleton',
      text: 'minion undead soldier',
    },
    {
      id: 'abhorrent',
      name: 'Abhorrent Wretch',
      text: 'foul creature from the deep',
    },
  ];

  const getText = (item: Monster) => `${item.name} ${item.text}`.toLowerCase();

  it('puts horde-named monsters first for a horde query', () => {
    const index = buildSearchIndex(
      monsters.map(item => ({
        id: item.id,
        item,
        text: getText(item),
      }))
    );

    const { items } = searchIndexed(
      index,
      monsters,
      'horde',
      getText,
      item => item.id,
      0,
      item => item.name.toLowerCase()
    );

    expect(items[0]?.name).toBe('Horde Captain');
    expect(items.some(item => item.name === 'Abhorrent Wretch')).toBe(false);
  });
});
