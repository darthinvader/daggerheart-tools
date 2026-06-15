import type { AnyItem } from '@/lib/schemas/equipment';

export function makeItem(name: string, maxQuantity = 1): AnyItem {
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
