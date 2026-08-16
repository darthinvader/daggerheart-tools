import { describe, expect, it } from 'vitest';

import { ALL_PRIMARY_WEAPONS } from '@/lib/data/equipment';
import { resolveStandardByName } from '@/lib/data/equipment/resolve-standard-equipment';

describe('resolveStandardByName', () => {
  it('re-resolves a stale snapshot against current static data', () => {
    // Pre-errata snapshot: Longsword used to be d8+3
    const stale = {
      name: 'Longsword',
      tier: '1',
      damage: { diceType: 8, count: 1, modifier: 3, type: 'phy' },
    };
    const resolved = resolveStandardByName(stale, ALL_PRIMARY_WEAPONS);
    expect(resolved?.damage.diceType).toBe(10);
    expect(resolved?.damage.modifier).toBe(3);
  });

  it('strips removed features (Spear lost Cumbersome in errata)', () => {
    const stale = {
      name: 'Spear',
      tier: '1',
      features: [{ name: 'Cumbersome', description: '−1 to Finesse' }],
    };
    const resolved = resolveStandardByName(stale, ALL_PRIMARY_WEAPONS);
    expect(resolved?.features).toEqual([]);
    expect(resolved?.damage.diceType).toBe(8);
  });

  it('falls back to the snapshot for names not in the catalog', () => {
    const custom = { name: 'My Renamed Sword', damage: 'd6' };
    expect(resolveStandardByName(custom, ALL_PRIMARY_WEAPONS)).toBe(custom);
  });

  it('returns null for empty or malformed snapshots', () => {
    expect(resolveStandardByName(null, ALL_PRIMARY_WEAPONS)).toBeNull();
    expect(resolveStandardByName(undefined, ALL_PRIMARY_WEAPONS)).toBeNull();
    expect(resolveStandardByName('Longsword', ALL_PRIMARY_WEAPONS)).toBeNull();
    expect(resolveStandardByName({}, ALL_PRIMARY_WEAPONS)).toBeNull();
  });
});
