import { useCallback, useMemo, useState } from 'react';

import type { RestStudioLayout } from '@/components/rest/rest-studio-context';
import { goldPartsToHandfuls } from '@/features/shop/gold-math';
import { useShopBrowseFilters } from '@/features/shop/use-shop-browse-filters';
import { useShopCartCore } from '@/features/shop/use-shop-cart-core';
import type { ShopSettings } from '@/lib/schemas/campaign';
import type { Gold } from '@/lib/schemas/character-state';
import type { AnyItem, InventoryState } from '@/lib/schemas/equipment';
import { cn } from '@/lib/utils';

import { ShopBazaar } from './shop-studio-parts';

export interface ShopStudioCoreInput {
  gold: Gold;
  setGold: (gold: Gold) => void;
  inventory: InventoryState;
  setInventory: (inventory: InventoryState) => void;
  pushUndo?: (label: string) => void;
  shopSettings: ShopSettings;
}

function useShopStudioCore(props: ShopStudioCoreInput, active: boolean) {
  const [previewItemName, setPreviewItemName] = useState<string | null>(null);

  const { filterState, filteredItems, activeFilterCount } =
    useShopBrowseFilters();

  const cart = useShopCartCore({
    gold: props.gold,
    setGold: props.setGold,
    inventory: props.inventory,
    setInventory: props.setInventory,
    pushUndo: props.pushUndo,
    shopSettings: props.shopSettings,
    browseItems: filteredItems,
    resetWhen: active,
    onReset: () => {
      setPreviewItemName(null);
      filterState.clearFilters();
    },
    onPurchaseSuccess: () => {
      setPreviewItemName(null);
    },
  });

  const showCoins =
    props.gold.showCoins ?? props.shopSettings.showCoins ?? false;

  const walletHandfuls = useMemo(
    () =>
      goldPartsToHandfuls({
        coins: showCoins ? (props.gold.coins ?? 0) : 0,
        handfuls: props.gold.handfuls,
        bags: props.gold.bags,
        chests: props.gold.chests,
      }),
    [props.gold, showCoins]
  );

  const previewItem = useMemo(
    () => cart.pricedItems.find(item => item.name === previewItemName) ?? null,
    [cart.pricedItems, previewItemName]
  );

  const selectPreview = useCallback((item: AnyItem) => {
    setPreviewItemName(item.name);
  }, []);

  const closePreview = useCallback(() => {
    setPreviewItemName(null);
  }, []);

  return {
    filterState,
    filteredItems,
    tempSelected: cart.tempSelected,
    priceMap: cart.priceMap,
    prices: cart.prices,
    cartEntries: cart.cartEntries,
    totalPrice: cart.totalPrice,
    totalQuantity: cart.totalQuantity,
    purchaseError: cart.purchaseError,
    handlePurchase: cart.handlePurchase,
    handleQuickPurchase: cart.handleQuickPurchase,
    handleUpdateQuantity: cart.handleUpdateQuantity,
    handleRemoveFromCart: cart.handleRemoveFromCart,
    addToCartWithQuantity: cart.addToCartWithQuantity,
    reset: cart.reset,
    activeFilterCount,
    previewItem,
    previewItemName,
    selectPreview,
    closePreview,
    walletLabel: cart.formatPrice(walletHandfuls),
    formatPrice: cart.formatPrice,
    getMaxPurchaseQuantity: cart.getMaxPurchaseQuantity,
  };
}

export type ShopStudioCore = ReturnType<typeof useShopStudioCore>;

export interface ShopStudioPanelProps {
  gold: Gold;
  setGold: (gold: Gold) => void;
  inventory: InventoryState;
  setInventory: (inventory: InventoryState) => void;
  pushUndo?: (label: string) => void;
  shopSettings: ShopSettings;
  campaignName?: string;
  layoutTier?: RestStudioLayout;
  className?: string;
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
  layoutTier = 'standard',
  className,
  isStandaloneShop,
  onDisableStandalone,
}: ShopStudioPanelProps) {
  const studio = useShopStudioCore(
    { gold, setGold, inventory, setInventory, pushUndo, shopSettings },
    true
  );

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
