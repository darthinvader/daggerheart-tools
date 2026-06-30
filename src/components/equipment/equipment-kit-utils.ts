import { Accessibility as Wheelchair } from 'lucide-react';
import { Axe, Gem, Shield, Sword } from 'lucide-react';

import type { EquipmentState } from './equipment-types';
import {
  getArmorData,
  getWeaponData,
  getWheelchairData,
} from './summary/data-helpers';
import type { EditingSection } from './use-equipment-editor';

export type KitSlotId = NonNullable<EditingSection>;

export interface KitSlotSpec {
  id: KitSlotId;
  label: string;
  hint: string;
  name: string;
  meta?: string;
  empty: boolean;
  icon: typeof Sword;
}

export const KIT_SLOT_COPY: Record<
  KitSlotId,
  { label: string; hint: string; icon: typeof Sword }
> = {
  primary: {
    label: 'Primary weapon',
    hint: 'Your main attack — sword, bow, staff…',
    icon: Sword,
  },
  secondary: {
    label: 'Secondary weapon',
    hint: 'Optional — shield, dagger, wand, or leave empty',
    icon: Axe,
  },
  armor: {
    label: 'Armor',
    hint: 'What you wear — leather, mail, plate…',
    icon: Shield,
  },
  wheelchair: {
    label: 'Combat wheelchair',
    hint: 'Wheelchair stats if your character uses one',
    icon: Wheelchair,
  },
  custom: {
    label: 'Custom gear',
    hint: 'Rings, cloaks, charms — homebrew worn items',
    icon: Gem,
  },
};

function formatWeaponMeta(
  weapon: ReturnType<typeof getWeaponData>
): string | undefined {
  if (weapon.isEmpty) return undefined;
  return [weapon.damage, weapon.trait, weapon.range]
    .filter(Boolean)
    .join(' · ');
}

function formatArmorMeta(
  armor: ReturnType<typeof getArmorData>
): string | undefined {
  if (armor.isEmpty) return undefined;
  const parts: string[] = [];
  if (armor.baseScore != null) parts.push(`Score ${armor.baseScore}`);
  if (armor.major != null && armor.severe != null) {
    parts.push(`${armor.major}/${armor.severe}`);
  }
  return parts.join(' · ') || undefined;
}

export function buildKitSlots(equipment: EquipmentState): KitSlotSpec[] {
  const primary = getWeaponData(
    equipment.primaryWeaponMode,
    equipment.primaryWeapon,
    equipment.homebrewPrimaryWeapon
  );
  const secondary = getWeaponData(
    equipment.secondaryWeaponMode,
    equipment.secondaryWeapon,
    equipment.homebrewSecondaryWeapon
  );
  const armor = getArmorData(
    equipment.armorMode,
    equipment.armor,
    equipment.homebrewArmor
  );
  const wheelchair = getWheelchairData(
    equipment.useCombatWheelchair,
    equipment.wheelchairMode,
    equipment.combatWheelchair,
    equipment.homebrewWheelchair
  );

  const slots: KitSlotSpec[] = [
    {
      id: 'primary',
      ...KIT_SLOT_COPY.primary,
      name: primary.isEmpty ? 'Not equipped' : primary.name,
      meta: formatWeaponMeta(primary),
      empty: primary.isEmpty,
    },
    {
      id: 'secondary',
      ...KIT_SLOT_COPY.secondary,
      name: secondary.isEmpty ? 'Not equipped' : secondary.name,
      meta: formatWeaponMeta(secondary),
      empty: secondary.isEmpty,
    },
    {
      id: 'armor',
      ...KIT_SLOT_COPY.armor,
      name: armor.isEmpty ? 'Not equipped' : armor.name,
      meta: formatArmorMeta(armor),
      empty: armor.isEmpty,
    },
  ];

  if (equipment.useCombatWheelchair) {
    slots.push({
      id: 'wheelchair',
      ...KIT_SLOT_COPY.wheelchair,
      name: wheelchair.isEmpty ? 'Not equipped' : wheelchair.name,
      meta: wheelchair.trait,
      empty: wheelchair.isEmpty,
    });
  }

  const customCount = equipment.customSlots?.length ?? 0;
  slots.push({
    id: 'custom',
    ...KIT_SLOT_COPY.custom,
    name:
      customCount > 0
        ? `${customCount} item${customCount === 1 ? '' : 's'}`
        : 'None yet',
    meta: customCount > 0 ? 'Tap to edit' : undefined,
    empty: customCount === 0,
  });

  return slots;
}
