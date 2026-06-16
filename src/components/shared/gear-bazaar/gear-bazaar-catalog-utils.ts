import {
  ALL_CATEGORIES,
  type ItemCategory,
} from '@/components/inventory/constants';
import type { ListGroup } from '@/components/references/browser/compact-list';
import type { AnyItem, InventoryState } from '@/lib/schemas/equipment';

export const SHOP_CATEGORY_STRIPE: Record<ItemCategory, string> = {
  Utility: 'bg-blue-500',
  Consumable: 'bg-green-500',
  Relic: 'bg-amber-400',
  'Weapon Modification': 'bg-red-500',
  'Armor Modification': 'bg-slate-500',
  Recipe: 'bg-purple-500',
};

export const SHOP_CATEGORY_SHORT: Record<ItemCategory, string> = {
  Utility: 'Utility',
  Consumable: 'Consumable',
  Relic: 'Relic',
  'Weapon Modification': 'W. Mod',
  'Armor Modification': 'A. Mod',
  Recipe: 'Recipe',
};

export function getShopItemCategory(item: AnyItem): ItemCategory {
  return ((item as { category?: string }).category ??
    'Utility') as ItemCategory;
}

export function groupGearByCategory<T>(
  rows: T[],
  getItem: (row: T) => AnyItem
): ListGroup<T>[] {
  const buckets = new Map<ItemCategory, T[]>();

  for (const row of rows) {
    const category = getShopItemCategory(getItem(row));
    const list = buckets.get(category) ?? [];
    list.push(row);
    buckets.set(category, list);
  }

  return ALL_CATEGORIES.filter(cat => buckets.has(cat)).map(category => ({
    label: SHOP_CATEGORY_SHORT[category],
    items: [...(buckets.get(category) ?? [])].sort((a, b) =>
      getItem(a).name.localeCompare(getItem(b).name)
    ),
  }));
}

export function groupShopCatalog(items: AnyItem[]): ListGroup<AnyItem>[] {
  return groupGearByCategory(items, item => item);
}

export type InventoryEntry = InventoryState['items'][number];

export function groupInventoryCatalog(
  entries: InventoryEntry[]
): ListGroup<InventoryEntry>[] {
  return groupGearByCategory(entries, entry => entry.item);
}
