import type { Gold } from '@/lib/schemas/character-state';

import type { EquipmentState } from './equipment-editor';
import { ArmorSection } from './sections/armor-section';
import { CustomEquipmentSection } from './sections/custom-equipment-section';
import { PrimaryWeaponSection } from './sections/primary-weapon-section';
import { SecondaryWeaponSection } from './sections/secondary-weapon-section';
import { WheelchairSection } from './sections/wheelchair-section';
import type { EditingSection } from './use-equipment-editor';

type GoldDisplayPrefs = Pick<Gold, 'displayDenomination' | 'showCoins'>;

interface EditSectionContentProps {
  editingSection: EditingSection;
  draftEquipment: EquipmentState;
  updateDraft: (updates: Partial<EquipmentState>) => void;
  commitPatch?: (updates: Partial<EquipmentState>, close?: boolean) => void;
  handleAddCustomSlot: () => void;
  hideDialogHeader?: boolean;
  studio?: boolean;
  allowedTiers?: string[];
  campaignId?: string;
  goldDisplay?: GoldDisplayPrefs;
}

export function EditSectionContent({
  editingSection,
  draftEquipment,
  updateDraft,
  commitPatch,
  handleAddCustomSlot,
  hideDialogHeader,
  studio,
  allowedTiers,
  campaignId,
  goldDisplay,
}: EditSectionContentProps) {
  const studioProps = studio ? { studio: true as const, commitPatch } : {};

  switch (editingSection) {
    case 'primary':
      return (
        <PrimaryWeaponSection
          mode={draftEquipment.primaryWeaponMode}
          onModeChange={mode => updateDraft({ primaryWeaponMode: mode })}
          weapon={draftEquipment.primaryWeapon}
          onWeaponChange={weapon => updateDraft({ primaryWeapon: weapon })}
          homebrewWeapon={draftEquipment.homebrewPrimaryWeapon}
          onHomebrewChange={v => updateDraft({ homebrewPrimaryWeapon: v })}
          allowedTiers={allowedTiers}
          campaignId={campaignId}
          goldDisplay={goldDisplay}
          {...studioProps}
        />
      );
    case 'secondary':
      return (
        <SecondaryWeaponSection
          mode={draftEquipment.secondaryWeaponMode}
          onModeChange={mode => updateDraft({ secondaryWeaponMode: mode })}
          weapon={draftEquipment.secondaryWeapon}
          onWeaponChange={weapon => updateDraft({ secondaryWeapon: weapon })}
          homebrewWeapon={draftEquipment.homebrewSecondaryWeapon}
          onHomebrewChange={v => updateDraft({ homebrewSecondaryWeapon: v })}
          allowedTiers={allowedTiers}
          campaignId={campaignId}
          goldDisplay={goldDisplay}
          {...studioProps}
        />
      );
    case 'armor':
      return (
        <ArmorSection
          mode={draftEquipment.armorMode}
          onModeChange={mode => updateDraft({ armorMode: mode })}
          armor={draftEquipment.armor}
          onArmorChange={armor => updateDraft({ armor })}
          homebrewArmor={draftEquipment.homebrewArmor}
          onHomebrewChange={v => updateDraft({ homebrewArmor: v })}
          allowedTiers={allowedTiers}
          campaignId={campaignId}
          goldDisplay={goldDisplay}
          {...studioProps}
        />
      );
    case 'wheelchair':
      return (
        <WheelchairSection
          enabled={draftEquipment.useCombatWheelchair}
          onEnabledChange={v => updateDraft({ useCombatWheelchair: v })}
          mode={draftEquipment.wheelchairMode}
          onModeChange={mode => updateDraft({ wheelchairMode: mode })}
          wheelchair={draftEquipment.combatWheelchair}
          onWheelchairChange={chair => updateDraft({ combatWheelchair: chair })}
          homebrewWheelchair={draftEquipment.homebrewWheelchair}
          onHomebrewChange={v => updateDraft({ homebrewWheelchair: v })}
          hideTitle={hideDialogHeader}
          allowedTiers={allowedTiers}
          campaignId={campaignId}
          goldDisplay={goldDisplay}
          {...studioProps}
        />
      );
    case 'custom':
      return (
        <CustomEquipmentSection
          slots={draftEquipment.customSlots ?? []}
          onAdd={handleAddCustomSlot}
          onUpdate={(id, eq) =>
            updateDraft({
              customSlots: (draftEquipment.customSlots ?? []).map(s =>
                s.id === id ? eq : s
              ),
            })
          }
          onDelete={id =>
            updateDraft({
              customSlots: (draftEquipment.customSlots ?? []).filter(
                s => s.id !== id
              ),
            })
          }
          hideTitle={hideDialogHeader}
          studio={studio}
        />
      );
    default:
      return null;
  }
}
