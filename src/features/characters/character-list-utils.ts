import type { CharacterSummary } from '@/lib/api/characters';

export type CharacterSortKey = 'recent' | 'name' | 'level';
export type CharacterSortDir = 'asc' | 'desc';
export type CharacterViewMode = 'grid' | 'list';

export interface CharacterListStats {
  total: number;
  highestLevel: number;
  classCount: number;
}

export function filterCharacters(
  characters: CharacterSummary[],
  query: string,
  classFilter: string | null
): CharacterSummary[] {
  const normalized = query.trim().toLowerCase();
  return characters.filter(character => {
    if (classFilter && character.className.toLowerCase() !== classFilter) {
      return false;
    }
    if (!normalized) return true;
    const blob = [
      character.name,
      character.className,
      character.subclass,
      character.ancestry,
      character.community,
      String(character.level),
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    return blob.includes(normalized);
  });
}

export function sortCharacters(
  characters: CharacterSummary[],
  sortKey: CharacterSortKey,
  sortDir: CharacterSortDir
): CharacterSummary[] {
  const sorted = [...characters].sort((a, b) => {
    switch (sortKey) {
      case 'name':
        return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });
      case 'level':
        return a.level - b.level;
      case 'recent':
      default: {
        const aTime = a.updatedAt ? new Date(a.updatedAt).getTime() : 0;
        const bTime = b.updatedAt ? new Date(b.updatedAt).getTime() : 0;
        return bTime - aTime;
      }
    }
  });
  if (sortDir === 'desc' && sortKey !== 'recent') {
    sorted.reverse();
  }
  if (sortKey === 'recent' && sortDir === 'asc') {
    sorted.reverse();
  }
  return sorted;
}

export function getCharacterListStats(
  characters: CharacterSummary[]
): CharacterListStats {
  const classes = new Set(
    characters.map(c => c.className.toLowerCase()).filter(Boolean)
  );
  return {
    total: characters.length,
    highestLevel: characters.reduce((max, c) => Math.max(max, c.level), 0),
    classCount: classes.size,
  };
}

export function getUniqueClassNames(characters: CharacterSummary[]): string[] {
  const seen = new Map<string, string>();
  for (const character of characters) {
    if (!character.className) continue;
    const key = character.className.toLowerCase();
    if (!seen.has(key)) seen.set(key, character.className);
  }
  return [...seen.values()].sort((a, b) =>
    a.localeCompare(b, undefined, { sensitivity: 'base' })
  );
}

const PLACEHOLDER_NAMES = new Set(['', 'new character', 'untitled character']);

export function isPlaceholderCharacterName(name: string): boolean {
  return PLACEHOLDER_NAMES.has(name.trim().toLowerCase());
}

export function getFeaturedCharacter(
  characters: CharacterSummary[]
): CharacterSummary | null {
  if (characters.length < 2) return null;
  const sorted = sortCharacters(characters, 'recent', 'desc');
  return sorted.find(c => !isPlaceholderCharacterName(c.name)) ?? null;
}

export function getMostRecentCharacter(
  characters: CharacterSummary[]
): CharacterSummary | null {
  if (characters.length === 0) return null;
  return sortCharacters(characters, 'recent', 'desc')[0] ?? null;
}
