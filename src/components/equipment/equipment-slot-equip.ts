import type {
  CombatWheelchair,
  PrimaryWeapon,
  SecondaryWeapon,
  StandardArmor,
} from '@/lib/schemas/equipment';
import type {
  HomebrewContent,
  HomebrewCustomEquipmentContent,
  HomebrewEquipment,
} from '@/lib/schemas/homebrew';
import { generateId } from '@/lib/utils';

import type { CustomEquipment } from './custom-slot-editor';
import type { EquipmentState } from './equipment-types';

export type HomebrewCreatorKind =
  | 'weapon-primary'
  | 'weapon-secondary'
  | 'armor'
  | 'wheelchair'
  | 'custom-gear';

export function homebrewCustomToSlot(
  content: HomebrewCustomEquipmentContent
): CustomEquipment {
  return {
    id: generateId(),
    name: content.name,
    slotName: content.slotName,
    slotIconKey: content.slotIconKey,
    description: content.description,
    features: content.features ?? [],
  };
}

export function patchEquipHomebrewContent(
  section: NonNullable<
    | HomebrewCreatorKind
    | 'primary'
    | 'secondary'
    | 'armor'
    | 'wheelchair'
    | 'custom'
  >,
  content: HomebrewContent
): Partial<EquipmentState> {
  if (content.contentType !== 'equipment') return {};
  const data = content.content as HomebrewEquipment['content'];

  switch (section) {
    case 'primary':
    case 'weapon-primary':
      if (data.equipmentType === 'weapon') {
        return {
          primaryWeaponMode: 'homebrew',
          primaryWeapon: null,
          homebrewPrimaryWeapon: data as Partial<PrimaryWeapon>,
        };
      }
      break;
    case 'secondary':
    case 'weapon-secondary':
      if (data.equipmentType === 'weapon') {
        return {
          secondaryWeaponMode: 'homebrew',
          secondaryWeapon: null,
          homebrewSecondaryWeapon: data as Partial<SecondaryWeapon>,
        };
      }
      break;
    case 'armor':
      if (data.equipmentType === 'armor') {
        return {
          armorMode: 'homebrew',
          armor: null,
          homebrewArmor: data as Partial<StandardArmor>,
        };
      }
      break;
    case 'wheelchair':
      if (data.equipmentType === 'wheelchair') {
        return {
          wheelchairMode: 'homebrew',
          combatWheelchair: null,
          homebrewWheelchair: data as Partial<CombatWheelchair>,
        };
      }
      break;
    case 'custom':
    case 'custom-gear':
      if (data.equipmentType === 'custom') {
        return {
          customSlots: [homebrewCustomToSlot(data)],
        };
      }
      break;
  }

  return {};
}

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

export function patchAddCustomGearSlot(
  slots: CustomEquipment[],
  content: HomebrewCustomEquipmentContent
): Partial<EquipmentState> {
  const next = homebrewCustomToSlot(content);
  if (slots.some(slot => slot.name === next.name)) {
    return {};
  }
  return { customSlots: [...slots, next] };
}

export function creatorKindForSection(
  section: 'primary' | 'secondary' | 'armor' | 'wheelchair' | 'custom'
): HomebrewCreatorKind {
  switch (section) {
    case 'primary':
      return 'weapon-primary';
    case 'secondary':
      return 'weapon-secondary';
    case 'armor':
      return 'armor';
    case 'wheelchair':
      return 'wheelchair';
    case 'custom':
      return 'custom-gear';
  }
}
