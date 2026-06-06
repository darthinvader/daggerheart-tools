// Inventory reference page — Browser pattern
// Compact list + detail panel. No cards, no sidebar, no collapsibles.

import { createFileRoute } from '@tanstack/react-router';
import { Backpack } from 'lucide-react';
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
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  ALL_ARMOR_MODIFICATIONS,
  ALL_CONSUMABLES,
  ALL_POTIONS,
  ALL_RECIPES,
  ALL_RELICS,
  ALL_UTILITY_ITEMS,
  ALL_WEAPON_MODIFICATIONS,
} from '@/lib/data/equipment';
import type {
  ArmorModification,
  Consumable,
  Potion,
  Recipe,
  Relic,
  UtilityItem,
  WeaponModification,
} from '@/lib/schemas/equipment';

export const Route = createFileRoute('/references/inventory')({
  component: InventoryReferencePage,
  validateSearch: search =>
    z
      .object({
        q: z.string().optional().catch(undefined),
        sort: z.enum(['name', 'type', 'rarity']).optional().catch(undefined),
        dir: z.enum(['asc', 'desc']).optional().catch(undefined),
        f: z.string().optional().catch(undefined),
      })
      .parse(search),
});

type InventoryItem =
  | { type: 'utility'; data: UtilityItem }
  | { type: 'consumable'; data: Consumable }
  | { type: 'potion'; data: Potion }
  | { type: 'relic'; data: Relic }
  | { type: 'weapon-mod'; data: WeaponModification }
  | { type: 'armor-mod'; data: ArmorModification }
  | { type: 'recipe'; data: Recipe };

// ─── Color mappings ───

const rarityColors: Record<
  string,
  { bg: string; text: string; border: string }
> = {
  Common: {
    bg: 'bg-gray-500/10',
    text: 'text-gray-700 dark:text-gray-400',
    border: 'border-gray-500/30',
  },
  Uncommon: {
    bg: 'bg-green-500/10',
    text: 'text-green-700 dark:text-green-400',
    border: 'border-green-500/30',
  },
  Rare: {
    bg: 'bg-blue-500/10',
    text: 'text-blue-700 dark:text-blue-400',
    border: 'border-blue-500/30',
  },
  Legendary: {
    bg: 'bg-amber-500/10',
    text: 'text-amber-700 dark:text-amber-400',
    border: 'border-amber-500/30',
  },
};

const defaultRarityColor = {
  bg: 'bg-gray-500/10',
  text: 'text-gray-700 dark:text-gray-400',
  border: 'border-gray-500/30',
};

const categoryGradients: Record<string, string> = {
  utility: 'from-cyan-500 to-blue-600',
  consumable: 'from-green-500 to-emerald-600',
  potion: 'from-pink-500 to-rose-600',
  relic: 'from-amber-400 to-yellow-500',
  'weapon-mod': 'from-red-500 to-orange-600',
  'armor-mod': 'from-slate-500 to-zinc-600',
  recipe: 'from-purple-500 to-violet-600',
};

const categoryLabels: Record<string, string> = {
  utility: 'Utility Item',
  consumable: 'Consumable',
  potion: 'Potion',
  relic: 'Relic',
  'weapon-mod': 'Weapon Mod',
  'armor-mod': 'Armor Mod',
  recipe: 'Recipe',
};

const categoryColorStripe: Record<string, string> = {
  utility: 'bg-cyan-500',
  consumable: 'bg-green-500',
  potion: 'bg-pink-500',
  relic: 'bg-amber-400',
  'weapon-mod': 'bg-red-500',
  'armor-mod': 'bg-slate-500',
  recipe: 'bg-purple-500',
};

// ─── Helpers ───

function getAllItems(): InventoryItem[] {
  const items: InventoryItem[] = [];
  for (const i of ALL_UTILITY_ITEMS) items.push({ type: 'utility', data: i });
  for (const i of ALL_CONSUMABLES) items.push({ type: 'consumable', data: i });
  for (const i of ALL_POTIONS) items.push({ type: 'potion', data: i });
  for (const i of ALL_RELICS) items.push({ type: 'relic', data: i });
  for (const i of ALL_WEAPON_MODIFICATIONS)
    items.push({ type: 'weapon-mod', data: i });
  for (const i of ALL_ARMOR_MODIFICATIONS)
    items.push({ type: 'armor-mod', data: i });
  for (const i of ALL_RECIPES) items.push({ type: 'recipe', data: i });
  return items;
}

function getInventoryId(item: InventoryItem): string {
  return `${item.type}-${item.data.name}`;
}

function getInventoryName(item: InventoryItem): string {
  return item.data.name;
}

// ─── Filtering ───

interface FilterState {
  category: Set<string>;
  rarity: Set<string>;
}

function filterItems(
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

// ─── Sorting ───

type SortKey = 'name' | 'type' | 'rarity';

const SORTERS: Record<SortKey, (a: InventoryItem, b: InventoryItem) => number> =
  {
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

// ─── Grouping ───

function groupItems(items: InventoryItem[]) {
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

const categoryOrder = [
  'utility',
  'consumable',
  'potion',
  'relic',
  'weapon-mod',
  'armor-mod',
  'recipe',
];

function getCategoryLabel(category: string) {
  return `${categoryLabels[category]}s`;
}

// ─── List item subtitle generator ───

function getItemSubtitle(item: InventoryItem): string {
  const { type, data } = item;
  if (type === 'utility') {
    const u = data as UtilityItem;
    return `Tier ${u.tier} · ${u.usageType}`;
  }
  if (type === 'consumable') {
    const c = data as Consumable;
    return c.effect;
  }
  if (type === 'potion') {
    const p = data as Potion;
    return p.effect;
  }
  if (type === 'relic') {
    const r = data as Relic;
    if (r.traitBonus) {
      return `+${r.traitBonus.bonus} ${r.traitBonus.trait}`;
    }
    if (r.experienceBonus) {
      return `+${r.experienceBonus.bonus} ${r.experienceBonus.experience}`;
    }
    return r.exclusivity;
  }
  if (type === 'weapon-mod') {
    const m = data as WeaponModification;
    return m.modificationType;
  }
  if (type === 'armor-mod') {
    const m = data as ArmorModification;
    return m.modificationType;
  }
  if (type === 'recipe') {
    const r = data as Recipe;
    return `Creates: ${r.craftedItem}`;
  }
  return '';
}

// ─── Copy text generator ───

function formatUtilityText(u: UtilityItem): string {
  let text = `Tier ${u.tier} · ${u.usageType}\n`;
  if (u.charges) text += `Charges: ${u.charges}\n`;
  if (u.rechargePeriod)
    text += `Recharge: ${u.rechargePeriod.replace('_', ' ')}\n`;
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
  if (r.experienceBonus)
    text += `+${r.experienceBonus.bonus} ${r.experienceBonus.experience}\n`;
  text += r.features.map(f => `${f.name}: ${f.description}`).join('\n');
  text += `\n${r.exclusivity}`;
  return text;
}

function formatWeaponModText(m: WeaponModification): string {
  let text = `${m.modificationType}\n`;
  if (m.traitChange)
    text += `Trait Change: ${m.traitChange.trait} - ${m.traitChange.description}\n`;
  if (m.featureAdded)
    text += `${m.featureAdded.name}: ${m.featureAdded.description}\n`;
  text += m.features.map(f => `${f.name}: ${f.description}`).join('\n');
  return text;
}

function formatArmorModText(m: ArmorModification): string {
  let text = `${m.modificationType}\n`;
  if (m.featureAdded)
    text += `${m.featureAdded.name}: ${m.featureAdded.description}\n`;
  text += m.features.map(f => `${f.name}: ${f.description}`).join('\n');
  return text;
}

function formatRecipeText(r: Recipe): string {
  let text = `Creates: ${r.craftedItem}\n`;
  if (r.materials.length > 0)
    text += `Materials:\n${r.materials.map(m => `- ${m}`).join('\n')}\n`;
  text += `${r.instructions}`;
  if (r.downtimeRequired) text += '\nRequires Downtime';
  return text;
}

function getItemCopyText(item: InventoryItem): string {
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

// ─── Detail Components ───

function ItemDetail({ item }: { item: InventoryItem }) {
  const gradient = categoryGradients[item.type] ?? 'from-gray-500 to-slate-600';

  return (
    <div className="space-y-6">
      <div className={`mb-4 rounded-xl bg-gradient-to-r p-5 ${gradient}`}>
        <div className="rounded-lg bg-black/30 p-4">
          <h2 className="text-xl font-bold text-white drop-shadow">
            {item.data.name}
          </h2>
          <div className="mt-3 flex flex-wrap gap-2">
            <Badge className="border-slate-900/40 bg-slate-900/80 text-white">
              {categoryLabels[item.type]}
            </Badge>
            <Badge className="border-slate-900/40 bg-slate-900/80 text-white">
              {item.data.rarity}
            </Badge>
          </div>
        </div>
      </div>

      {item.type === 'utility' && (
        <UtilityDetail item={item.data as UtilityItem} />
      )}
      {item.type === 'consumable' && (
        <ConsumableDetail item={item.data as Consumable} />
      )}
      {item.type === 'potion' && <PotionDetail potion={item.data as Potion} />}
      {item.type === 'relic' && <RelicDetail relic={item.data as Relic} />}
      {item.type === 'weapon-mod' && (
        <WeaponModDetail mod={item.data as WeaponModification} />
      )}
      {item.type === 'armor-mod' && (
        <ArmorModDetail mod={item.data as ArmorModification} />
      )}
      {item.type === 'recipe' && <RecipeDetail recipe={item.data as Recipe} />}
    </div>
  );
}

function UtilityDetail({ item }: { item: UtilityItem }) {
  return (
    <>
      <div className="bg-card flex flex-wrap gap-2 rounded-lg border p-4">
        <Badge variant="outline">Tier {item.tier}</Badge>
        <Badge variant="outline">{item.usageType}</Badge>
        {item.charges && (
          <Badge
            variant="outline"
            className="bg-purple-500/10 text-purple-700 dark:text-purple-400"
          >
            {item.charges} charges
          </Badge>
        )}
        {item.rechargePeriod && (
          <Badge
            variant="outline"
            className="bg-blue-500/10 text-blue-700 dark:text-blue-400"
          >
            Recharge: {item.rechargePeriod.replace('_', ' ')}
          </Badge>
        )}
      </div>
      <div className="bg-card rounded-lg border p-4">
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="mb-3 inline-flex items-center gap-1 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-cyan-700 uppercase dark:text-cyan-300">
              Features
            </div>
          </TooltipTrigger>
          <TooltipContent sideOffset={6}>
            Special abilities or properties of this utility item.
          </TooltipContent>
        </Tooltip>
        <div className="space-y-2">
          {item.features.map((feature, idx) => (
            <div key={idx} className="bg-muted/50 rounded-lg border p-3">
              <div className="text-primary font-medium">{feature.name}</div>
              <p className="text-muted-foreground text-sm">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

function ConsumableDetail({ item }: { item: Consumable }) {
  return (
    <>
      {item.duration && (
        <div className="bg-card flex flex-wrap gap-2 rounded-lg border p-4">
          <Badge variant="outline">Duration: {item.duration}</Badge>
        </div>
      )}
      <div className="bg-card rounded-lg border p-4">
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="mb-3 inline-flex items-center gap-1 rounded-full border border-green-500/30 bg-green-500/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-green-700 uppercase dark:text-green-300">
              Effect
            </div>
          </TooltipTrigger>
          <TooltipContent sideOffset={6}>
            The consumable&apos;s primary effect.
          </TooltipContent>
        </Tooltip>
        <p className="text-sm">{item.effect}</p>
      </div>
      {item.features.length > 0 && (
        <div className="bg-card rounded-lg border p-4">
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="mb-3 inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-amber-700 uppercase dark:text-amber-300">
                Features
              </div>
            </TooltipTrigger>
            <TooltipContent sideOffset={6}>
              Additional features or modifiers.
            </TooltipContent>
          </Tooltip>
          <div className="space-y-2">
            {item.features.map((feature, idx) => (
              <div key={idx} className="bg-muted/30 rounded-lg border p-3">
                <div className="text-primary font-medium">{feature.name}</div>
                <p className="text-muted-foreground text-sm">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

function PotionDetail({ potion }: { potion: Potion }) {
  return (
    <>
      <div className="bg-card flex flex-wrap gap-2 rounded-lg border p-4">
        <Badge
          variant="outline"
          className="bg-pink-500/10 text-pink-700 dark:text-pink-400"
        >
          {potion.potionType}
        </Badge>
        {potion.duration && (
          <Badge variant="outline">Duration: {potion.duration}</Badge>
        )}
      </div>
      <div className="bg-card rounded-lg border p-4">
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="mb-3 inline-flex items-center gap-1 rounded-full border border-pink-500/30 bg-pink-500/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-pink-700 uppercase dark:text-pink-300">
              Effect
            </div>
          </TooltipTrigger>
          <TooltipContent sideOffset={6}>
            The potion&apos;s primary effect.
          </TooltipContent>
        </Tooltip>
        <p className="text-sm">{potion.effect}</p>
      </div>
    </>
  );
}

function RelicDetail({ relic }: { relic: Relic }) {
  return (
    <>
      <div className="bg-card flex flex-wrap gap-2 rounded-lg border p-4">
        {relic.traitBonus && (
          <Badge
            variant="outline"
            className="bg-blue-500/10 text-blue-700 dark:text-blue-400"
          >
            +{relic.traitBonus.bonus} {relic.traitBonus.trait}
          </Badge>
        )}
        {relic.experienceBonus && (
          <Badge
            variant="outline"
            className="bg-green-500/10 text-green-700 dark:text-green-400"
          >
            +{relic.experienceBonus.bonus} {relic.experienceBonus.experience}
          </Badge>
        )}
      </div>
      <div className="bg-card rounded-lg border p-4">
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="mb-3 inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-amber-700 uppercase dark:text-amber-300">
              Features
            </div>
          </TooltipTrigger>
          <TooltipContent sideOffset={6}>
            Special abilities granted by this relic.
          </TooltipContent>
        </Tooltip>
        <div className="space-y-2">
          {relic.features.map((feature, idx) => (
            <div key={idx} className="bg-muted/50 rounded-lg border p-3">
              <div className="text-primary font-medium">{feature.name}</div>
              <p className="text-muted-foreground text-sm">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
      <div className="bg-card rounded-lg border p-4">
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="mb-2 inline-flex items-center gap-1 rounded-full border border-slate-500/30 bg-slate-500/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-slate-700 uppercase dark:text-slate-300">
              Exclusivity
            </div>
          </TooltipTrigger>
          <TooltipContent sideOffset={6}>
            Availability and ownership restrictions.
          </TooltipContent>
        </Tooltip>
        <p className="text-muted-foreground text-sm italic">
          {relic.exclusivity}
        </p>
      </div>
    </>
  );
}

function WeaponModDetail({ mod }: { mod: WeaponModification }) {
  return (
    <>
      <div className="bg-card flex flex-wrap gap-2 rounded-lg border p-4">
        <Badge variant="outline" className="capitalize">
          {mod.modificationType}
        </Badge>
      </div>
      {mod.traitChange && (
        <div className="bg-card rounded-lg border p-4">
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="mb-2 inline-flex items-center gap-1 rounded-full border border-red-500/30 bg-red-500/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-red-700 uppercase dark:text-red-300">
                Trait Change
              </div>
            </TooltipTrigger>
            <TooltipContent sideOffset={6}>
              How this modification alters a weapon trait.
            </TooltipContent>
          </Tooltip>
          <p className="text-muted-foreground text-sm">
            <span className="font-medium">{mod.traitChange.trait}</span> —{' '}
            {mod.traitChange.description}
          </p>
        </div>
      )}
      {mod.featureAdded && (
        <div className="bg-muted/50 rounded-lg border p-3">
          <div className="text-primary font-medium">
            {mod.featureAdded.name}
          </div>
          <p className="text-muted-foreground text-sm">
            {mod.featureAdded.description}
          </p>
        </div>
      )}
      {mod.features.length > 0 && (
        <div className="bg-card rounded-lg border p-4">
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="mb-3 inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-amber-700 uppercase dark:text-amber-300">
                Features
              </div>
            </TooltipTrigger>
            <TooltipContent sideOffset={6}>
              Additional features granted by this modification.
            </TooltipContent>
          </Tooltip>
          <div className="space-y-2">
            {mod.features.map((feature, idx) => (
              <div key={idx} className="bg-muted/30 rounded-lg border p-3">
                <div className="text-primary font-medium">{feature.name}</div>
                <p className="text-muted-foreground text-sm">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

function ArmorModDetail({ mod }: { mod: ArmorModification }) {
  return (
    <>
      <div className="bg-card flex flex-wrap gap-2 rounded-lg border p-4">
        <Badge variant="outline" className="capitalize">
          {mod.modificationType}
        </Badge>
      </div>
      {mod.featureAdded && (
        <div className="bg-muted/50 rounded-lg border p-3">
          <div className="text-primary font-medium">
            {mod.featureAdded.name}
          </div>
          <p className="text-muted-foreground text-sm">
            {mod.featureAdded.description}
          </p>
        </div>
      )}
      {mod.features.length > 0 && (
        <div className="bg-card rounded-lg border p-4">
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="mb-3 inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-amber-700 uppercase dark:text-amber-300">
                Features
              </div>
            </TooltipTrigger>
            <TooltipContent sideOffset={6}>
              Additional features granted by this modification.
            </TooltipContent>
          </Tooltip>
          <div className="space-y-2">
            {mod.features.map((feature, idx) => (
              <div key={idx} className="bg-muted/30 rounded-lg border p-3">
                <div className="text-primary font-medium">{feature.name}</div>
                <p className="text-muted-foreground text-sm">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

function RecipeDetail({ recipe }: { recipe: Recipe }) {
  return (
    <>
      <div className="rounded-lg border border-purple-500/30 bg-purple-500/10 p-4">
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="mb-2 inline-flex items-center gap-1 rounded-full border border-purple-500/30 bg-purple-500/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-purple-700 uppercase dark:text-purple-300">
              Creates
            </div>
          </TooltipTrigger>
          <TooltipContent sideOffset={6}>
            The item produced by this recipe.
          </TooltipContent>
        </Tooltip>
        <p className="text-sm">{recipe.craftedItem}</p>
      </div>
      {recipe.materials.length > 0 && (
        <div className="bg-card rounded-lg border p-4">
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="mb-2 inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-emerald-700 uppercase dark:text-emerald-300">
                Materials
              </div>
            </TooltipTrigger>
            <TooltipContent sideOffset={6}>
              Ingredients required to craft this item.
            </TooltipContent>
          </Tooltip>
          <ul className="text-muted-foreground list-inside list-disc space-y-1 text-sm">
            {recipe.materials.map((mat, idx) => (
              <li key={idx}>{mat}</li>
            ))}
          </ul>
        </div>
      )}
      <div className="bg-card rounded-lg border p-4">
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="mb-3 inline-flex items-center gap-1 rounded-full border border-blue-500/30 bg-blue-500/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-blue-700 uppercase dark:text-blue-300">
              Instructions
            </div>
          </TooltipTrigger>
          <TooltipContent sideOffset={6}>
            Steps to craft this item.
          </TooltipContent>
        </Tooltip>
        <p className="text-sm">{recipe.instructions}</p>
      </div>
      {recipe.downtimeRequired && (
        <div className="bg-card flex flex-wrap gap-2 rounded-lg border p-4">
          <Badge
            variant="outline"
            className="bg-orange-500/10 text-orange-700 dark:text-orange-400"
          >
            Requires Downtime
          </Badge>
        </div>
      )}
    </>
  );
}

// ─── List Item Renderer ───

function InventoryListItem({
  item,
  isSelected,
  onClick,
  compareButton,
}: {
  item: InventoryItem;
  isSelected: boolean;
  onClick: () => void;
  compareButton: React.ReactNode;
}) {
  const rarityColor = rarityColors[item.data.rarity] ?? defaultRarityColor;

  return (
    <CompactListItem
      id={getInventoryId(item)}
      isSelected={isSelected}
      onClick={onClick}
      colorStripe={categoryColorStripe[item.type] ?? 'bg-gray-500'}
      icon={<Backpack className="size-4" />}
      title={item.data.name}
      subtitle={getItemSubtitle(item)}
      badges={[
        <Badge key="cat" variant="outline" className="text-[10px]">
          {categoryLabels[item.type]}
        </Badge>,
        <Badge
          key="rarity"
          variant="outline"
          className={`text-[10px] ${rarityColor.bg} ${rarityColor.text} ${rarityColor.border}`}
        >
          {item.data.rarity}
        </Badge>,
      ]}
      rightContent={compareButton}
    />
  );
}

// ─── Page Config ───

const config: ReferencePageConfig<InventoryItem> = {
  routePath: '/references/inventory',
  routeName: 'inventory',
  title: 'items',
  items: getAllItems(),
  getId: getInventoryId,
  getName: getInventoryName,
  sortOptions: [
    { key: 'name', label: 'Name', sort: SORTERS.name },
    { key: 'type', label: 'Type', sort: SORTERS.type },
    { key: 'rarity', label: 'Rarity', sort: SORTERS.rarity },
  ],
  defaultSortKey: 'name',
  filterConfig: {
    generateChips: (_items, activeFilters) => [
      {
        id: 'cat:utility',
        label: 'Utility Items',
        active: activeFilters.has('cat:utility'),
      },
      {
        id: 'cat:consumable',
        label: 'Consumables',
        active: activeFilters.has('cat:consumable'),
      },
      {
        id: 'cat:potion',
        label: 'Potions',
        active: activeFilters.has('cat:potion'),
      },
      {
        id: 'cat:relic',
        label: 'Relics',
        active: activeFilters.has('cat:relic'),
      },
      {
        id: 'cat:weapon-mod',
        label: 'Weapon Mods',
        active: activeFilters.has('cat:weapon-mod'),
      },
      {
        id: 'cat:armor-mod',
        label: 'Armor Mods',
        active: activeFilters.has('cat:armor-mod'),
      },
      {
        id: 'cat:recipe',
        label: 'Recipes',
        active: activeFilters.has('cat:recipe'),
      },
      ...['Common', 'Uncommon', 'Rare', 'Legendary'].map(rarity => ({
        id: `rarity:${rarity}`,
        label: rarity,
        active: activeFilters.has(`rarity:${rarity}`),
      })),
    ],
    apply: (items, search, activeFilters) => {
      const state: FilterState = { category: new Set(), rarity: new Set() };
      for (const id of activeFilters) {
        const [type, value] = id.split(':');
        if (type === 'cat') state.category.add(value);
        if (type === 'rarity') state.rarity.add(value);
      }
      return filterItems(items, search, state);
    },
  },
  groupBy: items => {
    const grouped = groupItems(items);
    return categoryOrder
      .map(key => ({
        label: getCategoryLabel(key),
        items: grouped[key],
      }))
      .filter(g => g.items.length > 0);
  },
  renderListItem: ({ item, isSelected, onClick, compareButton }) => (
    <InventoryListItem
      item={item}
      isSelected={isSelected}
      onClick={onClick}
      compareButton={compareButton}
    />
  ),
  renderDetail: item => <ItemDetail item={item} />,
  detailTitle: item => item.data.name,
  detailSubtitle: item => `${categoryLabels[item.type]} · ${item.data.rarity}`,
  getCopyText: getItemCopyText,
  getCompareItem: item => ({
    id: getInventoryId(item),
    name: item.data.name,
    data: item,
  }),
  renderComparison: (items: ComparisonItem<InventoryItem>[]) => (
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
  compareTitle: 'Compare Items',
};

// ─── Main Page ───

function InventoryReferencePage() {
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
