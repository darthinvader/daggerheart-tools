import { useMemo } from 'react';

import type { TabProps } from '@/components/demo/demo-types';
import { EQUIPMENT_ZONES } from '@/lib/character-sheet/section-zones';

import {
  SheetFlowRail,
  SheetFlowSurface,
  SheetFlowZone,
  SheetFlowZones,
} from '../section-layout';
import { CombatPanel } from './combat-panel-ui';
import { EquipmentItemsSection } from './equipment-items-section';
import { SheetSectionGridShell } from './sheet-section-grid-shell';

const EQUIPMENT_RAIL = [
  { id: EQUIPMENT_ZONES.gold, label: 'Gold' },
  { id: EQUIPMENT_ZONES.kit, label: 'Kit' },
  { id: EQUIPMENT_ZONES.inventory, label: 'Inventory' },
] as const;

/** Build: equipment, inventory, gold, and shop — inline editors. */
export function EquipmentSection(props: TabProps) {
  const panels = useMemo(
    () => ({
      gold: (
        <CombatPanel>
          <EquipmentItemsSection {...props} zone="gold" />
        </CombatPanel>
      ),
      kit: (
        <CombatPanel>
          <EquipmentItemsSection {...props} zone="kit" />
        </CombatPanel>
      ),
      inventory: (
        <CombatPanel>
          <EquipmentItemsSection {...props} zone="inventory" />
        </CombatPanel>
      ),
    }),
    [props]
  );

  const mobile = (
    <SheetFlowSurface>
      <SheetFlowRail items={[...EQUIPMENT_RAIL]} />
      <SheetFlowZones>
        <SheetFlowZone
          id={EQUIPMENT_ZONES.gold}
          title="Gold & shop"
          hint="Currency and campaign shop"
          variant="lite"
          defaultOpen
        >
          <EquipmentItemsSection {...props} zone="gold" />
        </SheetFlowZone>
        <SheetFlowZone
          id={EQUIPMENT_ZONES.kit}
          title="Worn equipment"
          hint="Weapons, armor, and slots"
          variant="lite"
        >
          <EquipmentItemsSection {...props} zone="kit" />
        </SheetFlowZone>
        <SheetFlowZone
          id={EQUIPMENT_ZONES.inventory}
          title="Inventory"
          hint="Carried items and weight"
          variant="lite"
        >
          <EquipmentItemsSection {...props} zone="inventory" />
        </SheetFlowZone>
      </SheetFlowZones>
    </SheetFlowSurface>
  );

  return (
    <SheetSectionGridShell
      sectionId="equipment"
      state={props.state}
      handlers={props.handlers}
      panels={panels}
      mobile={mobile}
    />
  );
}
