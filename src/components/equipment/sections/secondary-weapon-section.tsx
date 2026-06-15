import { ALL_SECONDARY_WEAPONS } from '@/lib/data/equipment';
import { Axe } from '@/lib/icons';
import type { Gold } from '@/lib/schemas/character-state';
import type { SecondaryWeapon } from '@/lib/schemas/equipment';

import type { EquipmentState } from '../equipment-editor';
import { type EquipmentMode, EquipmentModeTabs } from '../equipment-mode-tabs';
import { EquipmentSection } from '../equipment-section';
import { patchEquipStandardSecondary } from '../equipment-slot-equip';
import { EquipmentSlotStudio } from '../equipment-slot-studio';
import { HomebrewEquipmentBrowser } from '../homebrew-equipment-browser';
import { HomebrewWeaponForm } from '../homebrew-weapon-form';

interface SecondaryWeaponSectionProps {
  mode: EquipmentMode;
  onModeChange: (mode: EquipmentMode) => void;
  weapon: SecondaryWeapon | null;
  onWeaponChange: (weapon: SecondaryWeapon | null) => void;
  homebrewWeapon: Partial<SecondaryWeapon>;
  onHomebrewChange: (value: Partial<SecondaryWeapon>) => void;
  allowedTiers?: string[];
  campaignId?: string;
  studio?: boolean;
  commitPatch?: (updates: Partial<EquipmentState>, close?: boolean) => void;
  goldDisplay?: Pick<Gold, 'displayDenomination' | 'showCoins'>;
}

export function SecondaryWeaponSection({
  mode,
  onModeChange,
  weapon,
  onWeaponChange,
  homebrewWeapon,
  onHomebrewChange,
  allowedTiers,
  campaignId,
  studio,
  commitPatch,
  goldDisplay,
}: SecondaryWeaponSectionProps) {
  const pickStandard = (item: SecondaryWeapon | null) => {
    if (studio && commitPatch) {
      commitPatch(patchEquipStandardSecondary(item), item !== null);
      return;
    }
    onWeaponChange(item);
  };

  if (studio) {
    return (
      <EquipmentSlotStudio studio>
        <EquipmentSection
          title="Secondary Weapons"
          icon={Axe}
          items={ALL_SECONDARY_WEAPONS}
          selectedItem={weapon}
          onSelect={pickStandard}
          allowedTiers={allowedTiers}
          studio
          pickerKind="weapon"
          stripeClass="bg-blue-500"
          goldDisplay={goldDisplay}
        />
      </EquipmentSlotStudio>
    );
  }

  return (
    <EquipmentSlotStudio studio={false}>
      <EquipmentModeTabs activeMode={mode} onModeChange={onModeChange} />
      {mode === 'custom' ? (
        <HomebrewWeaponForm
          weaponType="Secondary"
          value={homebrewWeapon}
          onChange={onHomebrewChange}
        />
      ) : mode === 'homebrew' ? (
        <HomebrewEquipmentBrowser<SecondaryWeapon>
          equipmentType="weapon"
          campaignId={campaignId}
          selectedItem={weapon}
          onSelect={(item, _contentId) => onWeaponChange(item)}
          emptyMessage="No homebrew secondary weapons found."
        />
      ) : (
        <EquipmentSection
          title="Secondary Weapons"
          icon={Axe}
          items={ALL_SECONDARY_WEAPONS}
          selectedItem={weapon}
          onSelect={pickStandard}
          allowedTiers={allowedTiers}
          pickerKind="weapon"
          stripeClass="bg-blue-500"
          goldDisplay={goldDisplay}
        />
      )}
    </EquipmentSlotStudio>
  );
}
