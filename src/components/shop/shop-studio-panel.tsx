import { lazy, Suspense, useState } from 'react';

import type { RestStudioLayout } from '@/components/rest/rest-studio-context';
import { useShopStudioCore } from '@/features/shop/use-shop-studio-core';
import type { ShopSettings } from '@/lib/schemas/campaign';
import type { Gold } from '@/lib/schemas/character-state';
import type { InventoryState } from '@/lib/schemas/equipment';
import { cn } from '@/lib/utils';

import { ShopBazaar } from './shop-studio-parts';

const ShopModal = lazy(() =>
  import('./shop-modal').then(m => ({ default: m.ShopModal }))
);

export interface ShopStudioPanelProps {
  gold: Gold;
  setGold: (gold: Gold) => void;
  inventory: InventoryState;
  setInventory: (inventory: InventoryState) => void;
  pushUndo?: (label: string) => void;
  shopSettings: ShopSettings;
  campaignName?: string;
  /** Inline reference-style market when true; modal launcher when false */
  inline?: boolean;
  layoutTier?: RestStudioLayout;
  className?: string;
  /** Using default SRD pricing without a campaign shop */
  isStandaloneShop?: boolean;
  onDisableStandalone?: () => void;
}

export function ShopStudioPanel({
  gold,
  setGold,
  inventory,
  setInventory,
  pushUndo,
  shopSettings,
  campaignName,
  inline = true,
  layoutTier = 'standard',
  className,
  isStandaloneShop,
  onDisableStandalone,
}: ShopStudioPanelProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const studio = useShopStudioCore(
    { gold, setGold, inventory, setInventory, pushUndo, shopSettings },
    inline || modalOpen
  );

  if (!inline) {
    return (
      <div className={cn('shop-studio-launcher', className)}>
        <button
          type="button"
          className="shop-studio-launcher-btn"
          onClick={() => setModalOpen(true)}
        >
          Open shop
        </button>
        {modalOpen ? (
          <Suspense fallback={null}>
            <ShopModal
              open={modalOpen}
              onOpenChange={setModalOpen}
              gold={gold}
              setGold={setGold}
              inventory={inventory}
              setInventory={setInventory}
              pushUndo={pushUndo}
              shopSettings={shopSettings}
              campaignName={campaignName}
            />
          </Suspense>
        ) : null}
      </div>
    );
  }

  return (
    <div className={cn('shop-studio-panel', className)}>
      <ShopBazaar
        studio={studio}
        gold={gold}
        inventory={inventory}
        campaignName={campaignName}
        layoutTier={layoutTier}
        isStandaloneShop={isStandaloneShop}
        onDisableStandalone={onDisableStandalone}
      />
    </div>
  );
}
