import { describe, expect, it } from 'vitest';

import {
  buildCartEntries,
  collectShopItemsForPricing,
  sumCartHandfuls,
} from '@/features/shop/build-cart-entries';
import type { AnyItem } from '@/lib/schemas/equipment';

function makeItem(name: string): AnyItem {
  return {
    name,
    tier: '1',
    rarity: 'Common',
    features: [],
    type: 'Weapon',
    description: '',
    maxQuantity: 1,
  } as AnyItem;
}

describe('build-cart-entries', () => {
  it('keeps cart lines priced when filtered out of catalog', () => {
    const visible = makeItem('Dagger');
    const hidden = makeItem('Rope');
    const cart = new Map([['Rope', { item: hidden, quantity: 2 }]]);

    const priced = collectShopItemsForPricing([visible], cart);
    expect(priced.map(item => item.name).sort()).toEqual(['Dagger', 'Rope']);

    const entries = buildCartEntries(cart, {});
    expect(entries).toHaveLength(1);
    expect(entries[0]?.item.name).toBe('Rope');
    expect(entries[0]?.quantity).toBe(2);
    expect(entries[0]?.unitPrice).toBeGreaterThanOrEqual(0);
  });

  it('sums reserved gold for other cart lines', () => {
    const cart = new Map([
      ['A', { item: makeItem('A'), quantity: 2 }],
      ['B', { item: makeItem('B'), quantity: 1 }],
    ]);
    const prices = new Map([
      ['A', 3],
      ['B', 5],
    ]);

    expect(sumCartHandfuls(cart, prices)).toBe(11);
    expect(sumCartHandfuls(cart, prices, 'B')).toBe(6);
  });
});
