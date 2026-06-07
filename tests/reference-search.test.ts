import { describe, expect, it } from 'vitest';

import {
  filterBySearchText,
  searchFilterItems,
} from '@/components/references/browser/filter-utils';

interface SampleItem {
  id: string;
  name: string;
  text: string;
}

const sampleItems: SampleItem[] = [
  {
    id: 'longsword',
    name: 'Longsword',
    text: 'longsword melee strength physical',
  },
  {
    id: 'shortbow',
    name: 'Shortbow',
    text: 'shortbow ranged finesse physical',
  },
  { id: 'staff', name: 'Staff', text: 'staff melee instinct magical' },
];

function getText(item: SampleItem) {
  return `${item.name} ${item.text}`.toLowerCase();
}

describe('reference searchFilterItems', () => {
  it('strips stop words from natural-language equipment queries', () => {
    const result = searchFilterItems(
      sampleItems,
      'how does the longsword work',
      getText,
      item => item.id
    );

    expect(result.queryTokens).toEqual(['longsword']);
    expect(result.items.map(item => item.id)).toContain('longsword');
  });

  it('returns no arbitrary fallback hits when nothing matches', () => {
    const result = searchFilterItems(
      sampleItems,
      'zzzznonexistent',
      getText,
      item => item.id
    );

    expect(result.items).toEqual([]);
    expect(result.approximate).toBe(true);
  });
});

describe('filterBySearchText', () => {
  it('finds items by meaningful tokens after chip-style filtering', () => {
    const filtered = filterBySearchText(
      sampleItems,
      'what is a shortbow',
      getText,
      undefined,
      item => item.id
    );

    expect(filtered.map(item => item.id)).toEqual(['shortbow']);
  });

  it('ranks title matches before body-only substring hits', () => {
    const items: SampleItem[] = [
      {
        id: 'abhorrent',
        name: 'Abhorrent Blade',
        text: 'cursed weapon',
      },
      {
        id: 'horde-blade',
        name: 'Horde Blade',
        text: 'melee weapon used by soldiers',
      },
    ];

    const filtered = filterBySearchText(
      items,
      'horde',
      getText,
      undefined,
      item => item.id,
      item => item.name.toLowerCase()
    );

    expect(filtered[0]?.id).toBe('horde-blade');
  });
});
