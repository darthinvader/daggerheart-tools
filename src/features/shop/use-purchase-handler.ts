import { useCallback } from 'react';

import { mergeShopPurchaseIntoInventory } from '@/features/inventory/merge-inventory-items';
import type { Gold } from '@/lib/schemas/character-state';
import type { AnyItem, InventoryState } from '@/lib/schemas/equipment';

import { subtractGold } from './gold-math';
import type { CartEntry } from './use-shop-cart';

interface UsePurchaseHandlerOptions {
  gold: Gold;
  inventory: InventoryState;
  setGold: (gold: Gold) => void;
  setInventory: (inventory: InventoryState) => void;
  /** Optional: call before mutations for compound undo. If omitted, each setter handles its own undo. */
  pushUndo?: (label: string) => void;
  onSuccess?: () => void;
}

export interface PurchaseResult {
  success: boolean;
  error?: string;
}

/**
 * Atomic purchase handler: pushes a single undo entry, deducts gold, adds items.
 */
export function usePurchaseHandler({
  gold,
  inventory,
  setGold,
  setInventory,
  pushUndo,
  onSuccess,
}: UsePurchaseHandlerOptions) {
  const purchase = useCallback(
    (entries: CartEntry[]): PurchaseResult => {
      if (entries.length === 0) {
        return { success: false, error: 'Cart is empty' };
      }

      const totalPrice = entries.reduce(
        (sum, entry) => sum + entry.unitPrice * entry.quantity,
        0
      );

      const mergeResult = mergeShopPurchaseIntoInventory(
        inventory,
        entries.map(entry => ({
          item: entry.item,
          quantity: entry.quantity,
        }))
      );
      if (!mergeResult.success) {
        return { success: false, error: mergeResult.error };
      }

      const newGold = subtractGold(gold, totalPrice);
      if (!newGold) {
        return { success: false, error: 'Insufficient gold' };
      }

      pushUndo?.(
        `Purchase ${mergeResult.itemsAdded} item${mergeResult.itemsAdded > 1 ? 's' : ''}`
      );

      setGold(newGold);
      setInventory(mergeResult.inventory);
      onSuccess?.();
      return { success: true };
    },
    [gold, inventory, setGold, setInventory, pushUndo, onSuccess]
  );

  const purchaseOne = useCallback(
    (item: AnyItem, unitPrice: number): PurchaseResult =>
      purchase([{ item, quantity: 1, unitPrice }]),
    [purchase]
  );

  return { purchase, purchaseOne };
}
