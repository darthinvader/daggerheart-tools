import { useCallback, useMemo, useState } from 'react';

import {
  useItemSelection,
  usePickerReset,
} from '@/components/inventory/use-item-picker';
import {
  buildCartEntries,
  collectShopItemsForPricing,
  sumCartHandfuls,
} from '@/features/shop/build-cart-entries';
import { formatGoldInDisplayDenom } from '@/features/shop/gold-math';
import {
  canPurchaseQuantity,
  clampCartQuantity,
  computeMaxPurchaseQuantity,
} from '@/features/shop/purchase-limits';
import { usePurchaseHandler } from '@/features/shop/use-purchase-handler';
import type { ShopSettings } from '@/lib/schemas/campaign';
import type { Gold } from '@/lib/schemas/character-state';
import type { AnyItem, InventoryState, Item } from '@/lib/schemas/equipment';

import { type ResolvedPrice, resolveItemPrice } from './resolve-item-price';

export interface UseShopCartCoreInput {
  gold: Gold;
  setGold: (gold: Gold) => void;
  inventory: InventoryState;
  setInventory: (inventory: InventoryState) => void;
  pushUndo?: (label: string) => void;
  shopSettings?: ShopSettings;
  /** Browse-visible items merged with cart selection for pricing */
  browseItems: AnyItem[];
  /** When true, cart and purchase error reset (e.g. modal open, studio active) */
  resetWhen?: boolean;
  /** Extra cleanup when resetWhen toggles */
  onReset?: () => void;
  /** Extra cleanup after a successful purchase */
  onPurchaseSuccess?: () => void;
}

function useShopPricing({
  gold,
  shopSettings,
  browseItems,
  tempSelected,
  pricingConfig,
}: {
  gold: Gold;
  shopSettings?: ShopSettings;
  browseItems: AnyItem[];
  tempSelected: Map<string, { item: AnyItem; quantity: number }>;
  pricingConfig: Partial<ShopSettings>;
}) {
  const pricedItems = useMemo(
    () => collectShopItemsForPricing(browseItems, tempSelected),
    [browseItems, tempSelected]
  );

  const prices = useMemo(() => {
    const next = new Map<string, ResolvedPrice>();
    for (const item of pricedItems) {
      if (!next.has(item.name)) {
        next.set(item.name, resolveItemPrice(item as Item, pricingConfig));
      }
    }
    return next;
  }, [pricedItems, pricingConfig]);

  const unitPriceByName = useMemo(() => {
    const map = new Map<string, number>();
    for (const [name, resolved] of prices) {
      map.set(name, resolved.handfuls);
    }
    return map;
  }, [prices]);

  const goldDisplay = useMemo(
    (): Pick<Gold, 'displayDenomination' | 'showCoins'> => ({
      displayDenomination: gold.displayDenomination,
      showCoins: gold.showCoins ?? shopSettings?.showCoins ?? false,
    }),
    [gold.displayDenomination, gold.showCoins, shopSettings?.showCoins]
  );

  const formatPrice = useCallback(
    (handfuls: number) => formatGoldInDisplayDenom(handfuls, goldDisplay),
    [goldDisplay]
  );

  const priceMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const [name, resolved] of prices) {
      map.set(name, formatPrice(resolved.handfuls));
    }
    return map;
  }, [prices, formatPrice]);

  const getReservedHandfuls = useCallback(
    (excludeItemName?: string) =>
      sumCartHandfuls(tempSelected, unitPriceByName, excludeItemName),
    [tempSelected, unitPriceByName]
  );

  return {
    pricedItems,
    prices,
    priceMap,
    formatPrice,
    goldDisplay,
    getReservedHandfuls,
  };
}

function useCartPurchase({
  gold,
  inventory,
  prices,
  tempSelected,
  pricingConfig,
  getReservedHandfuls,
  purchase,
  setPurchaseError,
}: {
  gold: Gold;
  inventory: InventoryState;
  prices: Map<string, ResolvedPrice>;
  tempSelected: Map<string, { item: AnyItem; quantity: number }>;
  pricingConfig: Partial<ShopSettings>;
  getReservedHandfuls: (excludeItemName?: string) => number;
  purchase: ReturnType<typeof usePurchaseHandler>['purchase'];
  setPurchaseError: (error: string | undefined) => void;
}) {
  const getMaxPurchaseQuantity = useCallback(
    (item: AnyItem) => {
      const unitPrice = prices.get(item.name)?.handfuls;
      if (unitPrice == null) return 0;
      return computeMaxPurchaseQuantity(
        item,
        inventory,
        gold,
        unitPrice,
        getReservedHandfuls(item.name)
      );
    },
    [prices, inventory, gold, getReservedHandfuls]
  );

  const cartEntries = useMemo(
    () => buildCartEntries(tempSelected, pricingConfig),
    [tempSelected, pricingConfig]
  );

  const totalPrice = cartEntries.reduce(
    (sum, entry) => sum + entry.unitPrice * entry.quantity,
    0
  );

  const handlePurchase = useCallback(() => {
    const result = purchase(cartEntries);
    if (!result.success) {
      setPurchaseError(result.error);
    }
  }, [purchase, cartEntries, setPurchaseError]);

  const canQuickPurchase = useCallback(
    (item: AnyItem) => {
      const unitPrice = prices.get(item.name)?.handfuls;
      if (unitPrice == null) return false;
      return canPurchaseQuantity(
        item,
        1,
        inventory,
        gold,
        unitPrice,
        getReservedHandfuls(item.name)
      );
    },
    [prices, gold, inventory, getReservedHandfuls]
  );

  const handleQuickPurchase = useCallback(
    (item: AnyItem, quantity?: number) => {
      const unitPrice = prices.get(item.name)?.handfuls;
      if (unitPrice == null) {
        setPurchaseError('Unable to price this item');
        return;
      }

      const cartQty = tempSelected.get(item.name)?.quantity ?? 0;
      const qty = quantity ?? (cartQty > 0 ? cartQty : 1);
      const reserved = getReservedHandfuls(item.name);

      if (
        !canPurchaseQuantity(item, qty, inventory, gold, unitPrice, reserved)
      ) {
        setPurchaseError('Cannot purchase that quantity');
        return;
      }

      const result = purchase([{ item, quantity: qty, unitPrice }]);
      if (!result.success) {
        setPurchaseError(result.error);
        return;
      }

      setPurchaseError(undefined);
    },
    [
      prices,
      purchase,
      tempSelected,
      getReservedHandfuls,
      inventory,
      gold,
      setPurchaseError,
    ]
  );

  return {
    cartEntries,
    totalPrice,
    handlePurchase,
    canQuickPurchase,
    handleQuickPurchase,
    getMaxPurchaseQuantity,
  };
}

function useCartMutations({
  tempSelected,
  toggleItem,
  handleQuantityChange,
  getMaxPurchaseQuantity,
}: {
  tempSelected: Map<string, { item: AnyItem; quantity: number }>;
  toggleItem: (item: AnyItem) => void;
  handleQuantityChange: (item: AnyItem, delta: number, max: number) => void;
  getMaxPurchaseQuantity: (item: AnyItem) => number;
}) {
  const handleUpdateQuantity = useCallback(
    (itemName: string, quantity: number) => {
      const entry = tempSelected.get(itemName);
      if (!entry) return;
      if (quantity <= 0) {
        toggleItem(entry.item);
        return;
      }

      const maxAllowed = getMaxPurchaseQuantity(entry.item);
      const clamped = clampCartQuantity(quantity, maxAllowed);
      const delta = clamped - entry.quantity;
      if (delta === 0) return;
      handleQuantityChange(entry.item, delta, maxAllowed);
    },
    [tempSelected, toggleItem, handleQuantityChange, getMaxPurchaseQuantity]
  );

  const handleRemoveFromCart = useCallback(
    (itemName: string) => {
      const entry = tempSelected.get(itemName);
      if (entry) toggleItem(entry.item);
    },
    [tempSelected, toggleItem]
  );

  const addToCartWithQuantity = useCallback(
    (item: AnyItem, quantity = 1) => {
      const maxAllowed = getMaxPurchaseQuantity(item);
      const target = clampCartQuantity(quantity, maxAllowed);
      if (target <= 0) return;

      const entry = tempSelected.get(item.name);
      if (!entry) {
        toggleItem(item);
        if (target > 1) {
          handleQuantityChange(item, target - 1, maxAllowed);
        }
        return;
      }

      handleUpdateQuantity(item.name, target);
    },
    [
      getMaxPurchaseQuantity,
      tempSelected,
      toggleItem,
      handleQuantityChange,
      handleUpdateQuantity,
    ]
  );

  return { handleUpdateQuantity, handleRemoveFromCart, addToCartWithQuantity };
}

export function useShopCartCore({
  gold,
  setGold,
  inventory,
  setInventory,
  pushUndo,
  shopSettings,
  browseItems,
  resetWhen = false,
  onReset,
  onPurchaseSuccess,
}: UseShopCartCoreInput) {
  const [purchaseError, setPurchaseError] = useState<string>();

  const pricingConfig = shopSettings ?? {};

  const {
    tempSelected,
    toggleItem,
    handleQuantityChange,
    totalQuantity,
    reset,
  } = useItemSelection(Infinity);

  const {
    pricedItems,
    prices,
    priceMap,
    formatPrice,
    goldDisplay,
    getReservedHandfuls,
  } = useShopPricing({
    gold,
    shopSettings,
    browseItems,
    tempSelected,
    pricingConfig,
  });

  usePickerReset(resetWhen, () => {
    reset();
    setPurchaseError(undefined);
    onReset?.();
  });

  const { purchase } = usePurchaseHandler({
    gold,
    inventory,
    setGold,
    setInventory,
    pushUndo,
    onSuccess: () => {
      reset();
      setPurchaseError(undefined);
      onPurchaseSuccess?.();
    },
  });

  const {
    cartEntries,
    totalPrice,
    handlePurchase,
    canQuickPurchase,
    handleQuickPurchase,
    getMaxPurchaseQuantity,
  } = useCartPurchase({
    gold,
    inventory,
    prices,
    tempSelected,
    pricingConfig,
    getReservedHandfuls,
    purchase,
    setPurchaseError,
  });

  const { handleUpdateQuantity, handleRemoveFromCart, addToCartWithQuantity } =
    useCartMutations({
      tempSelected,
      toggleItem,
      handleQuantityChange,
      getMaxPurchaseQuantity,
    });

  return {
    tempSelected,
    toggleItem,
    handleQuantityChange,
    totalQuantity,
    reset,
    pricedItems,
    prices,
    priceMap,
    formatPrice,
    goldDisplay,
    cartEntries,
    totalPrice,
    purchaseError,
    handlePurchase,
    handleQuickPurchase,
    canQuickPurchase,
    handleUpdateQuantity,
    handleRemoveFromCart,
    addToCartWithQuantity,
    getMaxPurchaseQuantity,
  };
}
