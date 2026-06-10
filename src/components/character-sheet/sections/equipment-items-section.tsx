import type { TabProps } from '@/components/demo/demo-types';
import { EquipmentDisplay } from '@/components/equipment';
import { GoldDisplay } from '@/components/gold';
import { InventoryDisplay } from '@/components/inventory';
import { ShopButton } from '@/components/shop';

import { RuleDeviationBanner } from '../rule-deviation-banner';
import { CharacterSectionPane } from '../section-layout';

type EquipmentZone = 'gold' | 'kit' | 'inventory' | 'all';

/** Gear maintenance: gold strip, worn equipment, and carried inventory. */
export function EquipmentItemsSection({
  state,
  handlers,
  pushUndo,
  shopSettings,
  campaignName,
  campaignId,
  zone = 'all',
  layout,
}: TabProps & { zone?: EquipmentZone; layout?: 'desktop' }) {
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

  const goldStrip = (
    <div className="equipment-gold-strip bg-muted/30 sticky top-0 z-10 -mx-1 mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border px-3 py-2 backdrop-blur-sm">
      <GoldDisplay
        gold={state.gold}
        onChange={handlers.setGold}
        campaignShowCoins={shopSettings?.showCoins}
        buildMode
        hideHeader
      />
      {campaignShop}
    </div>
  );

  const kitBlock = (
    <EquipmentDisplay
      equipment={state.equipment}
      onChange={handlers.setEquipment}
      hideDialogHeader
      hideHeader
      mode="build"
      inlineEditor
      campaignId={campaignId}
      characterLevel={state.progression.currentLevel}
    />
  );

  const inventoryBlock = (
    <InventoryDisplay
      inventory={state.inventory}
      onChange={handlers.setInventory}
      buildMode
      hideHeader
      shopSlot={layout === 'desktop' ? undefined : campaignShop}
      campaignId={campaignId}
    />
  );

  if (zone === 'gold') {
    return (
      <CharacterSectionPane>
        {goldStrip}
        <RuleDeviationBanner deviations={[]} />
      </CharacterSectionPane>
    );
  }

  if (zone === 'kit') {
    return <CharacterSectionPane>{kitBlock}</CharacterSectionPane>;
  }

  if (zone === 'inventory') {
    return <CharacterSectionPane>{inventoryBlock}</CharacterSectionPane>;
  }

  if (layout === 'desktop') {
    return (
      <>
        {goldStrip}
        <div className="sheet-section-equipment-kit">{kitBlock}</div>
        <div className="sheet-section-equipment-inventory">
          {inventoryBlock}
        </div>
      </>
    );
  }

  return (
    <CharacterSectionPane className="gap-4">
      {goldStrip}
      {kitBlock}
      {inventoryBlock}
    </CharacterSectionPane>
  );
}
