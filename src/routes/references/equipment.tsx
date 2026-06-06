// Equipment reference page — Browser pattern
// Compact list + detail panel. No cards, no sidebar, no collapsibles.

import { createFileRoute } from '@tanstack/react-router';
import { ChevronDown, ChevronRight, Shield, Sword } from 'lucide-react';
import * as React from 'react';
import { z } from 'zod';

import {
  CompactListItem,
  ReferencePage,
  type ReferencePageConfig,
} from '@/components/references/browser';
import type { ComparisonItem } from '@/components/references/compare-context';
import { Badge } from '@/components/ui/badge';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  ALL_ARMOR,
  ALL_COMBAT_WHEELCHAIRS,
  ALL_PRIMARY_WEAPONS,
  ALL_SECONDARY_WEAPONS,
} from '@/lib/data/equipment';
import type { BaseFeature, FeatureStatModifiers } from '@/lib/schemas/core';
import type {
  CombatWheelchair,
  PrimaryWeapon,
  SecondaryWeapon,
  SpecialArmor,
  StandardArmor,
} from '@/lib/schemas/equipment';
import { tierColors } from '@/lib/utils/tier-colors';

export const Route = createFileRoute('/references/equipment')({
  component: EquipmentReferencePage,
  validateSearch: search =>
    z
      .object({
        q: z.string().optional().catch(undefined),
        sort: z
          .enum(['name', 'tier', 'type', 'trait'])
          .optional()
          .catch(undefined),
        dir: z.enum(['asc', 'desc']).optional().catch(undefined),
        f: z.string().optional().catch(undefined),
      })
      .parse(search),
});

type EquipmentItem =
  | { type: 'primary'; data: PrimaryWeapon }
  | { type: 'secondary'; data: SecondaryWeapon }
  | { type: 'armor'; data: StandardArmor | SpecialArmor }
  | { type: 'wheelchair'; data: CombatWheelchair };

// ─── Color mappings ───

const tierDotColors: Record<string, string> = {
  '1': 'bg-emerald-500',
  '2': 'bg-blue-500',
  '3': 'bg-purple-500',
  '4': 'bg-amber-500',
};

const traitColors: Record<string, string> = {
  Agility:
    'bg-green-500/10 text-green-700 dark:text-green-400 border-green-500/30',
  Strength: 'bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/30',
  Finesse: 'bg-sky-500/10 text-sky-700 dark:text-sky-400 border-sky-500/30',
  Instinct:
    'bg-yellow-500/10 text-yellow-700 dark:text-yellow-400 border-yellow-500/30',
  Presence:
    'bg-pink-500/10 text-pink-700 dark:text-pink-400 border-pink-500/30',
  Knowledge:
    'bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border-indigo-500/30',
};

const damageTypeColors: Record<string, string> = {
  phy: 'bg-orange-500/10 text-orange-700 dark:text-orange-400 border-orange-500/30',
  mag: 'bg-violet-500/10 text-violet-700 dark:text-violet-400 border-violet-500/30',
};

const equipmentTypeGradients: Record<EquipmentItem['type'], string> = {
  primary: 'from-red-500 to-rose-600',
  secondary: 'from-blue-500 to-sky-600',
  armor: 'from-slate-500 to-zinc-600',
  wheelchair: 'from-purple-500 to-violet-600',
};

const equipmentTypeLabels: Record<EquipmentItem['type'], string> = {
  primary: 'Primary Weapon',
  secondary: 'Secondary Weapon',
  armor: 'Armor',
  wheelchair: 'Combat Wheelchair',
};

const typeColorStripe: Record<EquipmentItem['type'], string> = {
  primary: 'bg-red-500',
  secondary: 'bg-blue-500',
  armor: 'bg-slate-500',
  wheelchair: 'bg-purple-500',
};

// ─── Helpers ───

function formatDamage(damage: PrimaryWeapon['damage']): string {
  const { count, diceType, modifier, type } = damage;
  const modStr =
    modifier > 0 ? `+${modifier}` : modifier < 0 ? `${modifier}` : '';
  const typeStr = type === 'phy' ? 'phys' : 'mag';
  return `${count}d${diceType}${modStr} ${typeStr}`;
}

function formatDamageFull(damage: PrimaryWeapon['damage']): string {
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

function parseFeatureModifier(feature: BaseFeature): {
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

function getFeatureModifiers(features: BaseFeature[] | undefined): Array<{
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

function getNonModifierFeatures(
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

function getEquipmentId(item: EquipmentItem): string {
  return `${item.type}-${item.data.name}`;
}

function getAllItems(): EquipmentItem[] {
  const items: EquipmentItem[] = [];
  for (const w of ALL_PRIMARY_WEAPONS) items.push({ type: 'primary', data: w });
  for (const w of ALL_SECONDARY_WEAPONS)
    items.push({ type: 'secondary', data: w });
  for (const a of ALL_ARMOR) items.push({ type: 'armor', data: a });
  for (const c of ALL_COMBAT_WHEELCHAIRS)
    items.push({ type: 'wheelchair', data: c });
  return items;
}

function getDetailCopyText(item: EquipmentItem): string {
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

// ─── Filtering ───

interface FilterState {
  category: Set<string>;
  tier: Set<string>;
  trait: Set<string>;
  damageType: Set<string>;
  range: Set<string>;
}

function buildFilterState(activeFilters: Set<string>): FilterState {
  const state: FilterState = {
    category: new Set(),
    tier: new Set(),
    trait: new Set(),
    damageType: new Set(),
    range: new Set(),
  };
  for (const id of activeFilters) {
    const [type, value] = id.split(':');
    if (type === 'cat') state.category.add(value);
    if (type === 'tier') state.tier.add(value);
    if (type === 'trait') state.trait.add(value);
    if (type === 'damage') state.damageType.add(value);
    if (type === 'range') state.range.add(value);
  }
  return state;
}

function filterItems(
  items: EquipmentItem[],
  search: string,
  activeFilters: Set<string>
): EquipmentItem[] {
  const searchLower = search.toLowerCase();
  const filters = buildFilterState(activeFilters);
  return items.filter(item => {
    if (search && !item.data.name.toLowerCase().includes(searchLower))
      return false;
    if (filters.category.size > 0 && !filters.category.has(item.type))
      return false;
    if (filters.tier.size > 0 && !filters.tier.has(item.data.tier))
      return false;
    if (filters.trait.size > 0) {
      if (item.type === 'armor') return false;
      const w = item.data as PrimaryWeapon | SecondaryWeapon | CombatWheelchair;
      if (!filters.trait.has(w.trait)) return false;
    }
    if (filters.damageType.size > 0) {
      if (item.type === 'armor') return false;
      const w = item.data as PrimaryWeapon | SecondaryWeapon | CombatWheelchair;
      if (!filters.damageType.has(w.damage.type)) return false;
    }
    if (filters.range.size > 0) {
      if (item.type === 'armor') return false;
      const w = item.data as PrimaryWeapon | SecondaryWeapon | CombatWheelchair;
      if (!filters.range.has(w.range)) return false;
    }
    return true;
  });
}

function generateFilterChips(
  _items: EquipmentItem[],
  activeFilters: Set<string>
) {
  const chips = [];
  // Categories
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
  // Tiers
  chips.push(
    { id: 'tier:1', label: 'Tier 1', active: activeFilters.has('tier:1') },
    { id: 'tier:2', label: 'Tier 2', active: activeFilters.has('tier:2') },
    { id: 'tier:3', label: 'Tier 3', active: activeFilters.has('tier:3') },
    { id: 'tier:4', label: 'Tier 4', active: activeFilters.has('tier:4') }
  );
  // Traits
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

// ─── Sorting ───

type SortKey = 'name' | 'tier' | 'type' | 'trait';

const SORTERS: Record<SortKey, (a: EquipmentItem, b: EquipmentItem) => number> =
  {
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

// ─── Grouping ───

function groupItems(items: EquipmentItem[]) {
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

// ─── List item subtitle generator ───

function getItemSubtitle(item: EquipmentItem): string {
  const { type, data } = item;
  if (type === 'armor') {
    const a = data as StandardArmor | SpecialArmor;
    return `AS ${a.baseScore} · EV ${a.evasionModifier >= 0 ? '+' : ''}${a.evasionModifier}`;
  }
  const w = data as PrimaryWeapon | SecondaryWeapon | CombatWheelchair;
  return `${formatDamage(w.damage)} · ${w.trait} · ${w.range}`;
}

// ─── Detail Components (reused) ───

function CollapsibleFeatureList({
  features,
}: {
  features: Array<{ name: string; description: string }>;
}) {
  const [isOpen, setIsOpen] = React.useState(true);
  if (!features || features.length === 0) return null;
  const mods = getFeatureModifiers(features);
  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <CollapsibleTrigger asChild>
        <button className="bg-muted/30 hover:bg-muted/50 flex w-full items-center justify-between rounded-lg border p-3 transition-colors">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold">Features ({features.length})</h3>
            {!isOpen && mods.length > 0 && (
              <div className="flex gap-1">
                {mods.map((m, i) => (
                  <Badge
                    key={i}
                    variant="outline"
                    className={`py-0 text-xs ${
                      m.isPositive
                        ? 'border-green-500/50 bg-green-500/10 text-green-700 dark:text-green-400'
                        : 'border-red-500/50 bg-red-500/10 text-red-700 dark:text-red-400'
                    }`}
                  >
                    {m.modifier}
                  </Badge>
                ))}
              </div>
            )}
          </div>
          {isOpen ? (
            <ChevronDown className="text-muted-foreground size-4" />
          ) : (
            <ChevronRight className="text-muted-foreground size-4" />
          )}
        </button>
      </CollapsibleTrigger>
      <CollapsibleContent className="space-y-2 pt-2">
        {features.map((feature, idx) => {
          const mod = parseFeatureModifier(feature);
          return (
            <div key={idx} className="bg-muted/30 rounded-lg border p-3">
              <div className="flex items-center gap-2">
                <span className="text-primary font-medium">{feature.name}</span>
                {mod && (
                  <Badge
                    variant="outline"
                    className={`py-0 text-xs ${
                      mod.isPositive
                        ? 'border-green-500/50 bg-green-500/10 text-green-700 dark:text-green-400'
                        : 'border-red-500/50 bg-red-500/10 text-red-700 dark:text-red-400'
                    }`}
                  >
                    {mod.modifier}
                  </Badge>
                )}
              </div>
              <div className="text-muted-foreground text-sm">
                {feature.description}
              </div>
            </div>
          );
        })}
      </CollapsibleContent>
    </Collapsible>
  );
}

function ItemDetailHeader({
  type,
  name,
  tier,
  secondaryBadge,
}: {
  type: EquipmentItem['type'];
  name: string;
  tier: string;
  secondaryBadge: string;
}) {
  const gradient = equipmentTypeGradients[type];
  const typeLabel = equipmentTypeLabels[type];
  const secondaryTooltip =
    type === 'armor'
      ? 'Armor type'
      : type === 'wheelchair'
        ? 'Frame type'
        : 'Weapon trait';

  return (
    <div className={`mb-4 rounded-xl bg-gradient-to-r p-5 ${gradient}`}>
      <div className="rounded-lg bg-black/30 p-4">
        <h2 className="text-xl font-bold text-white drop-shadow">{name}</h2>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <Badge className="cursor-help border-slate-900/40 bg-slate-900/80 text-white">
                {typeLabel}
              </Badge>
            </TooltipTrigger>
            <TooltipContent side="bottom">Equipment category</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Badge className="cursor-help border-slate-900/40 bg-slate-900/80 text-white">
                Tier {tier}
              </Badge>
            </TooltipTrigger>
            <TooltipContent side="bottom">Item tier</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Badge className="cursor-help border-slate-900/40 bg-slate-900/80 text-white">
                {secondaryBadge}
              </Badge>
            </TooltipTrigger>
            <TooltipContent side="bottom">{secondaryTooltip}</TooltipContent>
          </Tooltip>
        </div>
      </div>
    </div>
  );
}

const ItemDetail = React.memo(function ItemDetail({
  item,
}: {
  item: EquipmentItem;
}) {
  const { type, data } = item;

  if (type === 'armor') {
    const armor = data as StandardArmor | SpecialArmor;
    const isStandard = 'isStandard' in armor && armor.isStandard;
    return (
      <div className="space-y-5">
        <ItemDetailHeader
          type={type}
          name={armor.name}
          tier={armor.tier}
          secondaryBadge={`${armor.armorType} ${isStandard ? '(Standard)' : '(Special)'}`}
        />
        <div className="bg-card rounded-lg border p-4">
          <Tooltip>
            <TooltipTrigger asChild>
              <h4 className="text-muted-foreground mb-2 cursor-help text-xs font-medium tracking-wide uppercase">
                Quick Summary
              </h4>
            </TooltipTrigger>
            <TooltipContent side="top">
              Brief overview of item stats
            </TooltipContent>
          </Tooltip>
          <p className="text-sm">
            AS {armor.baseScore} · EV {armor.evasionModifier >= 0 ? '+' : ''}
            {armor.evasionModifier} · {armor.armorType}
          </p>
        </div>
        <div className="bg-card rounded-lg border p-4">
          <Tooltip>
            <TooltipTrigger asChild>
              <h4 className="text-muted-foreground mb-2 cursor-help text-xs font-medium tracking-wide uppercase">
                Core Stats
              </h4>
            </TooltipTrigger>
            <TooltipContent side="top">
              Primary defensive statistics
            </TooltipContent>
          </Tooltip>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-muted/50 rounded p-4 text-center">
              <div className="text-muted-foreground text-xs">Armor Score</div>
              <div className="text-2xl font-bold">{armor.baseScore}</div>
            </div>
            <div className="bg-muted/50 rounded p-4 text-center">
              <div className="text-muted-foreground text-xs">Evasion</div>
              <div className="text-2xl font-bold">
                {armor.evasionModifier >= 0 ? '+' : ''}
                {armor.evasionModifier}
              </div>
            </div>
          </div>
        </div>
        <div className="bg-card rounded-lg border p-4">
          <Tooltip>
            <TooltipTrigger asChild>
              <h4 className="text-muted-foreground mb-2 cursor-help text-xs font-medium tracking-wide uppercase">
                Damage Thresholds
              </h4>
            </TooltipTrigger>
            <TooltipContent side="top">
              Threshold values for Major and Severe damage
            </TooltipContent>
          </Tooltip>
          <div className="flex flex-wrap gap-2">
            <Badge
              variant="outline"
              className="bg-amber-500/10 text-amber-700 dark:text-amber-400"
            >
              Major: {armor.baseThresholds.major}+
            </Badge>
            <Badge
              variant="outline"
              className="bg-red-500/10 text-red-700 dark:text-red-400"
            >
              Severe: {armor.baseThresholds.severe}+
            </Badge>
          </div>
        </div>
        <CollapsibleFeatureList features={armor.features ?? []} />
      </div>
    );
  }

  if (type === 'wheelchair') {
    const w = data as CombatWheelchair;
    return (
      <div className="space-y-5">
        <ItemDetailHeader
          type={type}
          name={w.name}
          tier={w.tier}
          secondaryBadge={w.frameType}
        />
        <div className="bg-card rounded-lg border p-4">
          <Tooltip>
            <TooltipTrigger asChild>
              <h4 className="text-muted-foreground mb-2 cursor-help text-xs font-medium tracking-wide uppercase">
                Quick Summary
              </h4>
            </TooltipTrigger>
            <TooltipContent side="top">
              Brief overview of item stats
            </TooltipContent>
          </Tooltip>
          <p className="text-sm">
            {formatDamage(w.damage)} · {w.trait} · {w.range} · {w.burden}
          </p>
        </div>
        <div className="bg-card rounded-lg border p-4">
          <Tooltip>
            <TooltipTrigger asChild>
              <h4 className="text-muted-foreground mb-2 cursor-help text-xs font-medium tracking-wide uppercase">
                Combat Properties
              </h4>
            </TooltipTrigger>
            <TooltipContent side="top">Weapon combat attributes</TooltipContent>
          </Tooltip>
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline" className={traitColors[w.trait]}>
              {w.trait}
            </Badge>
            <Badge variant="outline">{w.range}</Badge>
            <Badge variant="outline">{w.burden}</Badge>
          </div>
        </div>
        <div className="bg-card rounded-lg border p-4">
          <Tooltip>
            <TooltipTrigger asChild>
              <h4 className="text-muted-foreground mb-2 cursor-help text-xs font-medium tracking-wide uppercase">
                Damage
              </h4>
            </TooltipTrigger>
            <TooltipContent side="top">Base weapon damage roll</TooltipContent>
          </Tooltip>
          <Badge className={`text-base ${damageTypeColors[w.damage.type]}`}>
            {formatDamage(w.damage)}
          </Badge>
        </div>
        <CollapsibleFeatureList features={w.features ?? []} />
      </div>
    );
  }

  const w = data as PrimaryWeapon | SecondaryWeapon;
  return (
    <div className="space-y-5">
      <ItemDetailHeader
        type={type}
        name={w.name}
        tier={w.tier}
        secondaryBadge={w.trait}
      />
      <div className="bg-card rounded-lg border p-4">
        <Tooltip>
          <TooltipTrigger asChild>
            <h4 className="text-muted-foreground mb-2 cursor-help text-xs font-medium tracking-wide uppercase">
              Quick Summary
            </h4>
          </TooltipTrigger>
          <TooltipContent side="top">
            Brief overview of item stats
          </TooltipContent>
        </Tooltip>
        <p className="text-sm">
          {formatDamage(w.damage)} · {w.trait} · {w.range} · {w.burden}
        </p>
      </div>
      <div className="bg-card rounded-lg border p-4">
        <Tooltip>
          <TooltipTrigger asChild>
            <h4 className="text-muted-foreground mb-2 cursor-help text-xs font-medium tracking-wide uppercase">
              Combat Properties
            </h4>
          </TooltipTrigger>
          <TooltipContent side="top">Weapon combat attributes</TooltipContent>
        </Tooltip>
        <div className="flex flex-wrap gap-2">
          <Badge variant="outline" className={traitColors[w.trait]}>
            {w.trait}
          </Badge>
          <Badge variant="outline">{w.range}</Badge>
          <Badge variant="outline">{w.burden}</Badge>
        </div>
      </div>
      <div className="bg-card rounded-lg border p-4">
        <Tooltip>
          <TooltipTrigger asChild>
            <h4 className="text-muted-foreground mb-2 cursor-help text-xs font-medium tracking-wide uppercase">
              Damage
            </h4>
          </TooltipTrigger>
          <TooltipContent side="top">Base weapon damage roll</TooltipContent>
        </Tooltip>
        <Badge className={`text-base ${damageTypeColors[w.damage.type]}`}>
          {formatDamage(w.damage)}
        </Badge>
      </div>
      <CollapsibleFeatureList features={w.features ?? []} />
    </div>
  );
});

// ─── List Item Renderer ───

function EquipmentListItem({
  item,
  isSelected,
  onClick,
  compareButton,
}: {
  item: EquipmentItem;
  isSelected: boolean;
  onClick: () => void;
  compareButton: React.ReactNode;
}) {
  const { type, data } = item;
  const isWeapon =
    type === 'primary' || type === 'secondary' || type === 'wheelchair';

  return (
    <CompactListItem
      id={getEquipmentId(item)}
      isSelected={isSelected}
      onClick={onClick}
      colorStripe={typeColorStripe[type]}
      icon={
        type === 'armor' ? (
          <Shield className="size-4" />
        ) : (
          <Sword className="size-4" />
        )
      }
      title={data.name}
      subtitle={getItemSubtitle(item)}
      badges={[
        <Badge key="tier" className={tierColors[data.tier]} variant="outline">
          T{data.tier}
        </Badge>,
      ]}
      rightContent={
        <div className="flex items-center gap-1.5">
          {isWeapon && (
            <Badge
              variant="outline"
              className={`shrink-0 text-[10px] ${
                traitColors[
                  (data as PrimaryWeapon | SecondaryWeapon | CombatWheelchair)
                    .trait
                ]
              }`}
            >
              {
                (data as PrimaryWeapon | SecondaryWeapon | CombatWheelchair)
                  .trait
              }
            </Badge>
          )}
          {compareButton}
        </div>
      }
    />
  );
}

// ─── Page Config ───

const config: ReferencePageConfig<EquipmentItem> = {
  routePath: '/references/equipment',
  routeName: 'equipment',
  title: 'equipment',
  items: getAllItems(),
  getId: getEquipmentId,
  getName: item => item.data.name,
  sortOptions: [
    { key: 'name', label: 'Name', sort: SORTERS.name },
    { key: 'tier', label: 'Tier', sort: SORTERS.tier },
    { key: 'type', label: 'Type', sort: SORTERS.type },
    { key: 'trait', label: 'Trait', sort: SORTERS.trait },
  ],
  defaultSortKey: 'name',
  filterConfig: {
    generateChips: generateFilterChips,
    apply: filterItems,
  },
  groupBy: groupItems,
  renderListItem: ({ item, isSelected, onClick, compareButton }) => (
    <EquipmentListItem
      item={item}
      isSelected={isSelected}
      onClick={onClick}
      compareButton={compareButton}
    />
  ),
  renderDetail: item => <ItemDetail item={item} />,
  detailTitle: item => item.data.name,
  detailSubtitle: item =>
    `${equipmentTypeLabels[item.type]} · Tier ${item.data.tier}`,
  getCopyText: getDetailCopyText,
  getCompareItem: item => ({
    id: getEquipmentId(item),
    name: item.data.name,
    data: item,
  }),
  renderComparison: (items: ComparisonItem<EquipmentItem>[]) => (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {items.map(item => (
        <div
          key={item.id}
          className="bg-card overflow-hidden rounded-lg border p-4"
        >
          <h3 className="mb-3 text-lg font-semibold">{item.name}</h3>
          <ItemDetail item={item.data} />
        </div>
      ))}
    </div>
  ),
  compareTitle: 'Compare Equipment',
};

// ─── Main Page ───

function EquipmentReferencePage() {
  const searchParams = Route.useSearch();
  return (
    <ReferencePage
      config={config}
      initialSearchQuery={searchParams.q}
      initialSortBy={searchParams.sort}
      initialSortDir={searchParams.dir}
      initialFilters={searchParams.f}
    />
  );
}
