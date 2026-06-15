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

function findStackIndex(
  items: InventoryState['items'],
  itemName: string
): number {
  const nonCustomIndex = items.findIndex(
    entry => entry.item.name === itemName && entry.isCustom !== true
  );
  if (nonCustomIndex >= 0) return nonCustomIndex;
  return items.findIndex(entry => entry.item.name === itemName);
}

/**
 * Add items to inventory. Stacks freely (ignores per-item maxQuantity for now)
 * and respects slot caps unless unlimitedSlots is enabled.
 */
export function mergeItemsIntoInventory(
  inventory: InventoryState,
  entries: Array<{ item: AnyItem; quantity: number }>
): MergeInventoryResult {
  if (entries.length === 0) {
    return { success: false, error: 'No items to add' };
  }

  const updatedItems = [...inventory.items];
  let itemsAdded = 0;
  const requestedTotal = entries.reduce(
    (sum, entry) => sum + entry.quantity,
    0
  );

  for (const { item, quantity } of entries) {
    if (quantity <= 0) continue;

    const existingIndex = findStackIndex(updatedItems, item.name);

    if (existingIndex >= 0) {
      const existing = updatedItems[existingIndex];
      updatedItems[existingIndex] = {
        ...existing,
        quantity: existing.quantity + quantity,
      };
      itemsAdded += quantity;
      continue;
    }

    const currentTotal = updatedItems.reduce(
      (sum, row) => sum + row.quantity,
      0
    );
    if (
      !inventory.unlimitedSlots &&
      currentTotal + quantity > inventory.maxSlots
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
      quantity,
      isEquipped: false,
      location: 'backpack',
    });
    itemsAdded += quantity;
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

/**
 * Shop checkout merge — stacks freely (ignores per-item maxQuantity) and adds
 * quantity in one step instead of unit-by-unit slot simulation.
 */
export function mergeShopPurchaseIntoInventory(
  inventory: InventoryState,
  entries: Array<{ item: AnyItem; quantity: number }>
): MergeInventoryResult {
  return mergeItemsIntoInventory(
    {
      ...inventory,
      unlimitedSlots: true,
      unlimitedQuantity: true,
    },
    entries
  );
}
