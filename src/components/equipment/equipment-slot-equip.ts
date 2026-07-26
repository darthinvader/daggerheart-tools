import type {
  CombatWheelchair,
  PrimaryWeapon,
  SecondaryWeapon,
  StandardArmor,
} from '@/lib/schemas/equipment';

import type { EquipmentState } from './equipment-types';

export function patchEquipStandardPrimary(
  weapon: PrimaryWeapon | null
): Partial<EquipmentState> {
  return {
    primaryWeaponMode: 'standard',
    primaryWeapon: weapon,
    homebrewPrimaryWeapon: { type: 'Primary', features: [] },
  };
}

export function patchEquipStandardSecondary(
  weapon: SecondaryWeapon | null
): Partial<EquipmentState> {
  return {
    secondaryWeaponMode: 'standard',
    secondaryWeapon: weapon,
    homebrewSecondaryWeapon: { type: 'Secondary', features: [] },
  };
}

export function patchEquipStandardArmor(
  armor: StandardArmor | null
): Partial<EquipmentState> {
  return {
    armorMode: 'standard',
    armor,
    homebrewArmor: {},
  };
}

export function patchEquipStandardWheelchair(
  wheelchair: CombatWheelchair | null
): Partial<EquipmentState> {
  return {
    wheelchairMode: 'standard',
    combatWheelchair: wheelchair,
    homebrewWheelchair: {},
  };
}
