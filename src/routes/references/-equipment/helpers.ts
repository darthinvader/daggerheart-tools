import {
  buildTierFilterChips,
  parseFilterChips,
  searchFilterItems,
} from '@/components/references/browser/filter-utils';
import type { BaseFeature, FeatureStatModifiers } from '@/lib/schemas/core';
import type {
  CombatWheelchair,
  PrimaryWeapon,
  SecondaryWeapon,
  SpecialArmor,
  StandardArmor,
} from '@/lib/schemas/equipment';

import { equipmentTypeLabels } from './constants';
import type { EquipmentItem } from './types';

export function formatDamage(damage: PrimaryWeapon['damage']): string {
  const { count, diceType, modifier, type } = damage;
  const modStr =
    modifier > 0 ? `+${modifier}` : modifier < 0 ? `${modifier}` : '';
  const typeStr = type === 'phy' ? 'phys' : 'mag';
  return `${count}d${diceType}${modStr} ${typeStr}`;
}

export function formatDamageFull(damage: PrimaryWeapon['damage']): string {
  const { count, diceType, modifier, type } = damage;
  const modStr =
    modifier > 0 ? `+${modifier}` : modifier < 0 ? `${modifier}` : '';
  const typeStr = type === 'phy' ? 'physical' : 'magical';
  return `${count}d${diceType}${modStr} ${typeStr}`;
}

const MODIFIER_TRAIT_ORDER: Array<
  keyof NonNullable<FeatureStatModifiers['traits']>
> = ['Agility', 'Strength', 'Finesse', 'Instinct', 'Presence', 'Knowledge'];

function formatExplicitModifier(
  modifiers: FeatureStatModifiers | undefined
): { modifier: string; isPositive: boolean } | null {
  if (!modifiers) return null;
  const parts: string[] = [];
  const values: number[] = [];
  const push = (value: number | undefined, label: string) => {
    if (typeof value !== 'number' || value === 0) return;
    const sign = value > 0 ? '+' : '−';
    parts.push(`${sign}${Math.abs(value)} ${label}`);
    values.push(value);
  };
  push(modifiers.attackRolls, 'attack');
  push(modifiers.spellcastRolls, 'spellcast');
  push(modifiers.armorScore, 'armor');
  push(modifiers.evasion, 'evasion');
  push(modifiers.proficiency, 'proficiency');
  push(modifiers.majorThreshold, 'major');
  push(modifiers.severeThreshold, 'severe');
  if (modifiers.traits) {
    for (const trait of MODIFIER_TRAIT_ORDER) {
      push(modifiers.traits[trait], trait);
    }
  }
  if (parts.length === 0) return null;
  return { modifier: parts.join('; '), isPositive: values.every(v => v >= 0) };
}

export function parseFeatureModifier(feature: BaseFeature): {
  modifier: string;
  isPositive: boolean;
} | null {
  const explicit = formatExplicitModifier(feature.modifiers);
  if (explicit) return explicit;
  const match = feature.description.match(
    /([+−-])(\d+)\s+to\s+(\w+(?:\s+\w+)?)/i
  );
  if (!match) return null;
  const [, sign, value, stat] = match;
  const isPositive = sign === '+';
  return { modifier: `${isPositive ? '+' : '−'}${value} ${stat}`, isPositive };
}

export function getFeatureModifiers(
  features: BaseFeature[] | undefined
): Array<{
  name: string;
  modifier: string;
  isPositive: boolean;
  description: string;
}> {
  if (!features) return [];
  return features
    .map(f => {
      const parsed = parseFeatureModifier(f);
      if (!parsed) return null;
      return { name: f.name, description: f.description, ...parsed };
    })
    .filter(Boolean) as Array<{
    name: string;
    modifier: string;
    isPositive: boolean;
    description: string;
  }>;
}

export function getNonModifierFeatures(
  features: BaseFeature[] | undefined
): Array<{ name: string; description: string }> {
  if (!features) return [];
  const seen = new Set<string>();
  return features
    .filter(f => !parseFeatureModifier(f))
    .filter(f => {
      const key = f.name.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .map(f => ({ name: f.name, description: f.description }));
}

export function getEquipmentId(item: EquipmentItem): string {
  return `${item.type}-${item.data.name}`;
}

export function getEquipmentSearchText(item: EquipmentItem): string {
  return getDetailCopyText(item).toLowerCase();
}

export function getAllItems(
  primaryWeapons: PrimaryWeapon[],
  secondaryWeapons: SecondaryWeapon[],
  armor: Array<StandardArmor | SpecialArmor>,
  combatWheelchairs: CombatWheelchair[]
): EquipmentItem[] {
  const items: EquipmentItem[] = [];
  for (const w of primaryWeapons) items.push({ type: 'primary', data: w });
  for (const w of secondaryWeapons) items.push({ type: 'secondary', data: w });
  for (const a of armor) items.push({ type: 'armor', data: a });
  for (const c of combatWheelchairs)
    items.push({ type: 'wheelchair', data: c });
  return items;
}

export async function loadEquipmentItems(): Promise<EquipmentItem[]> {
  const bundle = await import('@/lib/data/equipment/equipment-bundle');
  return getAllItems(
    bundle.ALL_PRIMARY_WEAPONS,
    bundle.ALL_SECONDARY_WEAPONS,
    bundle.ALL_ARMOR,
    bundle.ALL_COMBAT_WHEELCHAIRS
  );
}

export function getDetailCopyText(item: EquipmentItem): string {
  const { type, data } = item;
  const lines: string[] = [];
  lines.push(data.name);

  if (type === 'armor') {
    const armor = data as StandardArmor | SpecialArmor;
    const isStandard = 'isStandard' in armor && armor.isStandard;
    lines.push(
      `Armor · Tier ${armor.tier} · ${armor.armorType} ${isStandard ? '(Standard)' : '(Special)'}`
    );
    lines.push(
      `Armor Score: ${armor.baseScore} · Evasion: ${armor.evasionModifier >= 0 ? '+' : ''}${armor.evasionModifier}`
    );
    lines.push(
      `Major: ${armor.baseThresholds.major}+ · Severe: ${armor.baseThresholds.severe}+`
    );
  } else if (type === 'wheelchair') {
    const w = data as CombatWheelchair;
    lines.push(`Combat Wheelchair · Tier ${w.tier} · ${w.frameType}`);
    lines.push(`Damage: ${formatDamageFull(w.damage)}`);
    lines.push(`Range: ${w.range} · ${w.burden}`);
  } else {
    const w = data as PrimaryWeapon | SecondaryWeapon;
    const typeLabel = equipmentTypeLabels[type];
    lines.push(`${typeLabel} · Tier ${w.tier} · ${w.trait}`);
    lines.push(`Damage: ${formatDamageFull(w.damage)}`);
    lines.push(`Range: ${w.range} · ${w.burden}`);
  }

  const features = getNonModifierFeatures(data.features ?? []);
  const mods = getFeatureModifiers(data.features ?? []);
  const featureLines: string[] = [];
  for (const mod of mods) {
    featureLines.push(`${mod.name} (${mod.modifier})`);
  }
  for (const f of features) {
    featureLines.push(f.name);
  }
  if (featureLines.length > 0) {
    lines.push(`Features: ${featureLines.join(', ')}`);
  }

  return lines.join('\n');
}

interface FilterState {
  category: Set<string>;
  tier: Set<string>;
  trait: Set<string>;
  damageType: Set<string>;
  range: Set<string>;
}

function buildFilterState(activeFilters: Set<string>): FilterState {
  const parsed = parseFilterChips(activeFilters, [
    'cat',
    'tier',
    'trait',
    'damage',
    'range',
  ]);
  return {
    category: parsed.cat,
    tier: parsed.tier,
    trait: parsed.trait,
    damageType: parsed.damage,
    range: parsed.range,
  };
}

function matchesWeaponFilters(
  item: EquipmentItem,
  filters: ReturnType<typeof buildFilterState>
): boolean {
  if (item.type === 'armor') return false;
  const w = item.data as PrimaryWeapon | SecondaryWeapon | CombatWheelchair;
  if (filters.trait.size > 0 && !filters.trait.has(w.trait)) return false;
  if (filters.damageType.size > 0 && !filters.damageType.has(w.damage.type))
    return false;
  if (filters.range.size > 0 && !filters.range.has(w.range)) return false;
  return true;
}

export function filterItems(
  items: EquipmentItem[],
  search: string,
  activeFilters: Set<string>
): EquipmentItem[] {
  const filters = buildFilterState(activeFilters);
  const chipFiltered = items.filter(item => {
    if (filters.category.size > 0 && !filters.category.has(item.type))
      return false;
    if (filters.tier.size > 0 && !filters.tier.has(item.data.tier))
      return false;
    const hasWeaponFilter =
      filters.trait.size > 0 ||
      filters.damageType.size > 0 ||
      filters.range.size > 0;
    if (hasWeaponFilter && !matchesWeaponFilters(item, filters)) return false;
    return true;
  });

  if (!search.trim()) return chipFiltered;

  return searchFilterItems(
    chipFiltered,
    search,
    getEquipmentSearchText,
    getEquipmentId
  ).items;
}

export function generateFilterChips(
  _items: EquipmentItem[],
  activeFilters: Set<string>
) {
  const chips = [];
  chips.push(
    {
      id: 'cat:primary',
      label: 'Primary Weapons',
      active: activeFilters.has('cat:primary'),
    },
    {
      id: 'cat:secondary',
      label: 'Secondary Weapons',
      active: activeFilters.has('cat:secondary'),
    },
    { id: 'cat:armor', label: 'Armor', active: activeFilters.has('cat:armor') },
    {
      id: 'cat:wheelchair',
      label: 'Wheelchairs',
      active: activeFilters.has('cat:wheelchair'),
    }
  );
  chips.push(...buildTierFilterChips(['1', '2', '3', '4'], activeFilters));
  const traits = [
    'Agility',
    'Strength',
    'Finesse',
    'Instinct',
    'Presence',
    'Knowledge',
  ];
  for (const trait of traits) {
    chips.push({
      id: `trait:${trait}`,
      label: trait,
      active: activeFilters.has(`trait:${trait}`),
    });
  }
  return chips;
}

type SortKey = 'name' | 'tier' | 'type' | 'trait';

export const EQUIPMENT_SORTERS: Record<
  SortKey,
  (a: EquipmentItem, b: EquipmentItem) => number
> = {
  name: (a, b) => a.data.name.localeCompare(b.data.name),
  tier: (a, b) => {
    const c = a.data.tier.localeCompare(b.data.tier);
    return c === 0 ? a.data.name.localeCompare(b.data.name) : c;
  },
  type: (a, b) => {
    const c = a.type.localeCompare(b.type);
    return c === 0 ? a.data.name.localeCompare(b.data.name) : c;
  },
  trait: (a, b) => {
    const tA = 'trait' in a.data ? (a.data.trait ?? '') : '';
    const tB = 'trait' in b.data ? (b.data.trait ?? '') : '';
    const c = tA.localeCompare(tB);
    return c === 0 ? a.data.name.localeCompare(b.data.name) : c;
  },
};

export function groupItems(items: EquipmentItem[]) {
  const groups: Record<string, EquipmentItem[]> = {
    primary: [],
    secondary: [],
    armor: [],
    wheelchair: [],
  };
  for (const item of items) groups[item.type].push(item);
  const order: Array<keyof typeof groups> = [
    'primary',
    'secondary',
    'armor',
    'wheelchair',
  ];
  return order
    .map(key => ({
      label: getCategoryLabel(key),
      items: groups[key],
    }))
    .filter(g => g.items.length > 0);
}

function getCategoryLabel(category: string) {
  switch (category) {
    case 'primary':
      return 'Primary Weapons';
    case 'secondary':
      return 'Secondary Weapons';
    case 'armor':
      return 'Armor';
    default:
      return 'Combat Wheelchairs';
  }
}

export function getItemSubtitle(item: EquipmentItem): string {
  const { type, data } = item;
  if (type === 'armor') {
    const a = data as StandardArmor | SpecialArmor;
    return `AS ${a.baseScore} · EV ${a.evasionModifier >= 0 ? '+' : ''}${a.evasionModifier}`;
  }
  const w = data as PrimaryWeapon | SecondaryWeapon | CombatWheelchair;
  return `${formatDamage(w.damage)} · ${w.trait} · ${w.range}`;
}
