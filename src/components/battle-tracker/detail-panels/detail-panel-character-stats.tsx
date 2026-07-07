import { Coins, Shield, Target, TrendingUp } from 'lucide-react';
/**
 * Battle tracker detail panel — character secondary-stat config builders.
 *
 * Pure functions returning the config objects consumed by
 * `CharacterSecondaryStatsGrid`. No JSX — kept separate so the character
 * details component file stays focused on layout.
 */
import { type ReactNode } from 'react';

import type { CharacterTracker } from '../types';

export type SecondaryStatConfig = {
  key: string;
  icon: ReactNode;
  value: number | string;
  label: string;
  tooltip: string;
  colorClass: string;
  bgClass: string;
};

export function getSecondaryStats(
  item: CharacterTracker,
  useMassiveThreshold?: boolean
): SecondaryStatConfig[] {
  return [
    getEvasionStat(item),
    getArmorStat(item),
    getThresholdStat(item, useMassiveThreshold),
    getProficiencyStat(item),
    getGoldStat(item),
  ].filter((stat): stat is SecondaryStatConfig => Boolean(stat));
}

function getEvasionStat(item: CharacterTracker): SecondaryStatConfig {
  return {
    key: 'evasion',
    icon: <Shield className="text-blue-500" />,
    value: item.evasion ?? 0,
    label: 'Evasion',
    tooltip: 'Evasion - Defense score',
    colorClass: 'text-blue-600 dark:text-blue-400',
    bgClass: 'from-blue-500/10 to-blue-500/5',
  };
}

function getArmorStat(item: CharacterTracker): SecondaryStatConfig | null {
  if ((item.armorSlots?.max ?? item.armorScore ?? 0) <= 0) return null;
  return {
    key: 'armor',
    icon: <Shield className="text-yellow-600" />,
    value: item.armorSlots
      ? `${item.armorSlots.current}/${item.armorSlots.max}`
      : (item.armorScore ?? 0),
    label: 'Armor',
    tooltip: 'Armor Slots - Absorb damage before taking HP loss',
    colorClass: 'text-yellow-600 dark:text-yellow-400',
    bgClass: 'from-yellow-500/10 to-yellow-500/5',
  };
}

function getThresholdStat(
  item: CharacterTracker,
  useMassiveThreshold?: boolean
): SecondaryStatConfig | null {
  if (!item.thresholds) return null;
  const massiveSuffix =
    useMassiveThreshold && item.thresholds.massive
      ? `/${item.thresholds.massive}`
      : '';
  const massiveLabel =
    useMassiveThreshold && item.thresholds.massive ? ' / Massive' : '';
  return {
    key: 'thresholds',
    icon: <Target className="text-orange-500" />,
    value: `${item.thresholds.major}/${item.thresholds.severe}${massiveSuffix}`,
    label: 'Thresholds',
    tooltip: `Damage Thresholds (Major / Severe${massiveLabel})`,
    colorClass: 'text-orange-600 dark:text-orange-400',
    bgClass: 'from-orange-500/10 to-orange-500/5',
  };
}

function getProficiencyStat(
  item: CharacterTracker
): SecondaryStatConfig | null {
  if (item.proficiency === undefined) return null;
  return {
    key: 'proficiency',
    icon: <TrendingUp className="text-green-500" />,
    value: `+${item.proficiency}`,
    label: 'Prof',
    tooltip: 'Proficiency bonus',
    colorClass: 'text-green-600 dark:text-green-400',
    bgClass: 'from-green-500/10 to-green-500/5',
  };
}

function getGoldStat(item: CharacterTracker): SecondaryStatConfig | null {
  if (item.gold === undefined || item.gold <= 0) return null;
  return {
    key: 'gold',
    icon: <Coins className="text-yellow-500" />,
    value: item.gold,
    label: 'Gold',
    tooltip: 'Gold pieces',
    colorClass: 'text-yellow-600 dark:text-yellow-400',
    bgClass: 'from-yellow-500/10 to-yellow-500/5',
  };
}
