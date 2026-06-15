import { mergeShopPurchaseIntoInventory } from '@/features/inventory/merge-inventory-items';
import { canAfford } from '@/features/shop/gold-math';
import type { Gold } from '@/lib/schemas/character-state';
import type { AnyItem, InventoryState } from '@/lib/schemas/equipment';

const MAX_SHOP_QTY = 99;

/** Max units purchasable now (gold + inventory; ignores per-item maxQuantity). */
export function computeMaxPurchaseQuantity(
  item: AnyItem,
  inventory: InventoryState,
  gold: Gold,
  unitPriceHandfuls: number,
  reservedHandfuls = 0
): number {
  if (unitPriceHandfuls < 0) return 0;

  let max = 0;
  for (let quantity = 1; quantity <= MAX_SHOP_QTY; quantity++) {
    const lineCost = unitPriceHandfuls * quantity;
    if (
      unitPriceHandfuls > 0 &&
      !canAfford(gold, lineCost + reservedHandfuls)
    ) {
      break;
    }
    const result = mergeShopPurchaseIntoInventory(inventory, [
      { item, quantity },
    ]);
    if (!result.success) break;
    max = quantity;
  }
  return max;
}

export function canPurchaseQuantity(
  item: AnyItem,
  quantity: number,
  inventory: InventoryState,
  gold: Gold,
  unitPriceHandfuls: number,
  reservedHandfuls = 0
): boolean {
  if (quantity < 1 || unitPriceHandfuls < 0) return false;
  const lineCost = unitPriceHandfuls * quantity;
  if (unitPriceHandfuls > 0 && !canAfford(gold, lineCost + reservedHandfuls)) {
    return false;
  }
  return mergeShopPurchaseIntoInventory(inventory, [{ item, quantity }])
    .success;
}

/** Clamp stash / buy quantity (minimum 1 when max allows). */
export function clampPurchaseQuantity(
  quantity: number,
  maxQuantity: number
): number {
  if (maxQuantity <= 0) return 0;
  return Math.min(Math.max(1, quantity), maxQuantity);
}

/** Clamp cart line quantity (allows 0 to remove). */
export function clampCartQuantity(
  quantity: number,
  maxQuantity: number
): number {
  if (maxQuantity <= 0) return 0;
  return Math.min(Math.max(0, quantity), maxQuantity);
}
