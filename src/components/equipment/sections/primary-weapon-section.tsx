import { ALL_PRIMARY_WEAPONS } from '@/lib/data/equipment';
import { Sword } from '@/lib/icons';
import type { Gold } from '@/lib/schemas/character-state';
import type { PrimaryWeapon } from '@/lib/schemas/equipment';

import type { EquipmentState } from '../equipment-editor';
import { type EquipmentMode, EquipmentModeTabs } from '../equipment-mode-tabs';
import { EquipmentSection } from '../equipment-section';
import { patchEquipStandardPrimary } from '../equipment-slot-equip';
import { EquipmentSlotStudio } from '../equipment-slot-studio';
import { HomebrewEquipmentBrowser } from '../homebrew-equipment-browser';
import { HomebrewWeaponForm } from '../homebrew-weapon-form';

interface PrimaryWeaponSectionProps {
  mode: EquipmentMode;
  onModeChange: (mode: EquipmentMode) => void;
  weapon: PrimaryWeapon | null;
  onWeaponChange: (weapon: PrimaryWeapon | null) => void;
  homebrewWeapon: Partial<PrimaryWeapon>;
  onHomebrewChange: (value: Partial<PrimaryWeapon>) => void;
  allowedTiers?: string[];
  campaignId?: string;
  studio?: boolean;
  commitPatch?: (updates: Partial<EquipmentState>, close?: boolean) => void;
  goldDisplay?: Pick<Gold, 'displayDenomination' | 'showCoins'>;
}

export function PrimaryWeaponSection({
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
}: PrimaryWeaponSectionProps) {
  const pickStandard = (item: PrimaryWeapon | null) => {
    if (studio && commitPatch) {
      commitPatch(patchEquipStandardPrimary(item), item !== null);
      return;
    }
    onWeaponChange(item);
  };

  if (studio) {
    return (
      <EquipmentSlotStudio studio>
        <EquipmentSection
          title="Primary Weapons"
          icon={Sword}
          items={ALL_PRIMARY_WEAPONS}
          selectedItem={weapon}
          onSelect={pickStandard}
          allowedTiers={allowedTiers}
          studio
          pickerKind="weapon"
          stripeClass="bg-red-500"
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
          weaponType="Primary"
          value={homebrewWeapon}
          onChange={onHomebrewChange}
        />
      ) : mode === 'homebrew' ? (
        <HomebrewEquipmentBrowser<PrimaryWeapon>
          equipmentType="weapon"
          campaignId={campaignId}
          selectedItem={weapon}
          onSelect={(item, _contentId) => onWeaponChange(item)}
          emptyMessage="No homebrew primary weapons found."
        />
      ) : (
        <EquipmentSection
          title="Primary Weapons"
          icon={Sword}
          items={ALL_PRIMARY_WEAPONS}
          selectedItem={weapon}
          onSelect={pickStandard}
          allowedTiers={allowedTiers}
          pickerKind="weapon"
          stripeClass="bg-red-500"
          goldDisplay={goldDisplay}
        />
      )}
    </EquipmentSlotStudio>
  );
}
