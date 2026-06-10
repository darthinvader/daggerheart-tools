import type { EquipmentState } from '@/components/equipment/equipment-editor';
import type { EditingSection } from '@/components/equipment/use-equipment-editor';
import { getTierFromLevel } from '@/lib/character-stats-engine/adapters';

import type { RuleDeviation } from './rule-deviations';

function parseItemTier(tier: string | number | undefined): number | null {
  if (tier == null || tier === '') return null;
  const parsed = typeof tier === 'string' ? Number.parseInt(tier, 10) : tier;
  return Number.isFinite(parsed) ? parsed : null;
}

function getSlotItem(
  equipment: EquipmentState,
  section: Exclude<EditingSection, null | 'custom'>
) {
  switch (section) {
    case 'primary':
      return equipment.primaryWeaponMode === 'homebrew'
        ? equipment.homebrewPrimaryWeapon
        : equipment.primaryWeapon;
    case 'secondary':
      return equipment.secondaryWeaponMode === 'homebrew'
        ? equipment.homebrewSecondaryWeapon
        : equipment.secondaryWeapon;
    case 'armor':
      return equipment.armorMode === 'homebrew'
        ? equipment.homebrewArmor
        : equipment.armor;
    case 'wheelchair':
      return equipment.wheelchairMode === 'homebrew'
        ? equipment.homebrewWheelchair
        : equipment.combatWheelchair;
    default:
      return null;
  }
}

/** SRD advisory when editing a slot whose tier exceeds the character's tier. */
export function detectEquipmentSlotAdvisories(
  equipment: EquipmentState,
  editingSection: EditingSection,
  characterLevel: number
): RuleDeviation[] {
  if (!editingSection || editingSection === 'custom') return [];

  const item = getSlotItem(equipment, editingSection);
  if (!item || typeof item !== 'object' || !('tier' in item)) return [];

  const itemTier = parseItemTier(item.tier as string | number | undefined);
  if (itemTier == null) return [];

  const characterTier = getTierFromLevel(characterLevel);
  if (itemTier <= characterTier) return [];

  return [
    {
      id: `equipment-tier-${editingSection}-${itemTier}`,
      message: `This equipment is Tier ${itemTier}; your character is Tier ${characterTier} (level ${characterLevel}). Equipment tiers normally match character tier.`,
      severity: 'info',
    },
  ];
}
