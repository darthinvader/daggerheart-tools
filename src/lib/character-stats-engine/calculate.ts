/**
 * Character Stats Engine - Core Calculations
 *
 * SINGLE source of truth for all character stat calculations.
 *
 * Calculation Rules (per SRD):
 * - HP: Class base HP only (level-up HP additions tracked separately in resources)
 * - Evasion: Class base + Armor modifier + Equipment feature modifiers
 * - Armor Score: Armor base + Equipment feature modifiers
 * - Thresholds: Armor base + Level + Equipment feature modifiers
 * - Traits: Base value + Bonus + Armor agility modifier + Equipment trait modifiers
 * - Proficiency: Base (from level/class) + Equipment feature modifiers
 */

import {
  type ArmorInput,
  type CalculatedArmorScore,
  type CalculatedEvasion,
  type CalculatedHp,
  type CalculatedProficiency,
  type CalculatedThreshold,
  type CalculatedThresholds,
  type CalculatedTrait,
  type CalculatedTraits,
  CHARACTER_TRAITS,
  type CharacterStatsInput,
  type CharacterStatsOutput,
  type CharacterTrait,
  type ClassInput,
  DEFAULT_ARMOR_INPUT,
  DEFAULT_CLASS_INPUT,
  DEFAULT_EQUIPMENT_MODIFIERS,
  DEFAULT_PROGRESSION_INPUT,
  DEFAULT_TRAITS_INPUT,
  type EquipmentModifiersInput,
  type ProgressionInput,
  type TraitsInput,
} from './types';

export function calculateHp(classInput: ClassInput): CalculatedHp {
  return {
    classBase: classInput.baseHp,
    total: classInput.baseHp,
  };
}

export function calculateEvasion(
  classInput: ClassInput,
  armorInput: ArmorInput,
  equipmentModifiers: EquipmentModifiersInput
): CalculatedEvasion {
  return {
    classBase: classInput.baseEvasion,
    armorModifier: armorInput.evasionModifier,
    equipmentModifier: equipmentModifiers.evasion,
    total:
      classInput.baseEvasion +
      armorInput.evasionModifier +
      equipmentModifiers.evasion,
  };
}

/** Per SRD: "Armor Score, with all bonuses included, can never exceed 12." */
const MAX_ARMOR_SCORE = 12;

export function calculateArmorScore(
  armorInput: ArmorInput,
  equipmentModifiers: EquipmentModifiersInput
): CalculatedArmorScore {
  const rawTotal = armorInput.baseScore + equipmentModifiers.armorScore;
  return {
    base: armorInput.baseScore,
    equipmentModifier: equipmentModifiers.armorScore,
    total: Math.min(MAX_ARMOR_SCORE, rawTotal),
  };
}

/**
 * Base proficiency from level per SRD:
 * - Level 1: Proficiency 1
 * - Level 2+: +1 (total 2)
 * - Level 5+: +1 (total 3)
 * - Level 8+: +1 (total 4)
 */
function getLevelBasedProficiency(level: number): number {
  let proficiency = 1;
  if (level >= 2) proficiency++;
  if (level >= 5) proficiency++;
  if (level >= 8) proficiency++;
  return proficiency;
}

/** Maximum proficiency allowed per SRD */
const MAX_PROFICIENCY = 6;

export function calculateProficiency(
  equipmentModifiers: EquipmentModifiersInput,
  baseProficiency: number = 1,
  manualBonuses: number = 0
): CalculatedProficiency {
  const rawTotal =
    baseProficiency + equipmentModifiers.proficiency + manualBonuses;
  return {
    base: baseProficiency,
    equipmentModifier: equipmentModifiers.proficiency,
    total: Math.min(MAX_PROFICIENCY, rawTotal),
  };
}

function calculateThreshold(
  baseValue: number,
  level: number,
  equipmentModifier: number
): CalculatedThreshold {
  const levelBonus = Math.max(0, level);
  return {
    base: baseValue,
    levelBonus,
    equipmentModifier,
    total: baseValue + levelBonus + equipmentModifier,
  };
}

/**
 * Per SRD:
 * - Armored: threshold = armor base + level + equipment modifiers
 * - Unarmored: Major = level, Severe = 2×level (+ equipment modifiers)
 */
export function calculateThresholds(
  armorInput: ArmorInput,
  progressionInput: ProgressionInput,
  equipmentModifiers: EquipmentModifiersInput
): CalculatedThresholds {
  const level = Math.max(0, progressionInput.level);

  if (armorInput.isUnarmored) {
    // Per SRD: "While unarmored... Major threshold is equal to their level,
    // and their Severe threshold is equal to twice their level."
    return {
      major: {
        base: 0,
        levelBonus: level,
        equipmentModifier: equipmentModifiers.majorThreshold,
        total: level + equipmentModifiers.majorThreshold,
      },
      severe: {
        base: 0,
        levelBonus: level * 2,
        equipmentModifier: equipmentModifiers.severeThreshold,
        total: level * 2 + equipmentModifiers.severeThreshold,
      },
    };
  }

  return {
    major: calculateThreshold(
      armorInput.baseThresholds.major,
      progressionInput.level,
      equipmentModifiers.majorThreshold
    ),
    severe: calculateThreshold(
      armorInput.baseThresholds.severe,
      progressionInput.level,
      equipmentModifiers.severeThreshold
    ),
  };
}

function calculateTrait(
  trait: CharacterTrait,
  baseValue: number,
  bonus: number,
  marked: boolean,
  armorInput: ArmorInput,
  equipmentModifiers: EquipmentModifiersInput
): CalculatedTrait {
  // Agility also gets the armor agility modifier
  const armorAgility = trait === 'Agility' ? armorInput.agilityModifier : 0;
  const equipmentModifier = equipmentModifiers.traits[trait] + armorAgility;

  return {
    base: baseValue,
    bonus,
    equipmentModifier,
    total: baseValue + bonus + equipmentModifier,
    marked,
  };
}

export function calculateTraits(
  traitsInput: TraitsInput,
  armorInput: ArmorInput,
  equipmentModifiers: EquipmentModifiersInput
): CalculatedTraits {
  const result = {} as CalculatedTraits;

  for (const trait of CHARACTER_TRAITS) {
    const traitState = traitsInput.traits[trait];
    result[trait] = calculateTrait(
      trait,
      traitState.value,
      traitState.bonus,
      traitState.marked,
      armorInput,
      equipmentModifiers
    );
  }

  return result;
}

export function calculateCharacterStats(
  input: Partial<CharacterStatsInput>
): CharacterStatsOutput {
  const classInput = input.class ?? DEFAULT_CLASS_INPUT;
  const armorInput = input.armor ?? DEFAULT_ARMOR_INPUT;
  const equipmentModifiers =
    input.equipmentModifiers ?? DEFAULT_EQUIPMENT_MODIFIERS;
  const progressionInput = input.progression ?? DEFAULT_PROGRESSION_INPUT;
  const traitsInput = input.traits ?? DEFAULT_TRAITS_INPUT;

  return {
    hp: calculateHp(classInput),
    evasion: calculateEvasion(classInput, armorInput, equipmentModifiers),
    armorScore: calculateArmorScore(armorInput, equipmentModifiers),
    proficiency: calculateProficiency(
      equipmentModifiers,
      getLevelBasedProficiency(progressionInput.level)
    ),
    thresholds: calculateThresholds(
      armorInput,
      progressionInput,
      equipmentModifiers
    ),
    traits: calculateTraits(traitsInput, armorInput, equipmentModifiers),
    rollModifiers: {
      attack: equipmentModifiers.attackRolls,
      spellcast: equipmentModifiers.spellcastRolls,
    },
  };
}

export function getStatTotals(output: CharacterStatsOutput) {
  return {
    hp: output.hp.total,
    evasion: output.evasion.total,
    armorScore: output.armorScore.total,
    proficiency: output.proficiency.total,
    thresholdsMajor: output.thresholds.major.total,
    thresholdsSevere: output.thresholds.severe.total,
    traits: Object.fromEntries(
      CHARACTER_TRAITS.map(t => [t, output.traits[t].total])
    ) as Record<CharacterTrait, number>,
  };
}

export function hasEquipmentModifiers(output: CharacterStatsOutput): boolean {
  if (output.evasion.equipmentModifier !== 0) return true;
  if (output.armorScore.equipmentModifier !== 0) return true;
  if (output.proficiency.equipmentModifier !== 0) return true;
  if (output.thresholds.major.equipmentModifier !== 0) return true;
  if (output.thresholds.severe.equipmentModifier !== 0) return true;
  if (output.rollModifiers.attack !== 0) return true;
  if (output.rollModifiers.spellcast !== 0) return true;

  for (const trait of CHARACTER_TRAITS) {
    if (output.traits[trait].equipmentModifier !== 0) return true;
  }

  return false;
}
