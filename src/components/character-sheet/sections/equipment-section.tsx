import { useMemo } from 'react';

import type { TabProps } from '@/components/character-sheet/types';
import { EquipmentKitPanel } from '@/components/equipment/equipment-kit-studio';
import { EquipmentGoldPanel } from '@/components/gold/gold-studio';
import { EquipmentInventoryPanel } from '@/components/inventory/inventory-studio';
import { EquipmentShopPanel } from '@/components/shop/shop-studio';
import { EQUIPMENT_ZONES } from '@/lib/character-sheet/section-zones';

import {
  SheetFlowRail,
  SheetFlowSurface,
  SheetFlowZone,
  SheetFlowZones,
} from '../sheet-flow-layout';
import { CombatPanel } from './combat-panel-ui';
import { SheetSectionGridShell } from './sheet-section-grid-shell';

const EQUIPMENT_RAIL = [
  { id: EQUIPMENT_ZONES.gold, label: 'Gold' },
  { id: EQUIPMENT_ZONES.shop, label: 'Shop' },
  { id: EQUIPMENT_ZONES.kit, label: 'Kit' },
  { id: EQUIPMENT_ZONES.inventory, label: 'Inventory' },
] as const;

/** Build: gold, shop, worn equipment, and inventory — inline editors. */
export function EquipmentSection(props: TabProps) {
  const panels = useMemo(
    () => ({
      gold: (
        <CombatPanel className="equipment-gold-panel">
          <EquipmentGoldPanel {...props} surface="grid" />
        </CombatPanel>
      ),
      shop: (
        <CombatPanel className="equipment-shop-panel">
          <EquipmentShopPanel {...props} surface="grid" />
        </CombatPanel>
      ),
      kit: (
        <CombatPanel className="equipment-kit-panel">
          <EquipmentKitPanel {...props} surface="grid" />
        </CombatPanel>
      ),
      inventory: (
        <CombatPanel className="equipment-inventory-panel">
          <EquipmentInventoryPanel {...props} surface="grid" />
        </CombatPanel>
      ),
    }),
    [props]
  );

  const mobile = (
    <SheetFlowSurface className="sheet-flow-surface-play">
      <SheetFlowRail items={[...EQUIPMENT_RAIL]} />
      <SheetFlowZones>
        <SheetFlowZone
          id={EQUIPMENT_ZONES.gold}
          title="Gold"
          hint="Wealth denominations, coin tracking, and totals"
          variant="lite"
          defaultOpen
        >
          <EquipmentGoldPanel {...props} surface="flow" />
        </SheetFlowZone>
        <SheetFlowZone
          id={EQUIPMENT_ZONES.shop}
          title="Shop"
          hint="Campaign-priced gear — buy or cart checkout"
          variant="lite"
        >
          <EquipmentShopPanel {...props} surface="flow" />
        </SheetFlowZone>
        <SheetFlowZone
          id={EQUIPMENT_ZONES.kit}
          title="Worn equipment"
          hint="Weapons, armor, and slots"
          variant="lite"
        >
          <EquipmentKitPanel {...props} surface="flow" />
        </SheetFlowZone>
        <SheetFlowZone
          id={EQUIPMENT_ZONES.inventory}
          title="Inventory"
          hint="Carried gear — browse, add, and manage stacks"
          variant="lite"
        >
          <EquipmentInventoryPanel {...props} surface="flow" />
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
