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
