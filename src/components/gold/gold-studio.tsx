import type { TabProps } from '@/components/demo/demo-types';
import { EquipmentSubsectionPanel } from '@/components/equipment/equipment-subsection-panel';
import type { RestStudioSurface } from '@/components/rest/rest-studio-context';
import {
  RestStudioPanelShell,
  useRestStudioPanelLayout,
} from '@/components/rest/rest-studio-panel-shell';
import { useGoldStudioCore } from '@/features/gold/use-gold-studio-core';
import { GoldVault } from './gold-studio-parts';

export interface EquipmentGoldPanelProps extends Pick<
  TabProps,
  'state' | 'handlers' | 'shopSettings'
> {
  surface?: RestStudioSurface;
}

function EquipmentGoldStudioBody({
  state,
  handlers,
  shopSettings,
  surface,
}: EquipmentGoldPanelProps) {
  const layoutTier = useRestStudioPanelLayout(surface);
  const studio = useGoldStudioCore({
    gold: state.gold,
    onChange: handlers.setGold,
    campaignShowCoins: shopSettings?.showCoins,
    layoutTier,
  });

  return (
    <RestStudioPanelShell
      subsection="gold"
      surface={surface}
      scrollClassName="gold-studio-scroll"
    >
      <GoldVault studio={studio} />
    </RestStudioPanelShell>
  );
}

/** Treasury vault — adaptive wealth editor for the equipment gold grid cell. */
export function EquipmentGoldPanel(props: EquipmentGoldPanelProps) {
  return (
    <EquipmentSubsectionPanel surface={props.surface}>
      <EquipmentGoldStudioBody {...props} />
    </EquipmentSubsectionPanel>
  );
}
