import { describe, expect, it } from 'vitest';

import {
  canPurchaseQuantity,
  clampCartQuantity,
  clampPurchaseQuantity,
  computeMaxPurchaseQuantity,
} from '@/features/shop/purchase-limits';
import type { Gold } from '@/lib/schemas/character-state';
import type { AnyItem, InventoryState } from '@/lib/schemas/equipment';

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

const gold: Gold = {
  handfuls: 10,
  bags: 0,
  chests: 0,
  coins: 0,
  displayDenomination: 'handfuls',
};

describe('purchase-limits', () => {
  it('allows repurchasing items already in inventory (stack)', () => {
    const item = makeItem('Dagger');
    const inventory: InventoryState = {
      items: [
        {
          id: '1',
          item,
          quantity: 1,
          isEquipped: false,
          location: 'backpack',
        },
      ],
      maxSlots: 5,
      unlimitedSlots: false,
    };

    expect(
      computeMaxPurchaseQuantity(item, inventory, gold, 2)
    ).toBeGreaterThan(0);
    expect(canPurchaseQuantity(item, 1, inventory, gold, 2)).toBe(true);
  });

  it('allows free items (zero price)', () => {
    const item = makeItem('Rope');
    const inventory: InventoryState = {
      items: [
        {
          id: '1',
          item,
          quantity: 2,
          isEquipped: false,
          location: 'backpack',
        },
      ],
      maxSlots: 5,
      unlimitedSlots: false,
    };

    expect(
      computeMaxPurchaseQuantity(item, inventory, gold, 0)
    ).toBeGreaterThan(0);
    expect(canPurchaseQuantity(item, 1, inventory, gold, 0)).toBe(true);
  });

  it('allows repurchase when inventory slots are full but item stacks', () => {
    const item = makeItem('Dagger');
    const inventory: InventoryState = {
      items: [
        {
          id: '1',
          item,
          quantity: 1,
          isEquipped: false,
          location: 'backpack',
        },
        ...Array.from({ length: 4 }, (_, index) => ({
          id: `other-${index}`,
          item: makeItem(`Other ${index}`),
          quantity: 1,
          isEquipped: false,
          location: 'backpack' as const,
        })),
      ],
      maxSlots: 5,
      unlimitedSlots: false,
    };

    expect(canPurchaseQuantity(item, 1, inventory, gold, 1)).toBe(true);
  });

  it('stacks repurchase onto a custom entry with the same name', () => {
    const item = makeItem('Dagger');
    const inventory: InventoryState = {
      items: [
        {
          id: '1',
          item,
          quantity: 1,
          isEquipped: false,
          location: 'backpack',
          isCustom: true,
        },
      ],
      maxSlots: 1,
      unlimitedSlots: false,
    };

    expect(canPurchaseQuantity(item, 1, inventory, gold, 1)).toBe(true);
  });

  it('accounts for gold reserved by other cart lines', () => {
    const item = makeItem('Potion');
    const inventory: InventoryState = {
      items: [],
      maxSlots: 10,
      unlimitedSlots: true,
    };
    const tightGold: Gold = { ...gold, handfuls: 5 };

    expect(canPurchaseQuantity(item, 1, inventory, tightGold, 3, 3)).toBe(
      false
    );
    expect(canPurchaseQuantity(item, 1, inventory, tightGold, 3, 2)).toBe(true);
  });

  it('clamp helpers respect zero max', () => {
    expect(clampPurchaseQuantity(5, 0)).toBe(0);
    expect(clampCartQuantity(5, 0)).toBe(0);
    expect(clampCartQuantity(3, 2)).toBe(2);
  });
});
