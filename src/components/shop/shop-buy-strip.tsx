import { Minus, Plus } from 'lucide-react';
import type { MouseEvent } from 'react';

import { cn } from '@/lib/utils';

export interface ShopBuyStripProps {
  quantity: number;
  maxQuantity: number;
  onDecrease: () => void;
  onIncrease: () => void;
  onBuy?: () => void;
  buyDisabled?: boolean;
  buyLabel?: string;
  priceLabel?: string;
  /** Shown after qty when quantity > 0 (e.g. line total) */
  lineTotalLabel?: string;
  priceMuted?: boolean;
  compact?: boolean;
  /** Cart mode — stepper only, no Buy button */
  stepperOnly?: boolean;
  /** Allow stepping down to 0 (removes from cart) */
  minQuantity?: number;
  className?: string;
}

export function ShopBuyStrip({
  quantity,
  maxQuantity,
  onDecrease,
  onIncrease,
  onBuy,
  buyDisabled,
  buyLabel = 'Buy',
  priceLabel,
  lineTotalLabel,
  priceMuted,
  compact,
  stepperOnly,
  minQuantity = 1,
  className,
}: ShopBuyStripProps) {
  const stop = (event: MouseEvent) => event.stopPropagation();

  return (
    <div
      className={cn(
        'shop-bazaar-buy-strip',
        compact && 'shop-bazaar-buy-strip-compact',
        stepperOnly && 'shop-bazaar-buy-strip-stepper-only',
        className
      )}
      onClick={stop}
    >
      {priceLabel ? (
        <span
          className={cn(
            'shop-bazaar-buy-price',
            priceMuted && 'shop-bazaar-buy-price-warn'
          )}
        >
          {priceLabel}
          {lineTotalLabel && quantity > 0 ? (
            <span className="shop-bazaar-buy-line-total">{lineTotalLabel}</span>
          ) : null}
        </span>
      ) : null}
      <div
        className="shop-bazaar-buy-control"
        role={stepperOnly ? 'group' : undefined}
        aria-label={stepperOnly ? 'Quantity' : undefined}
      >
        <div className="shop-bazaar-buy-qty" role="group" aria-label="Quantity">
          <button
            type="button"
            className="shop-bazaar-buy-step"
            disabled={quantity <= minQuantity || maxQuantity <= 0}
            aria-label="Decrease quantity"
            onClick={event => {
              stop(event);
              onDecrease();
            }}
          >
            <Minus className="size-3" aria-hidden />
          </button>
          <span className="shop-bazaar-buy-value" aria-live="polite">
            {quantity}
          </span>
          <button
            type="button"
            className="shop-bazaar-buy-step"
            disabled={quantity >= maxQuantity || maxQuantity <= 0}
            aria-label="Increase quantity"
            onClick={event => {
              stop(event);
              onIncrease();
            }}
          >
            <Plus className="size-3" aria-hidden />
          </button>
        </div>
        {!stepperOnly && onBuy ? (
          <button
            type="button"
            className="shop-bazaar-buy-submit"
            disabled={buyDisabled || maxQuantity <= 0}
            onClick={event => {
              stop(event);
              onBuy();
            }}
          >
            {buyLabel}
          </button>
        ) : null}
      </div>
    </div>
  );
}

export function ShopQtyStepper({
  quantity,
  maxQuantity,
  onChange,
  compact,
  minQuantity = 0,
  className,
}: {
  quantity: number;
  maxQuantity: number;
  onChange: (next: number) => void;
  compact?: boolean;
  minQuantity?: number;
  className?: string;
}) {
  const max = Math.max(minQuantity, maxQuantity);
  return (
    <ShopBuyStrip
      quantity={quantity}
      maxQuantity={max}
      minQuantity={minQuantity}
      compact={compact}
      stepperOnly
      className={className}
      onDecrease={() => onChange(Math.max(minQuantity, quantity - 1))}
      onIncrease={() => onChange(Math.min(max, quantity + 1))}
    />
  );
}
