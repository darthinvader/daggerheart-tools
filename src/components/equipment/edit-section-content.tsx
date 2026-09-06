import type { Gold } from '@/lib/schemas/character-state';

import type { EquipmentState } from './equipment-types';
import { CustomEquipmentSlotSection } from './sections/custom-equipment-slot-section';
import { StandardGearSlotSection } from './sections/standard-gear-slot-section';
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
  /** Hide homebrew/custom mode tabs (starter creation = SRD gear only). */
  standardOnly?: boolean;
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
  standardOnly,
}: EditSectionContentProps) {
  const studioProps = studio ? { studio: true as const, commitPatch } : {};

  switch (editingSection) {
    case 'primary':
      return (
        <StandardGearSlotSection
          slot="primary"
          mode={draftEquipment.primaryWeaponMode}
          onModeChange={mode => updateDraft({ primaryWeaponMode: mode })}
          weapon={draftEquipment.primaryWeapon}
          onWeaponChange={weapon => updateDraft({ primaryWeapon: weapon })}
          homebrewWeapon={draftEquipment.homebrewPrimaryWeapon}
          onHomebrewWeaponChange={v =>
            updateDraft({ homebrewPrimaryWeapon: v })
          }
          allowedTiers={allowedTiers}
          campaignId={campaignId}
          goldDisplay={goldDisplay}
          standardOnly={standardOnly}
          {...studioProps}
        />
      );
    case 'secondary':
      return (
        <StandardGearSlotSection
          slot="secondary"
          mode={draftEquipment.secondaryWeaponMode}
          onModeChange={mode => updateDraft({ secondaryWeaponMode: mode })}
          weapon={draftEquipment.secondaryWeapon}
          onWeaponChange={weapon => updateDraft({ secondaryWeapon: weapon })}
          homebrewWeapon={draftEquipment.homebrewSecondaryWeapon}
          onHomebrewWeaponChange={v =>
            updateDraft({ homebrewSecondaryWeapon: v })
          }
          allowedTiers={allowedTiers}
          campaignId={campaignId}
          goldDisplay={goldDisplay}
          standardOnly={standardOnly}
          {...studioProps}
        />
      );
    case 'armor':
      return (
        <StandardGearSlotSection
          slot="armor"
          mode={draftEquipment.armorMode}
          onModeChange={mode => updateDraft({ armorMode: mode })}
          armor={draftEquipment.armor}
          onArmorChange={armor => updateDraft({ armor })}
          homebrewArmor={draftEquipment.homebrewArmor}
          onHomebrewArmorChange={v => updateDraft({ homebrewArmor: v })}
          allowedTiers={allowedTiers}
          campaignId={campaignId}
          goldDisplay={goldDisplay}
          standardOnly={standardOnly}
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
          standardOnly={standardOnly}
          {...studioProps}
        />
      );
    case 'custom':
      return (
        <CustomEquipmentSlotSection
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
