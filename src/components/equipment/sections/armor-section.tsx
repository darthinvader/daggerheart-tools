import { ALL_STANDARD_ARMOR } from '@/lib/data/equipment';
import { Shield } from '@/lib/icons';
import type { Gold } from '@/lib/schemas/character-state';
import type { StandardArmor } from '@/lib/schemas/equipment';

import type { EquipmentState } from '../equipment-editor';
import { type EquipmentMode, EquipmentModeTabs } from '../equipment-mode-tabs';
import { EquipmentSection } from '../equipment-section';
import { patchEquipStandardArmor } from '../equipment-slot-equip';
import { EquipmentSlotStudio } from '../equipment-slot-studio';
import { HomebrewArmorForm } from '../homebrew-armor-form';
import { HomebrewEquipmentBrowser } from '../homebrew-equipment-browser';

interface ArmorSectionProps {
  mode: EquipmentMode;
  onModeChange: (mode: EquipmentMode) => void;
  armor: StandardArmor | null;
  onArmorChange: (armor: StandardArmor | null) => void;
  homebrewArmor: Partial<StandardArmor>;
  onHomebrewChange: (value: Partial<StandardArmor>) => void;
  allowedTiers?: string[];
  campaignId?: string;
  studio?: boolean;
  commitPatch?: (updates: Partial<EquipmentState>, close?: boolean) => void;
  goldDisplay?: Pick<Gold, 'displayDenomination' | 'showCoins'>;
}

export function ArmorSection({
  mode,
  onModeChange,
  armor,
  onArmorChange,
  homebrewArmor,
  onHomebrewChange,
  allowedTiers,
  campaignId,
  studio,
  commitPatch,
  goldDisplay,
}: ArmorSectionProps) {
  const pickStandard = (item: StandardArmor | null) => {
    if (studio && commitPatch) {
      commitPatch(patchEquipStandardArmor(item), item !== null);
      return;
    }
    onArmorChange(item);
  };

  if (studio) {
    return (
      <EquipmentSlotStudio studio>
        <EquipmentSection
          title="Armor"
          icon={Shield}
          items={ALL_STANDARD_ARMOR}
          selectedItem={armor}
          onSelect={pickStandard}
          allowedTiers={allowedTiers}
          studio
          pickerKind="armor"
          stripeClass="bg-slate-500"
          goldDisplay={goldDisplay}
        />
      </EquipmentSlotStudio>
    );
  }

  return (
    <EquipmentSlotStudio studio={false}>
      <EquipmentModeTabs activeMode={mode} onModeChange={onModeChange} />
      {mode === 'custom' ? (
        <HomebrewArmorForm value={homebrewArmor} onChange={onHomebrewChange} />
      ) : mode === 'homebrew' ? (
        <HomebrewEquipmentBrowser<StandardArmor>
          equipmentType="armor"
          campaignId={campaignId}
          selectedItem={armor}
          onSelect={(item, _contentId) => onArmorChange(item)}
          emptyMessage="No homebrew armor found."
        />
      ) : (
        <EquipmentSection
          title="Armor"
          icon={Shield}
          items={ALL_STANDARD_ARMOR}
          selectedItem={armor}
          onSelect={pickStandard}
          allowedTiers={allowedTiers}
          pickerKind="armor"
          stripeClass="bg-slate-500"
          goldDisplay={goldDisplay}
        />
      )}
    </EquipmentSlotStudio>
  );
}
