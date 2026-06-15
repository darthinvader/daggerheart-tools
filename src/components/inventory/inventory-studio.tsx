import type { TabProps } from '@/components/demo/demo-types';
import { EquipmentSubsectionPanel } from '@/components/equipment/equipment-subsection-panel';
import type { RestStudioSurface } from '@/components/rest/rest-studio-context';
import {
  RestStudioPanelShell,
  useRestStudioPanelLayout,
} from '@/components/rest/rest-studio-panel-shell';
import { InventoryBazaar } from './inventory-studio-parts';
import { useInventoryStudioCore } from './use-inventory-studio-core';

export interface EquipmentInventoryPanelProps extends Pick<
  TabProps,
  'state' | 'handlers' | 'campaignId'
> {
  surface?: RestStudioSurface;
  allowedTiers?: string[];
}

function EquipmentInventoryStudioBody({
  state,
  handlers,
  surface,
  allowedTiers,
}: EquipmentInventoryPanelProps) {
  const layoutTier = useRestStudioPanelLayout(surface);
  const studio = useInventoryStudioCore(
    {
      inventory: state.inventory,
      setInventory: handlers.setInventory,
      allowedTiers,
    },
    true
  );

  return (
    <RestStudioPanelShell
      subsection="inventory"
      surface={surface}
      scrollClassName="inventory-studio-scroll"
    >
      <InventoryBazaar
        studio={studio}
        inventory={state.inventory}
        layoutTier={layoutTier}
        onCreateCustom={() => studio.openCreateCustomForm()}
      />
    </RestStudioPanelShell>
  );
}

/** Carried gear — reference-style browse + stack management for the inventory cell. */
export function EquipmentInventoryPanel(props: EquipmentInventoryPanelProps) {
  return (
    <EquipmentSubsectionPanel surface={props.surface}>
      <EquipmentInventoryStudioBody {...props} />
    </EquipmentSubsectionPanel>
  );
}
