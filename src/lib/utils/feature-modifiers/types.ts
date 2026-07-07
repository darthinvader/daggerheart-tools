/**
 * Feature modifiers — shared types, constants, and the `PushSource`
 * callback contract used by every collector.
 */
import type { FeatureStatModifiers } from '@/lib/schemas/core';

export type ModifierTraits = Record<
  'Agility' | 'Strength' | 'Finesse' | 'Instinct' | 'Presence' | 'Knowledge',
  number
>;

export interface AggregatedModifiers {
  evasion: number;
  proficiency: number;
  armorScore: number;
  majorThreshold: number;
  severeThreshold: number;
  attackRolls: number;
  spellcastRolls: number;
  traits: ModifierTraits;
}

export interface BonusSourceEntry {
  type:
    | 'class-feature'
    | 'subclass-feature'
    | 'ancestry-feature'
    | 'community-feature'
    | 'domain-card'
    | 'inventory-item'
    | 'inventory-feature'
    | 'equipment-item'
    | 'equipment-feature'
    | 'experience-bonus'
    | 'beastform';
  sourceName: string;
  detail?: string;
  modifiers: FeatureStatModifiers;
  experienceBonus?: { experience: string; bonus: number };
  /** When true, the source is deactivated and excluded from stat totals */
  disabled?: boolean;
}

export interface BonusBreakdown {
  total: AggregatedModifiers;
  sources: BonusSourceEntry[];
}

export type PushSource = (
  entry: Omit<BonusSourceEntry, 'modifiers'> & {
    modifiers?: FeatureStatModifiers;
  }
) => void;

export type ModifierContext = {
  proficiency?: number;
  level?: number;
  traitScores?: Partial<ModifierTraits>;
};

export const EMPTY_MODIFIERS: AggregatedModifiers = {
  evasion: 0,
  proficiency: 0,
  armorScore: 0,
  majorThreshold: 0,
  severeThreshold: 0,
  attackRolls: 0,
  spellcastRolls: 0,
  traits: {
    Agility: 0,
    Strength: 0,
    Finesse: 0,
    Instinct: 0,
    Presence: 0,
    Knowledge: 0,
  },
};

export const TRAITS: Array<keyof ModifierTraits> = [
  'Agility',
  'Strength',
  'Finesse',
  'Instinct',
  'Presence',
  'Knowledge',
];
