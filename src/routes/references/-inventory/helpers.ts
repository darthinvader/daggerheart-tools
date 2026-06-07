import { parseFilterChips } from '@/components/references/browser/filter-utils';
import type {
  ArmorModification,
  Consumable,
  Potion,
  Recipe,
  Relic,
  UtilityItem,
  WeaponModification,
} from '@/lib/schemas/equipment';

import { categoryLabels, categoryOrder } from './constants';
import type { InventoryItem } from './types';

export function getAllItems(
  utilityItems: UtilityItem[],
  consumables: Consumable[],
  potions: Potion[],
  relics: Relic[],
  weaponMods: WeaponModification[],
  armorMods: ArmorModification[],
  recipes: Recipe[]
): InventoryItem[] {
  const items: InventoryItem[] = [];
  for (const i of utilityItems) items.push({ type: 'utility', data: i });
  for (const i of consumables) items.push({ type: 'consumable', data: i });
  for (const i of potions) items.push({ type: 'potion', data: i });
  for (const i of relics) items.push({ type: 'relic', data: i });
  for (const i of weaponMods) items.push({ type: 'weapon-mod', data: i });
  for (const i of armorMods) items.push({ type: 'armor-mod', data: i });
  for (const i of recipes) items.push({ type: 'recipe', data: i });
  return items;
}

export async function loadInventoryItems(): Promise<InventoryItem[]> {
  const mod = await import('@/lib/data/equipment/items');
  return getAllItems(
    mod.ALL_UTILITY_ITEMS,
    mod.ALL_CONSUMABLES,
    mod.ALL_POTIONS,
    mod.ALL_RELICS,
    mod.ALL_WEAPON_MODIFICATIONS,
    mod.ALL_ARMOR_MODIFICATIONS,
    mod.ALL_RECIPES
  );
}

export function getInventoryId(item: InventoryItem): string {
  return `${item.type}-${item.data.name}`;
}

export function getInventoryName(item: InventoryItem): string {
  return item.data.name;
}

interface FilterState {
  category: Set<string>;
  rarity: Set<string>;
}

export function filterItems(
  items: InventoryItem[],
  search: string,
  filters: FilterState
): InventoryItem[] {
  const searchLower = search.toLowerCase();
  return items.filter(item => {
    if (search && !item.data.name.toLowerCase().includes(searchLower)) {
      let matches = false;
      if ('features' in item.data && Array.isArray(item.data.features)) {
        matches = item.data.features.some(
          f =>
            f.name.toLowerCase().includes(searchLower) ||
            f.description.toLowerCase().includes(searchLower)
        );
      }
      if ('effect' in item.data && typeof item.data.effect === 'string') {
        matches =
          matches || item.data.effect.toLowerCase().includes(searchLower);
      }
      if (!matches) return false;
    }
    if (filters.category.size > 0 && !filters.category.has(item.type)) {
      return false;
    }
    if (filters.rarity.size > 0 && !filters.rarity.has(item.data.rarity)) {
      return false;
    }
    return true;
  });
}

export function applyInventoryFilters(
  items: InventoryItem[],
  search: string,
  activeFilters: Set<string>
): InventoryItem[] {
  const parsed = parseFilterChips(activeFilters, ['cat', 'rarity']);
  return filterItems(items, search, {
    category: parsed.cat,
    rarity: parsed.rarity,
  });
}

type SortKey = 'name' | 'type' | 'rarity';

export const INVENTORY_SORTERS: Record<
  SortKey,
  (a: InventoryItem, b: InventoryItem) => number
> = {
  name: (a, b) => a.data.name.localeCompare(b.data.name),
  type: (a, b) => {
    const c = a.type.localeCompare(b.type);
    return c === 0 ? a.data.name.localeCompare(b.data.name) : c;
  },
  rarity: (a, b) => {
    const c = (a.data.rarity || '').localeCompare(b.data.rarity || '');
    return c === 0 ? a.data.name.localeCompare(b.data.name) : c;
  },
};

export function groupInventoryItems(items: InventoryItem[]) {
  const groups: Record<string, InventoryItem[]> = {
    utility: [],
    consumable: [],
    potion: [],
    relic: [],
    'weapon-mod': [],
    'armor-mod': [],
    recipe: [],
  };
  for (const item of items) groups[item.type].push(item);
  return groups;
}

export function getCategoryLabel(category: string) {
  return `${categoryLabels[category]}s`;
}

export function groupInventoryForList(items: InventoryItem[]) {
  const grouped = groupInventoryItems(items);
  return categoryOrder
    .map(key => ({
      label: getCategoryLabel(key),
      items: grouped[key],
    }))
    .filter(g => g.items.length > 0);
}

export function getItemSubtitle(item: InventoryItem): string {
  const { type, data } = item;
  if (type === 'utility') {
    const u = data as UtilityItem;
    return `Tier ${u.tier} · ${u.usageType}`;
  }
  if (type === 'consumable') return (data as Consumable).effect;
  if (type === 'potion') return (data as Potion).effect;
  if (type === 'relic') {
    const r = data as Relic;
    if (r.traitBonus) return `+${r.traitBonus.bonus} ${r.traitBonus.trait}`;
    if (r.experienceBonus) {
      return `+${r.experienceBonus.bonus} ${r.experienceBonus.experience}`;
    }
    return r.exclusivity;
  }
  if (type === 'weapon-mod') {
    return (data as WeaponModification).modificationType;
  }
  if (type === 'armor-mod') {
    return (data as ArmorModification).modificationType;
  }
  return `Creates: ${(data as Recipe).craftedItem}`;
}

function formatUtilityText(u: UtilityItem): string {
  let text = `Tier ${u.tier} · ${u.usageType}\n`;
  if (u.charges) text += `Charges: ${u.charges}\n`;
  if (u.rechargePeriod) {
    text += `Recharge: ${u.rechargePeriod.replace('_', ' ')}\n`;
  }
  text += u.features.map(f => `${f.name}: ${f.description}`).join('\n');
  return text;
}

function formatConsumableText(c: Consumable): string {
  let text = '';
  if (c.duration) text += `Duration: ${c.duration}\n`;
  text += `${c.effect}`;
  if (c.features.length > 0) {
    text += `\n${c.features.map(f => `${f.name}: ${f.description}`).join('\n')}`;
  }
  return text;
}

function formatPotionText(p: Potion): string {
  let text = `${p.potionType}\n`;
  if (p.duration) text += `Duration: ${p.duration}\n`;
  text += `${p.effect}`;
  return text;
}

function formatRelicText(r: Relic): string {
  let text = '';
  if (r.traitBonus) text += `+${r.traitBonus.bonus} ${r.traitBonus.trait}\n`;
  if (r.experienceBonus) {
    text += `+${r.experienceBonus.bonus} ${r.experienceBonus.experience}\n`;
  }
  text += r.features.map(f => `${f.name}: ${f.description}`).join('\n');
  text += `\n${r.exclusivity}`;
  return text;
}

function formatWeaponModText(m: WeaponModification): string {
  let text = `${m.modificationType}\n`;
  if (m.traitChange) {
    text += `Trait Change: ${m.traitChange.trait} - ${m.traitChange.description}\n`;
  }
  if (m.featureAdded) {
    text += `${m.featureAdded.name}: ${m.featureAdded.description}\n`;
  }
  text += m.features.map(f => `${f.name}: ${f.description}`).join('\n');
  return text;
}

function formatArmorModText(m: ArmorModification): string {
  let text = `${m.modificationType}\n`;
  if (m.featureAdded) {
    text += `${m.featureAdded.name}: ${m.featureAdded.description}\n`;
  }
  text += m.features.map(f => `${f.name}: ${f.description}`).join('\n');
  return text;
}

function formatRecipeText(r: Recipe): string {
  let text = `Creates: ${r.craftedItem}\n`;
  if (r.materials.length > 0) {
    text += `Materials:\n${r.materials.map(m => `- ${m}`).join('\n')}\n`;
  }
  text += `${r.instructions}`;
  if (r.downtimeRequired) text += '\nRequires Downtime';
  return text;
}

export function getItemCopyText(item: InventoryItem): string {
  const { type, data } = item;
  let text = `${data.name}\n${categoryLabels[type]} · ${data.rarity}\n`;

  switch (type) {
    case 'utility':
      text += formatUtilityText(data as UtilityItem);
      break;
    case 'consumable':
      text += formatConsumableText(data as Consumable);
      break;
    case 'potion':
      text += formatPotionText(data as Potion);
      break;
    case 'relic':
      text += formatRelicText(data as Relic);
      break;
    case 'weapon-mod':
      text += formatWeaponModText(data as WeaponModification);
      break;
    case 'armor-mod':
      text += formatArmorModText(data as ArmorModification);
      break;
    case 'recipe':
      text += formatRecipeText(data as Recipe);
      break;
  }

  return text;
}
