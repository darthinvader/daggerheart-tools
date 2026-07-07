import type { EquipmentState } from '@/components/equipment';

import { aggregateEquipmentStats } from './aggregate-stats';
import type { AggregatedEquipmentStats } from './types';

function getActiveArmor(equipment: EquipmentState) {
  if (equipment.armorMode === 'homebrew') {
    return equipment.homebrewArmor;
  }
  return equipment.armor;
}

function getActivePrimaryWeapon(equipment: EquipmentState) {
  if (equipment.primaryWeaponMode === 'homebrew') {
    return equipment.homebrewPrimaryWeapon;
  }
  return equipment.primaryWeapon;
}

function getActiveSecondaryWeapon(equipment: EquipmentState) {
  if (equipment.secondaryWeaponMode === 'homebrew') {
    return equipment.homebrewSecondaryWeapon;
  }
  return equipment.secondaryWeapon;
}

function getActiveCombatWheelchair(equipment: EquipmentState) {
  if (!equipment.useCombatWheelchair) return null;
  if (equipment.wheelchairMode === 'homebrew') {
    return equipment.homebrewWheelchair;
  }
  return equipment.combatWheelchair;
}

/**
 * Unified stat-modifier aggregation across all equipped items:
 * - Standard equipment: structured fields (evasionModifier, agilityModifier)
 * - Homebrew equipment: explicit statModifiers if set, else parsed features
 * - Fallback: feature-description parsing when no structured data available
 */
export function getEquipmentFeatureModifiers(
  equipment: EquipmentState
): AggregatedEquipmentStats {
  const armor = getActiveArmor(equipment);
  const primaryWeapon = getActivePrimaryWeapon(equipment);
  const secondaryWeapon = getActiveSecondaryWeapon(equipment);
  const wheelchair = getActiveCombatWheelchair(equipment);

  const activeCustomSlots = (equipment.customSlots ?? []).filter(
    slot => slot.activated !== false
  );

  return aggregateEquipmentStats(
    armor,
    primaryWeapon,
    secondaryWeapon,
    wheelchair,
    activeCustomSlots
  );
}

interface ExtendedAutoCalculateContext {
  classHp: number;
  /** For tier-based features (not HP per SRD) */
  classTier: number;
  classEvasion: number;
  level: number;
  armorScore: number;
  armorEvasionModifier: number;
  armorThresholdsMajor: number;
  armorThresholdsSevere: number;
  equipmentFeatureModifiers: AggregatedEquipmentStats;
}

interface BuildAutoCalculateContextParams {
  classStats: { hp: number; evasion: number };
  armorStats: {
    score: number;
    evasionMod: number;
    major: number;
    severe: number;
  };
  level: number;
  tier: number;
  equipment: EquipmentState;
}

function buildAutoCalculateContext(
  params: BuildAutoCalculateContextParams
): ExtendedAutoCalculateContext {
  return {
    classHp: params.classStats.hp,
    classTier: params.tier,
    classEvasion: params.classStats.evasion,
    level: params.level,
    armorScore: params.armorStats.score,
    armorEvasionModifier: params.armorStats.evasionMod,
    armorThresholdsMajor: params.armorStats.major,
    armorThresholdsSevere: params.armorStats.severe,
    equipmentFeatureModifiers: getEquipmentFeatureModifiers(params.equipment),
  };
}

/**
 * Per SRD: HP is only gained through class base + level-up selections.
 */
function computeExtendedAutoValues(ctx: ExtendedAutoCalculateContext) {
  const levelBonus = Math.max(0, ctx.level);
  const featureMods = ctx.equipmentFeatureModifiers;

  return {
    // HP: class base only (level-up selections tracked separately)
    maxHp: ctx.classHp,

    // Evasion: class base + armor modifier + equipment feature modifiers
    evasion: ctx.classEvasion + ctx.armorEvasionModifier + featureMods.evasion,

    // Armor Score: base armor score + equipment feature modifiers
    armorScore: ctx.armorScore + featureMods.armorScore,

    // Proficiency modifier from equipment
    proficiencyModifier: featureMods.proficiency,

    // Thresholds: armor base + level + equipment feature modifiers
    thresholdsMajor:
      ctx.armorThresholdsMajor + levelBonus + featureMods.majorThreshold,
    thresholdsSevere:
      ctx.armorThresholdsSevere + levelBonus + featureMods.severeThreshold,

    // Trait modifiers from equipment
    traitModifiers: featureMods.traits,

    // Roll modifiers from equipment
    attackRollModifier: featureMods.attackRolls,
    spellcastRollModifier: featureMods.spellcastRolls,

    // Raw feature modifiers for display
    featureModifiers: featureMods,
  };
}
