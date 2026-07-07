/**
 * Equipment Form Sections (re-export shell).
 *
 * Implementations live in the `equipment-form-*` siblings: shared constants,
 * weapon, armor, wheelchair, and custom-equipment/features/description/actions.
 * Existing importers keep importing from this module.
 */

export { ArmorSection } from './equipment-form-armor';
export {
  CustomEquipmentSection,
  EquipmentDescriptionSection,
  EquipmentFeaturesSection,
  type EquipmentFeatureState,
  EquipmentFormActions,
} from './equipment-form-custom';
export { WeaponSection } from './equipment-form-weapon';
export { WheelchairSection } from './equipment-form-wheelchair';
