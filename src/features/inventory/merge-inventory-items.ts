import type { AnyItem, InventoryState } from '@/lib/schemas/equipment';
import { generateId } from '@/lib/utils';

export interface InventoryMergeSuccess {
  success: true;
  inventory: InventoryState;
  itemsAdded: number;
}

export interface InventoryMergeFailure {
  success: false;
  error: string;
}

export type MergeInventoryResult =
  | InventoryMergeSuccess
  | InventoryMergeFailure;

/**
 * Add items to inventory respecting stack limits and slot caps.
 * Mirrors the item picker "Add Items" behavior.
 */
export function mergeItemsIntoInventory(
  inventory: InventoryState,
  entries: Array<{ item: AnyItem; quantity: number }>
): MergeInventoryResult {
  if (entries.length === 0) {
    return { success: false, error: 'No items to add' };
  }

  const updatedItems = [...inventory.items];
  let currentTotalQuantity = updatedItems.reduce(
    (sum, item) => sum + item.quantity,
    0
  );
  let itemsAdded = 0;
  const requestedTotal = entries.reduce(
    (sum, entry) => sum + entry.quantity,
    0
  );

  for (const { item, quantity } of entries) {
    for (let unit = 0; unit < quantity; unit++) {
      const existingIndex = updatedItems.findIndex(
        entry => entry.item.name === item.name && !entry.isCustom
      );

      if (existingIndex >= 0) {
        const existing = updatedItems[existingIndex];
        const maxQty = inventory.unlimitedQuantity
          ? Infinity
          : existing.item.maxQuantity;
        if (existing.quantity >= maxQty) {
          continue;
        }
        updatedItems[existingIndex] = {
          ...existing,
          quantity: existing.quantity + 1,
        };
        currentTotalQuantity++;
        itemsAdded++;
        continue;
      }

      if (
        !inventory.unlimitedSlots &&
        currentTotalQuantity >= inventory.maxSlots
      ) {
        if (itemsAdded === 0) {
          return { success: false, error: 'Inventory is full' };
        }
        return {
          success: false,
          error: 'Not enough inventory space for full purchase',
        };
      }

      updatedItems.push({
        id: generateId(),
        item,
        quantity: 1,
        isEquipped: false,
        location: 'backpack',
      });
      currentTotalQuantity++;
      itemsAdded++;
    }
  }

  if (itemsAdded === 0) {
    return { success: false, error: 'Cannot add more of these items' };
  }

  if (itemsAdded < requestedTotal) {
    return {
      success: false,
      error: 'Not enough inventory space for full purchase',
    };
  }

  return {
    success: true,
    inventory: { ...inventory, items: updatedItems },
    itemsAdded,
  };
}
