import type {
  ArmorModification,
  Consumable,
  Potion,
  Recipe,
  Relic,
  UtilityItem,
  WeaponModification,
} from '@/lib/schemas/equipment';

export type InventoryItem =
  | { type: 'utility'; data: UtilityItem }
  | { type: 'consumable'; data: Consumable }
  | { type: 'potion'; data: Potion }
  | { type: 'relic'; data: Relic }
  | { type: 'weapon-mod'; data: WeaponModification }
  | { type: 'armor-mod'; data: ArmorModification }
  | { type: 'recipe'; data: Recipe };
