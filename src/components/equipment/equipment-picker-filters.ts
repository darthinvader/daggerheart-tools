import type { FilterChip } from '@/components/references/browser/filter-chip-bar';
import {
  buildTierFilterChips,
  filterBySearchText,
  parseFilterChips,
} from '@/components/references/browser/filter-utils';

export type EquipmentPickerKind = 'weapon' | 'armor' | 'wheelchair' | 'custom';

type WeaponLike = {
  name: string;
  tier: string;
  trait: string;
  range: string;
  damage: { type: string };
};

type ArmorLike = {
  name: string;
  tier: string;
  armorType?: string;
  baseScore: number;
  evasionModifier: number;
};

function uniqueSorted(values: string[]) {
  return [...new Set(values)].sort((a, b) => a.localeCompare(b));
}

function toggleChip(activeFilters: Set<string>, chipId: string): Set<string> {
  const next = new Set(activeFilters);
  if (next.has(chipId)) next.delete(chipId);
  else next.add(chipId);
  return next;
}

export function toggleEquipmentPickerFilter(
  activeFilters: Set<string>,
  chipId: string
) {
  return toggleChip(activeFilters, chipId);
}

export function formatPickerDamage(damage?: {
  count?: number;
  diceType?: number;
  modifier?: number;
  type: string;
}) {
  if (!damage) return '';
  if (damage.count == null || damage.diceType == null) return damage.type;
  const mod =
    (damage.modifier ?? 0) > 0
      ? `+${damage.modifier}`
      : (damage.modifier ?? 0) < 0
        ? `${damage.modifier}`
        : '';
  const type = damage.type === 'mag' ? 'mag' : 'phys';
  return `${damage.count}d${damage.diceType}${mod} ${type}`;
}

export function buildWeaponFilterChips(
  items: WeaponLike[],
  activeFilters: Set<string>
): FilterChip[] {
  const chips = buildTierFilterChips(
    uniqueSorted(items.map(item => item.tier)),
    activeFilters
  );

  for (const trait of uniqueSorted(items.map(item => item.trait))) {
    chips.push({
      id: `trait:${trait}`,
      label: trait,
      active: activeFilters.has(`trait:${trait}`),
    });
  }

  for (const range of uniqueSorted(items.map(item => item.range))) {
    chips.push({
      id: `range:${range}`,
      label: range,
      active: activeFilters.has(`range:${range}`),
    });
  }

  for (const damageType of uniqueSorted(items.map(item => item.damage.type))) {
    chips.push({
      id: `damage:${damageType}`,
      label: damageType === 'mag' ? 'Magic' : 'Physical',
      active: activeFilters.has(`damage:${damageType}`),
    });
  }

  return chips;
}

export function buildArmorFilterChips(
  items: ArmorLike[],
  activeFilters: Set<string>
): FilterChip[] {
  const chips = buildTierFilterChips(
    uniqueSorted(items.map(item => item.tier)),
    activeFilters
  );

  for (const armorType of uniqueSorted(
    items.map(item => item.armorType).filter(Boolean) as string[]
  )) {
    chips.push({
      id: `armorType:${armorType}`,
      label: armorType,
      active: activeFilters.has(`armorType:${armorType}`),
    });
  }

  return chips;
}

export function buildWheelchairFilterChips(
  items: WeaponLike[],
  activeFilters: Set<string>
): FilterChip[] {
  return buildWeaponFilterChips(items, activeFilters);
}

export function filterWeaponItems<T extends WeaponLike>(
  items: T[],
  search: string,
  activeFilters: Set<string>
): T[] {
  const parsed = parseFilterChips(activeFilters, [
    'tier',
    'trait',
    'range',
    'damage',
  ]);

  const chipFiltered = items.filter(item => {
    if (parsed.tier.size > 0 && !parsed.tier.has(item.tier)) return false;
    if (parsed.trait.size > 0 && !parsed.trait.has(item.trait)) return false;
    if (parsed.range.size > 0 && !parsed.range.has(item.range)) return false;
    if (parsed.damage.size > 0 && !parsed.damage.has(item.damage.type)) {
      return false;
    }
    return true;
  });

  return filterBySearchText(
    chipFiltered,
    search,
    item =>
      `${item.name} ${item.trait} ${item.range} ${formatPickerDamage(item.damage)}`.toLowerCase(),
    undefined,
    item => item.name,
    item => item.name
  );
}

export function filterArmorItems<T extends ArmorLike>(
  items: T[],
  search: string,
  activeFilters: Set<string>
): T[] {
  const parsed = parseFilterChips(activeFilters, ['tier', 'armorType']);

  const chipFiltered = items.filter(item => {
    if (parsed.tier.size > 0 && !parsed.tier.has(item.tier)) return false;
    if (
      parsed.armorType.size > 0 &&
      (!item.armorType || !parsed.armorType.has(item.armorType))
    ) {
      return false;
    }
    return true;
  });

  return filterBySearchText(
    chipFiltered,
    search,
    item =>
      `${item.name} ${item.armorType ?? ''} tier ${item.tier}`.toLowerCase(),
    undefined,
    item => item.name,
    item => item.name
  );
}

type CustomLike = {
  name: string;
  tier?: string;
  slotName?: string;
};

export function buildCustomFilterChips(
  items: CustomLike[],
  activeFilters: Set<string>
): FilterChip[] {
  const chips = buildTierFilterChips(
    uniqueSorted(items.map(item => item.tier).filter(Boolean) as string[]),
    activeFilters
  );

  for (const slotName of uniqueSorted(
    items.map(item => item.slotName).filter(Boolean) as string[]
  )) {
    chips.push({
      id: `slot:${slotName}`,
      label: slotName,
      active: activeFilters.has(`slot:${slotName}`),
    });
  }

  return chips;
}

export function filterCustomItems<T extends CustomLike>(
  items: T[],
  search: string,
  activeFilters: Set<string>
): T[] {
  const parsed = parseFilterChips(activeFilters, ['tier', 'slot']);

  const chipFiltered = items.filter(item => {
    if (parsed.tier.size > 0 && (!item.tier || !parsed.tier.has(item.tier))) {
      return false;
    }
    if (
      parsed.slot.size > 0 &&
      (!item.slotName || !parsed.slot.has(item.slotName))
    ) {
      return false;
    }
    return true;
  });

  return filterBySearchText(
    chipFiltered,
    search,
    item => `${item.name} ${item.slotName ?? ''}`.toLowerCase(),
    undefined,
    item => item.name,
    item => item.name
  );
}

export function buildPickerFilterChips(
  kind: EquipmentPickerKind,
  items: unknown[],
  activeFilters: Set<string>
): FilterChip[] {
  switch (kind) {
    case 'weapon':
      return buildWeaponFilterChips(items as WeaponLike[], activeFilters);
    case 'armor':
      return buildArmorFilterChips(items as ArmorLike[], activeFilters);
    case 'wheelchair':
      return buildWheelchairFilterChips(items as WeaponLike[], activeFilters);
    case 'custom':
      return buildCustomFilterChips(items as CustomLike[], activeFilters);
  }
}

export function filterPickerItems<T extends { name: string }>(
  kind: EquipmentPickerKind,
  items: T[],
  search: string,
  activeFilters: Set<string>
): T[] {
  switch (kind) {
    case 'weapon':
    case 'wheelchair':
      return filterWeaponItems(
        items as unknown as WeaponLike[],
        search,
        activeFilters
      ) as unknown as T[];
    case 'armor':
      return filterArmorItems(
        items as unknown as ArmorLike[],
        search,
        activeFilters
      ) as unknown as T[];
    case 'custom':
      return filterCustomItems(
        items as unknown as CustomLike[],
        search,
        activeFilters
      ) as unknown as T[];
  }
}

type HomebrewEquipmentContent = {
  name: string;
  tier?: string;
  trait?: string;
  range?: string;
  damage?: { type: string };
  armorType?: string;
};

export function buildHomebrewPickerFilterChips(
  kind: EquipmentPickerKind,
  items: Array<{ content: unknown }>,
  activeFilters: Set<string>
): FilterChip[] {
  const extracted = items.map(item => item.content as HomebrewEquipmentContent);
  return buildPickerFilterChips(kind, extracted, activeFilters);
}

export function filterHomebrewPickerItems(
  kind: EquipmentPickerKind,
  items: Array<{ content: unknown }>,
  activeFilters: Set<string>
): Array<{ content: unknown }> {
  if (activeFilters.size === 0) return items;

  const extracted = items.map(item => item.content as HomebrewEquipmentContent);
  const filtered = filterPickerItems(kind, extracted, '', activeFilters);
  const names = new Set(filtered.map(item => item.name));
  return items.filter(item =>
    names.has((item.content as HomebrewEquipmentContent).name)
  );
}
