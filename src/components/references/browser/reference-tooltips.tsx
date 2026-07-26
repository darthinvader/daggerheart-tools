import type * as React from 'react';

import { SmartTooltip } from '@/components/ui/smart-tooltip';
import { getEquipmentTooltip } from '@/lib/data/equipment-tooltips';

export {
  getAdversaryDamageValueHint,
  getAdversaryRoleTooltip,
  getAdversaryThresholdsValueHint,
  getAttackModifierHint,
  getCardLevelValueHint,
  getCardTypeTooltip,
  getDomainTooltip,
  getEnvironmentTypeTooltip,
  getGmMoveCategoryTooltip,
  getMajorThresholdValueHint,
  getRarityTooltip,
  getSevereThresholdValueHint,
  getTierValueHint,
  getWeaponDamageValueHint,
  HINT,
  REFERENCE_GLOSSARY,
} from './reference-glossary';

interface ReferenceTooltipProps {
  children: React.ReactNode;
  content: React.ReactNode;
  side?: 'top' | 'right' | 'bottom' | 'left';
  className?: string;
}

/** Hover/tap tooltip for reference glossary content. */
export function ReferenceTooltip({
  children,
  content,
  side = 'top',
  className,
}: ReferenceTooltipProps) {
  return (
    <SmartTooltip content={content} side={side} className={className}>
      {children}
    </SmartTooltip>
  );
}

const GM_MOVE_CATEGORIES = new Set(['soft', 'medium', 'hard']);

const EQUIPMENT_CATEGORIES = new Set([
  'primary',
  'secondary',
  'armor',
  'wheelchair',
]);

const INVENTORY_CATEGORIES = new Set([
  'utility',
  'consumable',
  'potion',
  'relic',
  'modification',
  'recipe',
]);

const FILTER_PREFIX_TOOLTIPS: Record<string, string> = {
  tier: 'Filter by tier',
  trait: 'Filter by attack trait',
  damage: 'Physical or magic damage',
  range: 'Weapon reach',
  domain: 'Magic domain',
  type: 'Item or card type',
  level: 'Card level',
  role: 'Adversary role',
  rarity: 'Item rarity',
  soft: 'Soft GM moves',
  medium: 'Medium GM moves',
  hard: 'Hard GM moves',
};

function getCategoryFilterTooltip(value: string): string {
  if (GM_MOVE_CATEGORIES.has(value)) {
    return FILTER_PREFIX_TOOLTIPS[value] ?? value;
  }
  if (EQUIPMENT_CATEGORIES.has(value)) {
    const labels: Record<string, string> = {
      primary: 'Primary weapons',
      secondary: 'Secondary weapons',
      armor: 'Armor',
      wheelchair: 'Combat wheelchairs',
    };
    return labels[value] ?? value;
  }
  if (INVENTORY_CATEGORIES.has(value)) {
    const labels: Record<string, string> = {
      utility: 'Utility items',
      consumable: 'Consumables',
      potion: 'Potions',
      relic: 'Relics',
      modification: 'Equipment mods',
      recipe: 'Crafting recipes',
    };
    return labels[value] ?? value;
  }
  return `Category: ${value}`;
}

export function getFilterChipTooltip(chipId: string): string | undefined {
  const [prefix, value] = chipId.split(':');
  if (!prefix || !value) return undefined;
  if (prefix === 'cat') return getCategoryFilterTooltip(value);
  const base = FILTER_PREFIX_TOOLTIPS[prefix];
  if (!base) return `Filter: ${value}`;
  return `${base}: ${value}`;
}

export function getReferenceEquipmentTooltip(name: string): string {
  const tip = getEquipmentTooltip(name);
  if (tip) return tip;
  return name;
}
