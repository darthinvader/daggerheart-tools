import { describe, expect, it } from 'vitest';

import { mergeItemsIntoInventory } from '@/features/inventory/merge-inventory-items';
import type { AnyItem, InventoryState } from '@/lib/schemas/equipment';

function makeItem(name: string, maxQuantity = 1): AnyItem {
  return {
    name,
    tier: '1',
    rarity: 'Common',
    features: [],
    type: 'Weapon',
    description: '',
    maxQuantity,
  } as AnyItem;
}

const emptyInventory: InventoryState = { items: [], maxSlots: 5 };

describe('mergeItemsIntoInventory', () => {
  it('adds a new item entry', () => {
    const result = mergeItemsIntoInventory(emptyInventory, [
      { item: makeItem('Dagger'), quantity: 1 },
    ]);

    expect(result.success).toBe(true);
    if (!result.success) return;
    expect(result.inventory.items).toHaveLength(1);
    expect(result.itemsAdded).toBe(1);
  });

  it('stacks onto an existing entry', () => {
    const inventory: InventoryState = {
      items: [
        {
          id: 'dagger-1',
          item: makeItem('Dagger', 3),
          quantity: 1,
          isEquipped: false,
          location: 'backpack',
        },
      ],
      maxSlots: 5,
    };

    const result = mergeItemsIntoInventory(inventory, [
      { item: makeItem('Dagger', 3), quantity: 2 },
    ]);

    expect(result.success).toBe(true);
    if (!result.success) return;
    expect(result.inventory.items).toHaveLength(1);
    expect(result.inventory.items[0].quantity).toBe(3);
    expect(result.itemsAdded).toBe(2);
  });

  it('fails when inventory slots are full', () => {
    const inventory: InventoryState = {
      items: Array.from({ length: 5 }, (_, index) => ({
        id: `item-${index}`,
        item: makeItem(`Item ${index}`),
        quantity: 1,
        isEquipped: false,
        location: 'backpack' as const,
      })),
      maxSlots: 5,
    };

    const result = mergeItemsIntoInventory(inventory, [
      { item: makeItem('New Item'), quantity: 1 },
    ]);

    expect(result.success).toBe(false);
    if (result.success) return;
    expect(result.error).toBe('Inventory is full');
  });
});
