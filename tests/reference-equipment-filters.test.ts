import { describe, expect, it } from 'vitest';

import { ALL_PRIMARY_WEAPONS } from '@/lib/data/equipment';

type EquipmentItem =
  | { type: 'primary'; data: (typeof ALL_PRIMARY_WEAPONS)[number] }
  | { type: 'secondary'; data: { name: string; tier: string; trait: string } };

function buildItems(): EquipmentItem[] {
  return ALL_PRIMARY_WEAPONS.slice(0, 5).map(data => ({
    type: 'primary' as const,
    data,
  }));
}

function filterByTier(items: EquipmentItem[], tiers: string[]) {
  if (tiers.length === 0) return items;
  return items.filter(
    item => tiers.includes(item.data.tier) && item.type === 'primary'
  );
}

function filterBySearch(items: EquipmentItem[], search: string) {
  if (!search) return items;
  const q = search.toLowerCase();
  return items.filter(item => item.data.name.toLowerCase().includes(q));
}

describe('reference equipment filters', () => {
  const items = buildItems();

  it('filters by tier', () => {
    const tier1 = filterByTier(items, ['1']);
    expect(tier1.every(i => i.data.tier === '1')).toBe(true);
  });

  it('filters by search query', () => {
    const sample = items[0];
    const result = filterBySearch(items, sample.data.name.slice(0, 4));
    expect(result.some(i => i.data.name === sample.data.name)).toBe(true);
  });

  it('returns all items when no filters applied', () => {
    expect(filterByTier(items, [])).toHaveLength(items.length);
    expect(filterBySearch(items, '')).toHaveLength(items.length);
  });
});
