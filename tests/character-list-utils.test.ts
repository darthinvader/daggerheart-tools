import { describe, expect, it } from 'vitest';

import {
  filterCharacters,
  getCharacterListStats,
  getFeaturedCharacter,
  getMostRecentCharacter,
  getUniqueClassNames,
  isPlaceholderCharacterName,
  sortCharacters,
} from '@/features/characters/character-list-utils';
import type { CharacterSummary } from '@/lib/api/characters';

const sample: CharacterSummary[] = [
  {
    id: '1',
    name: 'Aria',
    ancestry: 'Elf',
    community: 'Highborne',
    className: 'Bard',
    subclass: 'Troubadour',
    level: 3,
    updatedAt: '2026-06-01T12:00:00Z',
  },
  {
    id: '2',
    name: 'Bruno',
    ancestry: 'Human',
    community: 'Wildborne',
    className: 'Warrior',
    subclass: '',
    level: 5,
    updatedAt: '2026-06-07T12:00:00Z',
  },
];

describe('character-list-utils', () => {
  it('filters by search text and class', () => {
    expect(filterCharacters(sample, 'warrior', null)).toHaveLength(1);
    expect(filterCharacters(sample, 'elf', null)).toHaveLength(1);
    expect(filterCharacters(sample, '', 'bard')).toHaveLength(1);
    expect(filterCharacters(sample, 'aria', 'warrior')).toHaveLength(0);
  });

  it('sorts by recent, name, and level', () => {
    expect(sortCharacters(sample, 'recent', 'desc').map(c => c.id)).toEqual([
      '2',
      '1',
    ]);
    expect(sortCharacters(sample, 'name', 'asc').map(c => c.name)).toEqual([
      'Aria',
      'Bruno',
    ]);
    expect(sortCharacters(sample, 'level', 'desc').map(c => c.level)).toEqual([
      5, 3,
    ]);
  });

  it('computes roster stats', () => {
    expect(getCharacterListStats(sample)).toEqual({
      total: 2,
      highestLevel: 5,
      classCount: 2,
    });
  });

  it('lists unique class names', () => {
    expect(getUniqueClassNames(sample)).toEqual(['Bard', 'Warrior']);
  });

  it('picks most recent character', () => {
    expect(getMostRecentCharacter(sample)?.id).toBe('2');
    expect(getMostRecentCharacter([])).toBeNull();
  });

  it('skips placeholder names for featured pick', () => {
    const withDraft = [
      {
        ...sample[0],
        id: 'draft',
        name: 'New Character',
        updatedAt: '2026-06-08T12:00:00Z',
      },
      sample[1],
    ];
    expect(isPlaceholderCharacterName('New Character')).toBe(true);
    expect(getFeaturedCharacter(withDraft)?.id).toBe('2');
    expect(getFeaturedCharacter([withDraft[0]!])).toBeNull();
  });
});
