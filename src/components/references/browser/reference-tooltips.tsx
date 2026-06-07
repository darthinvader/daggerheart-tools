import type * as React from 'react';

import { Badge } from '@/components/ui/badge';
import { SmartTooltip } from '@/components/ui/smart-tooltip';
import { cn } from '@/lib/utils';

interface ReferenceTooltipProps {
  children: React.ReactNode;
  content: React.ReactNode;
  side?: 'top' | 'right' | 'bottom' | 'left';
  className?: string;
}

/** Hover/tap tooltip for reference browsers (desktop + mobile). */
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

interface TooltipBadgeProps extends React.ComponentProps<typeof Badge> {
  tooltip: React.ReactNode;
  side?: 'top' | 'right' | 'bottom' | 'left';
}

/** Badge with rules-style SmartTooltip for detail panels and list rows. */
export function TooltipBadge({
  tooltip,
  side = 'top',
  className,
  children,
  ...props
}: TooltipBadgeProps) {
  return (
    <ReferenceTooltip content={tooltip} side={side}>
      <Badge className={cn('cursor-help', className)} {...props}>
        {children}
      </Badge>
    </ReferenceTooltip>
  );
}

const FILTER_PREFIX_TOOLTIPS: Record<string, string> = {
  cat: 'Filter by equipment category',
  tier: 'Filter by power tier (higher tiers are generally stronger)',
  trait: 'Filter by the trait used to attack with this weapon',
  damage: 'Filter by physical or magical damage type',
  range: 'Filter by weapon reach (Melee, Close, Far, Very Far)',
  domain: 'Filter by magical domain',
  type: 'Filter by card or item type',
  level: 'Filter by card level',
  role: 'Filter by adversary combat role',
  category: 'Filter by category',
  soft: 'Soft moves — lighter narrative pressure',
  medium: 'Medium moves — moderate consequences',
  hard: 'Hard moves — serious consequences',
};

/** Infer a short tooltip for filter chips from their id prefix. */
export function getFilterChipTooltip(chipId: string): string | undefined {
  const [prefix, value] = chipId.split(':');
  if (!prefix || !value) return undefined;

  const base = FILTER_PREFIX_TOOLTIPS[prefix];
  if (!base) return `Filter: ${value.replace(/-/g, ' ')}`;

  if (prefix === 'tier') return `${base} — Tier ${value}`;
  if (prefix === 'trait') return `${base} — ${value}`;
  if (prefix === 'domain') return `${base} — ${value}`;
  if (prefix === 'level') return `${base} — Level ${value}`;
  if (prefix === 'role') return `${base} — ${value}`;

  return base;
}

export const REFERENCE_GLOSSARY = {
  tier: 'Power tier — higher tiers are generally stronger or more advanced.',
  trait:
    'The character trait rolled when making attacks with this weapon (Agility, Strength, etc.).',
  damage: 'Damage dice and type rolled on a successful attack.',
  range: 'How far the weapon can reach in combat.',
  burden: 'How encumbering the item is (one-handed, two-handed, etc.).',
  armorScore: 'Points subtracted from incoming damage before HP loss.',
  evasion: 'Difficulty for enemies to hit you — higher is harder to hit.',
  thresholds:
    'Damage thresholds before marking HP — major and severe breakpoints.',
  domain: 'Magical domain this card belongs to.',
  cardLevel: 'Minimum character level required to take this card.',
  cardType: 'Spell, Ability, or Grimoire — determines how the card is used.',
  hopeCost: 'Hope spent to activate this card or feature.',
  stressCost: 'Stress marked to activate this card or feature.',
  ancestryFeature: 'Ancestry ability available to characters of this ancestry.',
  communityFeature: 'Community trait reflecting where your character grew up.',
  adversaryRole:
    'Combat role — influences how the adversary behaves in a fight.',
  adversaryTier: 'Challenge tier — higher tiers are tougher encounters.',
  environmentType: 'Whether this environment is explored or used in combat.',
  gmMoveCategory:
    'When to use this GM move during play (soft, medium, or hard).',
  sortName: 'Sort alphabetically by name.',
  sortTier: 'Sort by tier, then name.',
  sortDomain: 'Sort by domain, then name.',
  sortLevel: 'Sort by card level, then name.',
  compare: 'Add to compare tray — compare up to four items side by side.',
} as const;
