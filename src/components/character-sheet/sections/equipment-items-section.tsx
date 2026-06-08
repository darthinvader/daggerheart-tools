import type { TabProps } from '@/components/demo/demo-types';
import { EquipmentDisplay } from '@/components/equipment';
import { GoldDisplay } from '@/components/gold';
import { InventoryDisplay } from '@/components/inventory';
import { ShopButton } from '@/components/shop';

import { CharacterSectionBlock, CharacterSectionPane } from '../section-layout';

/** Gear maintenance: gold, worn equipment, and carried inventory. */
export function EquipmentItemsSection({
  state,
  handlers,
  pushUndo,
  shopSettings,
  campaignName,
  campaignId,
}: TabProps) {
  const campaignShop = shopSettings ? (
    <ShopButton
      gold={state.gold}
      setGold={handlers.setGold}
      inventory={state.inventory}
      setInventory={handlers.setInventory}
      pushUndo={pushUndo}
      shopSettings={shopSettings}
      campaignName={campaignName}
    />
  ) : null;

  return (
    <CharacterSectionPane className="gap-4">
      <CharacterSectionBlock title="Gold">
        <GoldDisplay
          gold={state.gold}
          onChange={handlers.setGold}
          campaignShowCoins={shopSettings?.showCoins}
          buildMode
          hideHeader
        />
      </CharacterSectionBlock>
      <CharacterSectionBlock title="Equipment">
        <EquipmentDisplay
          equipment={state.equipment}
          onChange={handlers.setEquipment}
          hideDialogHeader
          hideHeader
          mode="build"
          campaignId={campaignId}
        />
      </CharacterSectionBlock>
      <CharacterSectionBlock title="Inventory">
        <InventoryDisplay
          inventory={state.inventory}
          onChange={handlers.setInventory}
          buildMode
          hideHeader
          shopSlot={campaignShop}
          campaignId={campaignId}
        />
      </CharacterSectionBlock>
    </CharacterSectionPane>
  );
}
