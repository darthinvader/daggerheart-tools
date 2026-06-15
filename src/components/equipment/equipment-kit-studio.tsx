import type { TabProps } from '@/components/demo/demo-types';
import { EquipmentSubsectionPanel } from '@/components/equipment/equipment-subsection-panel';
import type { RestStudioSurface } from '@/components/rest/rest-studio-context';
import {
  RestStudioPanelShell,
  useRestStudioPanelLayout,
} from '@/components/rest/rest-studio-panel-shell';
import { EquipmentKitHub } from './equipment-kit-studio-parts';
import { useEquipmentKitStudioCore } from './use-equipment-kit-studio-core';

export interface EquipmentKitPanelProps extends Pick<
  TabProps,
  'state' | 'handlers' | 'campaignId' | 'shopSettings'
> {
  surface?: RestStudioSurface;
}

function EquipmentKitStudioBody({
  state,
  handlers,
  campaignId,
  shopSettings,
  surface,
}: EquipmentKitPanelProps) {
  const layoutTier = useRestStudioPanelLayout(surface);
  const studio = useEquipmentKitStudioCore(
    {
      equipment: state.equipment,
      setEquipment: handlers.setEquipment,
      gold: state.gold,
      campaignShowCoins: shopSettings?.showCoins,
      layoutTier,
    },
    true
  );

  return (
    <RestStudioPanelShell
      subsection="kit"
      surface={surface}
      scrollClassName="equipment-kit-scroll"
    >
      <EquipmentKitHub
        studio={studio}
        campaignId={campaignId}
        characterLevel={state.progression.currentLevel}
      />
    </RestStudioPanelShell>
  );
}

/** Worn equipment — adaptive studio panel with inline slot editing. */
export function EquipmentKitPanel(props: EquipmentKitPanelProps) {
  return (
    <EquipmentSubsectionPanel surface={props.surface}>
      <EquipmentKitStudioBody {...props} />
    </EquipmentSubsectionPanel>
  );
}
