import type {
  CombatWheelchair,
  PrimaryWeapon,
  SecondaryWeapon,
  StandardArmor,
} from '@/lib/schemas/equipment';

import type { CustomEquipment } from './custom-slot-editor';

/** 'standard' = SRD; 'homebrew' = library; 'custom' = inline creator */
export type EquipmentMode = 'standard' | 'homebrew' | 'custom';

export interface EquipmentState {
  primaryWeapon: PrimaryWeapon | null;
  primaryWeaponMode: EquipmentMode;
  homebrewPrimaryWeapon: Partial<PrimaryWeapon>;
  primaryWeaponActivated?: boolean;

  secondaryWeapon: SecondaryWeapon | null;
  secondaryWeaponMode: EquipmentMode;
  homebrewSecondaryWeapon: Partial<SecondaryWeapon>;
  secondaryWeaponActivated?: boolean;

  armor: StandardArmor | null;
  armorMode: EquipmentMode;
  homebrewArmor: Partial<StandardArmor>;
  armorActivated?: boolean;

  useCombatWheelchair: boolean;
  combatWheelchair: CombatWheelchair | null;
  wheelchairMode: EquipmentMode;
  homebrewWheelchair: Partial<CombatWheelchair>;
  wheelchairActivated?: boolean;

  customSlots: CustomEquipment[];
}
