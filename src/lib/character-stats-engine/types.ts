/**
 * Character Stats Engine - Types
 * SINGLE source of truth for stat calculation type definitions.
 */

export type CharacterTrait =
  | 'Agility'
  | 'Strength'
  | 'Finesse'
  | 'Instinct'
  | 'Presence'
  | 'Knowledge';

export const CHARACTER_TRAITS: readonly CharacterTrait[] = [
  'Agility',
  'Strength',
  'Finesse',
  'Instinct',
  'Presence',
  'Knowledge',
] as const;

type TraitModifiers = Record<CharacterTrait, number>;

interface TraitState {
  value: number;
  bonus: number;
  marked: boolean;
}

type TraitsState = Record<CharacterTrait, TraitState>;

interface DamageThresholds {
  major: number;
  severe: number;
  critical?: number;
}

export interface ClassInput {
  baseHp: number;
  baseEvasion: number;
  /** Class tier (1-4), used for tier-based features (not HP per SRD) */
  tier: number;
}

export interface ArmorInput {
  baseScore: number;
  /** Evasion modifier from armor type (-2 to +1 typically) */
  evasionModifier: number;
  /** Agility modifier from armor (legacy field) */
  agilityModifier: number;
  baseThresholds: DamageThresholds;
  /** Unarmored → uses level-based thresholds per SRD */
  isUnarmored?: boolean;
}

export interface EquipmentModifiersInput {
  evasion: number;
  proficiency: number;
  armorScore: number;
  majorThreshold: number;
  severeThreshold: number;
  attackRolls: number;
  spellcastRolls: number;
  traits: TraitModifiers;
}

export interface ProgressionInput {
  level: number;
}

export interface TraitsInput {
  traits: TraitsState;
}

export interface CharacterStatsInput {
  class: ClassInput;
  armor: ArmorInput;
  equipmentModifiers: EquipmentModifiersInput;
  progression: ProgressionInput;
  traits: TraitsInput;
}

export interface CalculatedTrait {
  base: number;
  bonus: number;
  equipmentModifier: number;
  total: number;
  marked: boolean;
}

export type CalculatedTraits = Record<CharacterTrait, CalculatedTrait>;

export interface CalculatedThreshold {
  base: number;
  levelBonus: number;
  equipmentModifier: number;
  total: number;
}

export interface CalculatedThresholds {
  major: CalculatedThreshold;
  severe: CalculatedThreshold;
}

export interface CalculatedEvasion {
  classBase: number;
  armorModifier: number;
  equipmentModifier: number;
  total: number;
}

export interface CalculatedArmorScore {
  base: number;
  equipmentModifier: number;
  total: number;
}

/**
 * Per SRD, HP is only gained through class base + level-up selections.
 * There is NO automatic tier bonus.
 */
export interface CalculatedHp {
  classBase: number;
  /** Equals classBase; level-up HP additions tracked separately in resources */
  total: number;
}

export interface CalculatedProficiency {
  base: number;
  equipmentModifier: number;
  total: number;
}

export interface CharacterStatsOutput {
  hp: CalculatedHp;
  evasion: CalculatedEvasion;
  armorScore: CalculatedArmorScore;
  proficiency: CalculatedProficiency;
  thresholds: CalculatedThresholds;
  traits: CalculatedTraits;
  rollModifiers: {
    attack: number;
    spellcast: number;
  };
}

export const DEFAULT_CLASS_INPUT: ClassInput = {
  baseHp: 6,
  baseEvasion: 10,
  tier: 1,
};

/**
 * Per SRD: "While unarmored, your character's base Armor Score is 0,
 * their Major threshold is equal to their level, and their Severe
 * threshold is equal to twice their level."
 */
export const DEFAULT_ARMOR_INPUT: ArmorInput = {
  baseScore: 0,
  evasionModifier: 0,
  agilityModifier: 0,
  baseThresholds: { major: 0, severe: 0 },
  isUnarmored: true,
};

export const DEFAULT_EQUIPMENT_MODIFIERS: EquipmentModifiersInput = {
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

export const DEFAULT_PROGRESSION_INPUT: ProgressionInput = {
  level: 1,
};

const DEFAULT_TRAIT_STATE: TraitState = {
  value: 0,
  bonus: 0,
  marked: false,
};

export function createDefaultTraitsState(): TraitsState {
  return {
    Agility: { ...DEFAULT_TRAIT_STATE },
    Strength: { ...DEFAULT_TRAIT_STATE },
    Finesse: { ...DEFAULT_TRAIT_STATE },
    Instinct: { ...DEFAULT_TRAIT_STATE },
    Presence: { ...DEFAULT_TRAIT_STATE },
    Knowledge: { ...DEFAULT_TRAIT_STATE },
  };
}

export const DEFAULT_TRAITS_INPUT: TraitsInput = {
  traits: createDefaultTraitsState(),
};
