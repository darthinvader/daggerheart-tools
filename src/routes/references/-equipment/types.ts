import type {
  CombatWheelchair,
  PrimaryWeapon,
  SecondaryWeapon,
  SpecialArmor,
  StandardArmor,
} from '@/lib/schemas/equipment';

export type EquipmentItem =
  | { type: 'primary'; data: PrimaryWeapon }
  | { type: 'secondary'; data: SecondaryWeapon }
  | { type: 'armor'; data: StandardArmor | SpecialArmor }
  | { type: 'wheelchair'; data: CombatWheelchair };
