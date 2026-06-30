import { EquipmentSlotIcons } from '@/lib/icons';
import type { LucideIcon } from '@/lib/icons';

/**
 * Shared constants for equipment components.
 * Centralizes configuration to avoid duplication and ensure consistency.
 */

/** Preset slot types for custom equipment with their icon components */
export const SLOT_PRESETS = [
  { name: 'Ring', iconKey: 'ring' as const },
  { name: 'Necklace', iconKey: 'necklace' as const },
  { name: 'Cloak', iconKey: 'cloak' as const },
  { name: 'Belt', iconKey: 'necklace' as const },
  { name: 'Boots', iconKey: 'boots' as const },
  { name: 'Gloves', iconKey: 'gloves' as const },
  { name: 'Bracers', iconKey: 'bracers' as const },
  { name: 'Circlet', iconKey: 'circlet' as const },
  { name: 'Amulet', iconKey: 'amulet' as const },
  { name: 'Trinket', iconKey: 'trinket' as const },
  { name: 'Custom', iconKey: 'custom' as const },
] as const;

/** Get the icon component for a slot preset */
export function getSlotIcon(
  iconKey: keyof typeof EquipmentSlotIcons
): LucideIcon {
  return EquipmentSlotIcons[iconKey];
}

type SlotPreset = (typeof SLOT_PRESETS)[number];
export type SlotPresetName = SlotPreset['name'];

/** Default equipment state for new characters */
export const DEFAULT_EQUIPMENT_STATE = {
  primaryWeapon: null,
  primaryWeaponMode: 'standard' as const,
  homebrewPrimaryWeapon: { type: 'Primary' as const, features: [] },
  primaryWeaponActivated: true,

  secondaryWeapon: null,
  secondaryWeaponMode: 'standard' as const,
  homebrewSecondaryWeapon: { type: 'Secondary' as const, features: [] },
  secondaryWeaponActivated: true,

  armor: null,
  armorMode: 'standard' as const,
  homebrewArmor: { features: [] },
  armorActivated: true,

  useCombatWheelchair: false,
  combatWheelchair: null,
  wheelchairMode: 'standard' as const,
  homebrewWheelchair: {
    type: 'Primary' as const,
    features: [],
    wheelchairFeatures: [],
    frameType: 'Light' as const,
  },
  wheelchairActivated: true,

  customSlots: [],
};
