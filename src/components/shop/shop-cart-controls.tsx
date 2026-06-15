import { Trash2 } from 'lucide-react';

import { canAfford } from '@/features/shop/gold-math';
import type { ShopStudioCore } from '@/features/shop/use-shop-studio-core';
import type { Gold } from '@/lib/schemas/character-state';
import type { AnyItem } from '@/lib/schemas/equipment';

import { ShopBuyStrip } from './shop-buy-strip';

export function useShopCartQtyHandlers(item: AnyItem, studio: ShopStudioCore) {
  const cartEntry = studio.tempSelected.get(item.name);
  const cartQty = cartEntry?.quantity ?? 0;

  const setCartQty = (next: number) => {
    if (next <= 0) {
      studio.handleRemoveFromCart(item.name);
      return;
    }
    if (cartQty === 0) {
      studio.addToCartWithQuantity(item, next);
      return;
    }
    studio.handleUpdateQuantity(item.name, next);
  };

  return { cartQty, setCartQty };
}

export function ShopItemCartControls({
  item,
  studio,
  gold,
}: {
  item: AnyItem;
  studio: ShopStudioCore;
  gold: Gold;
}) {
  const unitPrice = studio.prices.get(item.name)?.handfuls ?? 0;
  const maxQty = studio.getMaxPurchaseQuantity(item);
  const { cartQty, setCartQty } = useShopCartQtyHandlers(item, studio);
  const unitLabel = studio.priceMap.get(item.name) ?? '—';
  const lineTotal = unitPrice * cartQty;
  const lineTotalLabel =
    cartQty > 1 ? ` · ${studio.formatPrice(lineTotal)}` : undefined;

  return (
    <ShopBuyStrip
      compact
      stepperOnly
      minQuantity={0}
      quantity={cartQty}
      maxQuantity={Math.max(cartQty, maxQty)}
      priceLabel={unitLabel}
      lineTotalLabel={lineTotalLabel}
      priceMuted={cartQty > 0 && !canAfford(gold, lineTotal)}
      onDecrease={() => setCartQty(cartQty - 1)}
      onIncrease={() => setCartQty(cartQty + 1)}
    />
  );
}

export function ShopCartLineControls({
  item,
  quantity,
  unitLabel,
  lineTotalLabel,
  priceMuted,
  maxQty,
  onSetQuantity,
  onRemove,
}: {
  item: AnyItem;
  quantity: number;
  unitLabel: string;
  lineTotalLabel?: string;
  priceMuted: boolean;
  maxQty: number;
  onSetQuantity: (next: number) => void;
  onRemove: () => void;
}) {
  return (
    <>
      <ShopBuyStrip
        compact
        stepperOnly
        minQuantity={0}
        quantity={quantity}
        maxQuantity={Math.max(quantity, maxQty)}
        priceLabel={unitLabel}
        lineTotalLabel={lineTotalLabel}
        priceMuted={priceMuted}
        onDecrease={() => onSetQuantity(quantity - 1)}
        onIncrease={() => onSetQuantity(quantity + 1)}
      />
      <button
        type="button"
        className="shop-bazaar-cart-line-remove"
        aria-label={`Remove ${item.name} from cart`}
        onClick={onRemove}
      >
        <Trash2 className="size-3.5" aria-hidden />
      </button>
    </>
  );
}
