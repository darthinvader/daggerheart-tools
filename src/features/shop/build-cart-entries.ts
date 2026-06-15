import type { ShopPricingConfig } from '@/features/shop/resolve-item-price';
import { resolveItemPrice } from '@/features/shop/resolve-item-price';
import type { AnyItem, Item } from '@/lib/schemas/equipment';

export interface CartEntry {
  item: AnyItem;
  quantity: number;
  unitPrice: number; // in handfuls
}

/** Merge catalog-visible items with cart lines so prices stay available when filtered out. */
export function collectShopItemsForPricing(
  filteredItems: AnyItem[],
  cart: Map<string, { item: AnyItem; quantity: number }>
): AnyItem[] {
  const byName = new Map<string, AnyItem>();
  for (const item of filteredItems) {
    byName.set(item.name, item);
  }
  for (const [, { item }] of cart) {
    byName.set(item.name, item);
  }
  return [...byName.values()];
}

export function buildCartEntries(
  cart: Map<string, { item: AnyItem; quantity: number }>,
  config: ShopPricingConfig
): CartEntry[] {
  const entries: CartEntry[] = [];
  for (const [, { item, quantity }] of cart) {
    const { handfuls } = resolveItemPrice(item as Item, config);
    entries.push({ item, quantity, unitPrice: handfuls });
  }
  return entries;
}

export function sumCartHandfuls(
  cart: Map<string, { item: AnyItem; quantity: number }>,
  unitPrices: Map<string, number>,
  excludeItemName?: string
): number {
  let total = 0;
  for (const [name, { quantity }] of cart) {
    if (name === excludeItemName) continue;
    const unit = unitPrices.get(name);
    if (unit != null) total += unit * quantity;
  }
  return total;
}
