import { Check, Plus } from 'lucide-react';
import { Accessibility as Wheelchair } from 'lucide-react';
import { Shield } from 'lucide-react';
import { useMemo } from 'react';
import { RuleDeviationBanner } from '@/components/character-sheet/rule-deviation-banner';
import { GearBazaarFocusFrame } from '@/components/shared/gear-bazaar';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { detectEquipmentSlotAdvisories } from '@/lib/character-sheet/equipment-advisories';
import { cn } from '@/lib/utils';

import { EditSectionContent } from './edit-section-content';
import { KIT_SLOT_COPY, type KitSlotSpec } from './equipment-kit-utils';
import { getSectionTitle } from './use-equipment-editor';
import type { EquipmentKitStudioCore } from './use-equipment-kit-studio-core';

function EquipmentKitSlotRow({
  slot,
  onOpen,
}: {
  slot: KitSlotSpec;
  onOpen: () => void;
}) {
  const Icon = slot.icon;

  return (
    <button
      type="button"
      className={cn(
        'equipment-kit-slot-row',
        slot.empty && 'equipment-kit-slot-row-empty'
      )}
      onClick={onOpen}
    >
      <span className="equipment-kit-slot-row-icon" aria-hidden>
        <Icon className="size-3.5" />
      </span>
      <span className="equipment-kit-slot-row-copy">
        <span className="equipment-kit-slot-row-label">{slot.label}</span>
        <span className="equipment-kit-slot-row-value">
          {slot.empty ? slot.hint : slot.name}
        </span>
        {!slot.empty && slot.meta ? (
          <span className="equipment-kit-slot-row-meta">{slot.meta}</span>
        ) : null}
      </span>
      <span className="equipment-kit-slot-row-action">
        {slot.empty ? (
          <>
            <Plus className="size-3" aria-hidden />
            Add
          </>
        ) : (
          'Change'
        )}
      </span>
    </button>
  );
}

function KitFocusIcon({ section }: { section: KitSlotSpec['id'] }) {
  const Icon = KIT_SLOT_COPY[section].icon;
  return <Icon className="size-3.5 shrink-0 text-indigo-400" aria-hidden />;
}

function EquipmentKitFocus({
  editingSection,
  studio,
  characterLevel,
  campaignId,
  allowedTiers,
  standardOnly,
}: {
  editingSection: KitSlotSpec['id'];
  studio: EquipmentKitStudioCore;
  characterLevel: number;
  campaignId?: string;
  allowedTiers?: string[];
  standardOnly?: boolean;
}) {
  const {
    draftEquipment,
    updateDraft,
    commitPatch,
    closeSection,
    handleSave,
    handleAddCustomSlot,
    goldDisplay,
  } = studio;

  const advisories = useMemo(
    () =>
      detectEquipmentSlotAdvisories(
        draftEquipment,
        editingSection,
        characterLevel
      ),
    [draftEquipment, editingSection, characterLevel]
  );

  const manualSave = editingSection === 'custom';

  return (
    <GearBazaarFocusFrame
      title={getSectionTitle(editingSection)}
      ariaLabel={`Edit ${getSectionTitle(editingSection)}`}
      onClose={closeSection}
      icon={
        <span className="gear-bazaar-focus-icon-inner bg-indigo-500/15">
          <KitFocusIcon section={editingSection} />
        </span>
      }
      intro={
        advisories.length > 0 ? (
          <RuleDeviationBanner
            deviations={advisories}
            className="equipment-kit-advisory px-2 py-1.5 text-xs"
          />
        ) : null
      }
      footer={
        manualSave ? (
          <>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-7 px-2 text-xs"
              onClick={closeSection}
            >
              Cancel
            </Button>
            <Button
              type="button"
              size="sm"
              className="h-7 px-3 text-xs"
              onClick={handleSave}
            >
              <Check className="mr-1 size-3" aria-hidden />
              Done
            </Button>
          </>
        ) : null
      }
    >
      <div className="equipment-kit-focus-body">
        <EditSectionContent
          editingSection={editingSection}
          draftEquipment={draftEquipment}
          updateDraft={updateDraft}
          commitPatch={commitPatch}
          handleAddCustomSlot={handleAddCustomSlot}
          hideDialogHeader
          studio
          campaignId={campaignId}
          goldDisplay={goldDisplay}
          allowedTiers={allowedTiers}
          standardOnly={standardOnly}
        />
      </div>
    </GearBazaarFocusFrame>
  );
}

export function EquipmentKitHub({
  studio,
  campaignId,
  characterLevel = 1,
  allowedTiers,
  standardOnly = false,
}: {
  studio: EquipmentKitStudioCore;
  campaignId?: string;
  characterLevel?: number;
  allowedTiers?: string[];
  /** Starter creation hides the custom-gear slot (SRD gear only). */
  standardOnly?: boolean;
}) {
  const {
    slots,
    editingSection,
    openSection,
    toggleWheelchair,
    useCombatWheelchair,
    compact,
    sliver,
    layoutTier,
  } = studio;
  const detailOpen = Boolean(editingSection);
  const visibleSlots = standardOnly
    ? slots.filter(slot => slot.id !== 'custom')
    : slots;
  const filledCount = visibleSlots.filter(slot => !slot.empty).length;

  return (
    <div
      className={cn(
        'gear-bazaar-shell',
        detailOpen && 'gear-bazaar-detail-open'
      )}
    >
      <div
        className={cn(
          'shop-bazaar gear-bazaar equipment-kit-bazaar',
          compact && 'shop-bazaar-dense',
          sliver && 'shop-bazaar-sliver'
        )}
        data-kit-tier={layoutTier}
      >
        {!detailOpen ? (
          <>
            <div className="gear-bazaar-controls">
              <header className="shop-bazaar-toolbar equipment-kit-toolbar">
                <div className="equipment-kit-toolbar-start">
                  <Shield
                    className="size-3.5 shrink-0 text-indigo-400"
                    aria-hidden
                  />
                  <span className="equipment-kit-toolbar-label">Worn gear</span>
                  <span
                    className="equipment-kit-slot-count"
                    aria-label={`${filledCount} of ${visibleSlots.length} slots filled`}
                  >
                    {filledCount}/{visibleSlots.length}
                  </span>
                </div>
                <div className="equipment-kit-toolbar-end">
                  <Label
                    htmlFor="equipment-kit-wheelchair"
                    className="equipment-kit-wheelchair-label"
                  >
                    <Wheelchair className="size-3.5" aria-hidden />
                    <span>Wheelchair</span>
                  </Label>
                  <Switch
                    id="equipment-kit-wheelchair"
                    checked={useCombatWheelchair}
                    onCheckedChange={toggleWheelchair}
                  />
                </div>
              </header>
            </div>

            <div className="gear-bazaar-main">
              <div className="equipment-kit-stack">
                {visibleSlots.map(slot => (
                  <section key={slot.id} className="equipment-kit-slot">
                    <EquipmentKitSlotRow
                      slot={slot}
                      onOpen={() => openSection(slot.id)}
                    />
                  </section>
                ))}
              </div>
            </div>
          </>
        ) : null}
      </div>
      {editingSection ? (
        <EquipmentKitFocus
          editingSection={editingSection}
          studio={studio}
          characterLevel={characterLevel}
          campaignId={campaignId}
          allowedTiers={allowedTiers}
          standardOnly={standardOnly}
        />
      ) : null}
    </div>
  );
}
