import { Accessibility as Wheelchair } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';

import { ClickableCard } from './clickable-card';
import { CustomEquipmentDisplay } from './custom-equipment-display';
import {
  EquipmentGrid2x2,
  EquipmentGrid3Col,
} from './equipment-grid-components';
import type { EquipmentState } from './equipment-types';
import {
  getArmorData,
  getWeaponData,
  getWheelchairData,
} from './summary/data-helpers';
import type { EditingSection } from './use-equipment-editor';

interface EquipmentCardsGridProps {
  equipment: EquipmentState;
  readOnly: boolean;
  openSection: (section: EditingSection) => void;
  onToggleWheelchair?: (enabled: boolean) => void;
  onTogglePrimaryActivated?: () => void;
  onToggleSecondaryActivated?: () => void;
  onToggleArmorActivated?: () => void;
  onToggleWheelchairActivated?: () => void;
  onToggleCustomSlotActivated?: (slotId: string) => void;
  /** Hide the custom-equipment card (starter creation = SRD gear only). */
  standardOnly?: boolean;
}

export function EquipmentCardsGrid({
  equipment,
  readOnly,
  openSection,
  standardOnly = false,
  onToggleWheelchair,
  onTogglePrimaryActivated,
  onToggleSecondaryActivated,
  onToggleArmorActivated,
  onToggleWheelchairActivated,
  onToggleCustomSlotActivated,
}: EquipmentCardsGridProps) {
  const primaryData = getWeaponData(
    equipment.primaryWeaponMode,
    equipment.primaryWeapon,
    equipment.homebrewPrimaryWeapon
  );
  const secondaryData = getWeaponData(
    equipment.secondaryWeaponMode,
    equipment.secondaryWeapon,
    equipment.homebrewSecondaryWeapon
  );
  const armorData = getArmorData(
    equipment.armorMode,
    equipment.armor,
    equipment.homebrewArmor
  );
  const wheelchairData = getWheelchairData(
    equipment.useCombatWheelchair,
    equipment.wheelchairMode,
    equipment.combatWheelchair,
    equipment.homebrewWheelchair
  );

  const usesWheelchair = equipment.useCombatWheelchair;

  return (
    <div className="space-y-4 p-4 sm:p-6">
      {/* Wheelchair Toggle at the top */}
      {onToggleWheelchair && (
        <div className="flex items-center justify-end gap-2 py-1">
          <Label
            htmlFor="wheelchair-toggle"
            className="text-muted-foreground flex items-center gap-1 text-xs"
          >
            <Wheelchair className="h-4 w-4" /> Combat Wheelchair
          </Label>
          <Switch
            id="wheelchair-toggle"
            checked={equipment.useCombatWheelchair}
            onCheckedChange={onToggleWheelchair}
          />
        </div>
      )}

      {/* Equipment Grid: 2x2 when wheelchair is active, 3-col row otherwise */}
      {usesWheelchair ? (
        <EquipmentGrid2x2
          equipment={equipment}
          primaryData={primaryData}
          secondaryData={secondaryData}
          armorData={armorData}
          wheelchairData={wheelchairData}
          readOnly={readOnly}
          openSection={openSection}
          onTogglePrimaryActivated={onTogglePrimaryActivated}
          onToggleSecondaryActivated={onToggleSecondaryActivated}
          onToggleArmorActivated={onToggleArmorActivated}
          onToggleWheelchairActivated={onToggleWheelchairActivated}
        />
      ) : (
        <EquipmentGrid3Col
          equipment={equipment}
          primaryData={primaryData}
          secondaryData={secondaryData}
          armorData={armorData}
          readOnly={readOnly}
          openSection={openSection}
          onTogglePrimaryActivated={onTogglePrimaryActivated}
          onToggleSecondaryActivated={onToggleSecondaryActivated}
          onToggleArmorActivated={onToggleArmorActivated}
        />
      )}

      {/* Custom Equipment */}
      {!standardOnly && (
        <div className="border-t pt-4">
          <ClickableCard
            onClick={() => openSection('custom')}
            disabled={readOnly}
          >
            <CustomEquipmentDisplay
              customSlots={equipment.customSlots ?? []}
              onToggleActivated={onToggleCustomSlotActivated}
            />
          </ClickableCard>
        </div>
      )}
    </div>
  );
}
