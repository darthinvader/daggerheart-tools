import { CombatChip } from '@/components/character-sheet/sections/combat-panel-ui';
import type { TabProps } from '@/components/demo/demo-types';
import { EquipmentSubsectionPanel } from '@/components/equipment/equipment-subsection-panel';
import type { RestStudioSurface } from '@/components/rest/rest-studio-context';
import {
  RestStudioPanelShell,
  useRestStudioPanelLayout,
} from '@/components/rest/rest-studio-panel-shell';
import { cn } from '@/lib/utils';

import { ShopStudioPanel } from './shop-studio-panel';

export interface EquipmentShopPanelProps extends Pick<
  TabProps,
  | 'state'
  | 'handlers'
  | 'pushUndo'
  | 'shopSettings'
  | 'campaignName'
  | 'campaignShopActive'
> {
  surface?: RestStudioSurface;
}

function ShopStandaloneGate({
  campaignLinked,
  compact,
  onEnable,
}: {
  campaignLinked?: boolean;
  compact?: boolean;
  onEnable: () => void;
}) {
  return (
    <div
      className={cn(
        'shop-standalone-gate',
        compact && 'shop-standalone-gate-compact'
      )}
    >
      <p className="shop-standalone-gate-copy">
        {campaignLinked
          ? 'This campaign’s shop is off. Turn on a local market with default SRD pricing, or ask your GM to enable the campaign shop.'
          : 'No campaign shop linked. Enable a local market to browse gear with default SRD pricing.'}
      </p>
      <CombatChip
        label="Local shop"
        detail="default prices"
        tone="hope"
        active={false}
        onClick={onEnable}
      />
    </div>
  );
}

function EquipmentShopStudioBody({
  state,
  handlers,
  pushUndo,
  shopSettings,
  campaignName,
  campaignShopActive,
  surface,
}: EquipmentShopPanelProps) {
  const layoutTier = useRestStudioPanelLayout(surface);
  const standaloneEnabled = Boolean(state.quickView.standaloneShopEnabled);
  const isStandaloneShop = !campaignShopActive && standaloneEnabled;

  const enableStandalone = () => {
    handlers.setQuickView({
      ...state.quickView,
      standaloneShopEnabled: true,
    });
  };

  const disableStandalone = () => {
    handlers.setQuickView({
      ...state.quickView,
      standaloneShopEnabled: false,
    });
  };

  return (
    <RestStudioPanelShell subsection="shop" surface={surface}>
      {shopSettings ? (
        <ShopStudioPanel
          gold={state.gold}
          setGold={handlers.setGold}
          inventory={state.inventory}
          setInventory={handlers.setInventory}
          pushUndo={pushUndo}
          shopSettings={shopSettings}
          campaignName={isStandaloneShop ? undefined : campaignName}
          layoutTier={layoutTier}
          isStandaloneShop={isStandaloneShop}
          onDisableStandalone={isStandaloneShop ? disableStandalone : undefined}
        />
      ) : (
        <ShopStandaloneGate
          campaignLinked={Boolean(campaignName)}
          compact={layoutTier !== 'standard'}
          onEnable={enableStandalone}
        />
      )}
    </RestStudioPanelShell>
  );
}

/** Campaign market — reference-style browse + cart for the equipment shop cell. */
export function EquipmentShopPanel(props: EquipmentShopPanelProps) {
  return (
    <EquipmentSubsectionPanel surface={props.surface}>
      <EquipmentShopStudioBody {...props} />
    </EquipmentSubsectionPanel>
  );
}
