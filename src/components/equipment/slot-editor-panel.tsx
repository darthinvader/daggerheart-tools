import { Accessibility as Wheelchair } from 'lucide-react';
import { Axe, Gem, Shield, Sword } from 'lucide-react';
import { useMemo } from 'react';
import { RuleDeviationBanner } from '@/components/character-sheet/rule-deviation-banner';
import { Button } from '@/components/ui/button';
import { detectEquipmentSlotAdvisories } from '@/lib/character-sheet/equipment-advisories';

import { EditSectionContent } from './edit-section-content';
import type { EquipmentState } from './equipment-types';
import { type EditingSection, getSectionTitle } from './use-equipment-editor';

function renderSectionIcon(section: EditingSection) {
  switch (section) {
    case 'primary':
      return <Sword className="size-5" />;
    case 'secondary':
      return <Axe className="size-5" />;
    case 'armor':
      return <Shield className="size-5" />;
    case 'wheelchair':
      return <Wheelchair className="size-5" />;
    case 'custom':
      return <Gem className="size-5" />;
    default:
      return <Shield className="size-5" />;
  }
}

interface SlotEditorPanelProps {
  editingSection: EditingSection;
  draftEquipment: EquipmentState;
  updateDraft: (updates: Partial<EquipmentState>) => void;
  handleAddCustomSlot: () => void;
  closeSection: () => void;
  handleSave: () => void;
  hideDialogHeader?: boolean;
  allowedTiers?: string[];
  campaignId?: string;
  characterLevel?: number;
  standardOnly?: boolean;
}

/** Inline build editor for an equipment slot — desktop alternative to modal. */
export function SlotEditorPanel({
  editingSection,
  draftEquipment,
  updateDraft,
  handleAddCustomSlot,
  closeSection,
  handleSave,
  hideDialogHeader,
  allowedTiers,
  campaignId,
  characterLevel = 1,
  standardOnly,
}: SlotEditorPanelProps) {
  const advisories = useMemo(
    () =>
      detectEquipmentSlotAdvisories(
        draftEquipment,
        editingSection,
        characterLevel
      ),
    [draftEquipment, editingSection, characterLevel]
  );

  if (!editingSection) return null;

  return (
    <div className="build-editor-panel border-primary/30 bg-muted/20 mt-4 rounded-lg border p-4">
      <RuleDeviationBanner deviations={advisories} className="mb-3" />
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {renderSectionIcon(editingSection)}
          <h4 className="font-semibold">{getSectionTitle(editingSection)}</h4>
        </div>
        <Button type="button" variant="ghost" size="sm" onClick={closeSection}>
          Done
        </Button>
      </div>
      <EditSectionContent
        editingSection={editingSection}
        draftEquipment={draftEquipment}
        updateDraft={updateDraft}
        handleAddCustomSlot={handleAddCustomSlot}
        hideDialogHeader={hideDialogHeader}
        allowedTiers={allowedTiers}
        campaignId={campaignId}
        standardOnly={standardOnly}
      />
      <div className="mt-4 flex justify-end gap-2 border-t pt-4">
        <Button type="button" variant="outline" onClick={closeSection}>
          Cancel
        </Button>
        <Button type="button" onClick={handleSave}>
          Save slot
        </Button>
      </div>
    </div>
  );
}
