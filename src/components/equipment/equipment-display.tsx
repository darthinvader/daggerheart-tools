import { Shield } from 'lucide-react';
import { lazy, Suspense, useCallback } from 'react';
import { useSheetShellClasses } from '@/components/character-sheet/character-sheet-content-context';
import { useIsMobile } from '@/hooks/use-mobile';
import type { SheetSectionMode } from '@/lib/character-sheet/section-mode';
import { cn } from '@/lib/utils';

import { EquipmentCardsGrid } from './equipment-cards-grid';
import { SlotEditorPanel } from './slot-editor-panel';

const EquipmentEditDialog = lazy(() =>
  import('./equipment-edit-dialog').then(m => ({
    default: m.EquipmentEditDialog,
  }))
);
import type { EquipmentState } from './equipment-types';
import { useEquipmentEditor } from './use-equipment-editor';

interface EquipmentDisplayProps {
  equipment: EquipmentState;
  onChange?: (equipment: EquipmentState) => void;
  className?: string;
  readOnly?: boolean;
  /** build = slot editing; play = activation toggles only */
  mode?: SheetSectionMode;
  hideDialogHeader?: boolean;
  /** Hide card header when parent section supplies the title */
  hideHeader?: boolean;
  /** Desktop build: inline slot panel instead of modal */
  inlineEditor?: boolean;
  allowedTiers?: string[];
  campaignId?: string;
  characterLevel?: number;
  /** Hide homebrew/custom entry points (starter creation = SRD gear only). */
  standardOnly?: boolean;
}

export function EquipmentDisplay({
  equipment,
  onChange,
  className,
  readOnly = false,
  mode = 'build',
  hideDialogHeader = false,
  hideHeader = false,
  inlineEditor = false,
  allowedTiers,
  campaignId,
  characterLevel,
  standardOnly = false,
}: EquipmentDisplayProps) {
  const isMobile = useIsMobile();
  const useInlinePanel = inlineEditor && !isMobile;
  const shell = useSheetShellClasses(className);
  const slotReadOnly = readOnly || mode === 'play';
  const showActivationToggles = mode === 'play' && !readOnly;
  const {
    editingSection,
    draftEquipment,
    openSection,
    closeSection,
    handleSave,
    updateDraft,
    handleAddCustomSlot,
  } = useEquipmentEditor(equipment, onChange);

  const handleToggleWheelchair = useCallback(
    (enabled: boolean) => {
      onChange?.({ ...equipment, useCombatWheelchair: enabled });
    },
    [equipment, onChange]
  );

  const handleTogglePrimaryActivated = useCallback(() => {
    onChange?.({
      ...equipment,
      primaryWeaponActivated: equipment.primaryWeaponActivated === false,
    });
  }, [equipment, onChange]);

  const handleToggleSecondaryActivated = useCallback(() => {
    onChange?.({
      ...equipment,
      secondaryWeaponActivated: equipment.secondaryWeaponActivated === false,
    });
  }, [equipment, onChange]);

  const handleToggleArmorActivated = useCallback(() => {
    onChange?.({
      ...equipment,
      armorActivated: equipment.armorActivated === false,
    });
  }, [equipment, onChange]);

  const handleToggleWheelchairActivated = useCallback(() => {
    onChange?.({
      ...equipment,
      wheelchairActivated: equipment.wheelchairActivated === false,
    });
  }, [equipment, onChange]);

  const handleToggleCustomSlotActivated = useCallback(
    (slotId: string) => {
      onChange?.({
        ...equipment,
        customSlots: (equipment.customSlots ?? []).map(slot =>
          slot.id === slotId
            ? { ...slot, activated: slot.activated === false }
            : slot
        ),
      });
    },
    [equipment, onChange]
  );

  return (
    <>
      <section className={shell.shell}>
        {!hideHeader ? (
          <div className={shell.header}>
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              <h3 className={shell.title}>Equipment</h3>
            </div>
          </div>
        ) : null}

        <div
          className={cn(shell.body, 'overflow-y-auto', hideHeader && 'pt-0')}
        >
          <EquipmentCardsGrid
            equipment={equipment}
            readOnly={slotReadOnly}
            openSection={slotReadOnly ? () => {} : openSection}
            standardOnly={standardOnly}
            onToggleWheelchair={readOnly ? undefined : handleToggleWheelchair}
            onTogglePrimaryActivated={
              showActivationToggles ? handleTogglePrimaryActivated : undefined
            }
            onToggleSecondaryActivated={
              showActivationToggles ? handleToggleSecondaryActivated : undefined
            }
            onToggleArmorActivated={
              showActivationToggles ? handleToggleArmorActivated : undefined
            }
            onToggleWheelchairActivated={
              showActivationToggles
                ? handleToggleWheelchairActivated
                : undefined
            }
            onToggleCustomSlotActivated={
              showActivationToggles
                ? handleToggleCustomSlotActivated
                : undefined
            }
          />
        </div>
      </section>

      {!slotReadOnly && editingSection ? (
        useInlinePanel ? (
          <SlotEditorPanel
            editingSection={editingSection}
            draftEquipment={draftEquipment}
            updateDraft={updateDraft}
            handleAddCustomSlot={handleAddCustomSlot}
            closeSection={closeSection}
            handleSave={handleSave}
            hideDialogHeader={hideDialogHeader}
            allowedTiers={allowedTiers}
            campaignId={campaignId}
            characterLevel={characterLevel}
            standardOnly={standardOnly}
          />
        ) : (
          <Suspense fallback={null}>
            <EquipmentEditDialog
              editingSection={editingSection}
              draftEquipment={draftEquipment}
              updateDraft={updateDraft}
              handleAddCustomSlot={handleAddCustomSlot}
              closeSection={closeSection}
              handleSave={handleSave}
              hideDialogHeader={hideDialogHeader}
              allowedTiers={allowedTiers}
              campaignId={campaignId}
              standardOnly={standardOnly}
            />
          </Suspense>
        )
      ) : null}
    </>
  );
}
