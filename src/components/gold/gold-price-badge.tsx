import { GOLD_DENOM_META } from '@/features/gold/gold-denominations';
import { formatGoldDisplayParts } from '@/features/shop/gold-math';
import type { Gold } from '@/lib/schemas/character-state';
import { cn } from '@/lib/utils';

type GoldDisplayPrefs = Pick<Gold, 'displayDenomination' | 'showCoins'>;

interface GoldPriceBadgeProps {
  priceHandfuls: number;
  gold: GoldDisplayPrefs;
  className?: string;
}

export function GoldPriceBadge({
  priceHandfuls,
  gold,
  className,
}: GoldPriceBadgeProps) {
  const { value, denom, label } = formatGoldDisplayParts(priceHandfuls, gold);
  const meta = GOLD_DENOM_META[denom];
  const Icon = meta.Icon;

  return (
    <span
      className={cn(
        'gold-price-badge',
        `gold-price-badge-${meta.tone}`,
        className
      )}
      title={`${value} ${label}`}
      aria-label={`${value} ${label}`}
    >
      <Icon className="gold-price-badge-icon" aria-hidden />
      <span className="gold-price-badge-value">{value}</span>
    </span>
  );
}
