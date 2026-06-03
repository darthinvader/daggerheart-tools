import {
  Activity,
  Crosshair,
  Eye,
  Footprints,
  Library,
  type LucideIcon,
  Sparkles,
} from 'lucide-react';

import type { TraitsState } from '@/components/traits';
import type { CharacterTrait } from '@/lib/equipment-feature-parser';
import { cn } from '@/lib/utils';

/** Equipment modifiers for each trait */
export interface QuickTraitEquipmentModifiers {
  Agility?: number;
  Strength?: number;
  Finesse?: number;
  Instinct?: number;
  Presence?: number;
  Knowledge?: number;
}

interface QuickTraitsInfoProps {
  traits: TraitsState;
  equipmentModifiers?: QuickTraitEquipmentModifiers;
  className?: string;
}

const TRAIT_CONFIG: {
  name: string;
  icon: LucideIcon;
  accent: string;
  accentBg: string;
}[] = [
  {
    name: 'Agility',
    icon: Footprints,
    accent: 'text-emerald-600 dark:text-emerald-400',
    accentBg: 'bg-emerald-500/15',
  },
  {
    name: 'Strength',
    icon: Activity,
    accent: 'text-red-600 dark:text-red-400',
    accentBg: 'bg-red-500/15',
  },
  {
    name: 'Finesse',
    icon: Crosshair,
    accent: 'text-purple-600 dark:text-purple-400',
    accentBg: 'bg-purple-500/15',
  },
  {
    name: 'Instinct',
    icon: Eye,
    accent: 'text-amber-600 dark:text-amber-400',
    accentBg: 'bg-amber-500/15',
  },
  {
    name: 'Presence',
    icon: Sparkles,
    accent: 'text-pink-600 dark:text-pink-400',
    accentBg: 'bg-pink-500/15',
  },
  {
    name: 'Knowledge',
    icon: Library,
    accent: 'text-blue-600 dark:text-blue-400',
    accentBg: 'bg-blue-500/15',
  },
];

export function QuickTraitsInfo({
  traits,
  equipmentModifiers,
  className,
}: QuickTraitsInfoProps) {
  return (
    <div className={cn('quick-traits-grid', className)}>
      {TRAIT_CONFIG.map(({ name, icon: Icon, accent, accentBg }) => {
        const trait = traits[name as keyof TraitsState];
        const equipMod = equipmentModifiers?.[name as CharacterTrait] ?? 0;
        const total = trait.value + trait.bonus + equipMod;
        const modifier = total >= 0 ? `+${total}` : `${total}`;
        const hasEquipMod = equipMod !== 0;
        const hasBonus = trait.bonus !== 0 || hasEquipMod;
        const isPositive = total > 0;
        const isNegative = total < 0;

        return (
          <div
            key={name}
            className={cn(
              'quick-trait-cell group',
              trait.marked && 'quick-trait-marked',
              isPositive && 'border-emerald-200 dark:border-emerald-900',
              isNegative && 'border-red-200 dark:border-red-900'
            )}
          >
            <div
              className={cn(
                'quick-trait-icon-wrap transition-colors',
                accentBg,
                accent
              )}
            >
              <Icon className="size-3.5 sm:size-4" />
            </div>
            <span
              className={cn(
                'quick-trait-value',
                isPositive && 'text-emerald-600 dark:text-emerald-400',
                isNegative && 'text-red-600 dark:text-red-400'
              )}
            >
              {modifier}
            </span>
            <span className="quick-trait-name">{name}</span>
            <span className="quick-trait-roll-hint">d12 {modifier}</span>
            {hasBonus && (
              <span className="quick-trait-breakdown">
                {trait.value}
                {trait.bonus >= 0 ? '+' : ''}
                {trait.bonus}
                {hasEquipMod && (
                  <span
                    className={
                      equipMod < 0 ? 'text-destructive' : 'text-emerald-500'
                    }
                  >
                    {equipMod >= 0 ? '+' : ''}
                    {equipMod}
                  </span>
                )}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
