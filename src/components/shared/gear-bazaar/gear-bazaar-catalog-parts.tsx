import { ArrowLeft, Search, X } from 'lucide-react';
import type { KeyboardEvent, MouseEvent, ReactNode } from 'react';

import {
  ALL_CATEGORIES,
  CATEGORY_CONFIG,
  type ItemCategory,
} from '@/components/inventory/constants';
import { getRarityTooltip } from '@/components/references/browser/reference-tooltips';
import type { AnyItem, InventoryState, Rarity } from '@/lib/schemas/equipment';
import { cn } from '@/lib/utils';
import {
  defaultRarityBadgeColor,
  rarityBadgeColors,
} from '@/lib/utils/reference-colors';
import {
  getShopItemCategory,
  SHOP_CATEGORY_SHORT,
  SHOP_CATEGORY_STRIPE,
} from './gear-bazaar-catalog-utils';

export const GEAR_RARITIES: Rarity[] = [
  'Common',
  'Uncommon',
  'Rare',
  'Legendary',
];

export const RARITY_CHIP: Record<Rarity, string> = {
  Common: 'Com',
  Uncommon: 'Unc',
  Rare: 'Rare',
  Legendary: 'Leg',
};

export function getGearRowHint(item: AnyItem) {
  const feature = item.features?.[0];
  if (feature?.description?.trim()) return feature.description.trim();
  if (item.description?.trim()) return item.description.trim();
  if (feature?.name) return feature.name;
  return undefined;
}

export function GearBazaarRowHint({ hint }: { hint: string }) {
  return (
    <p className="gear-bazaar-row-hint" title={hint}>
      {hint}
    </p>
  );
}

export function stopGearRowClick(event: MouseEvent | KeyboardEvent) {
  event.stopPropagation();
}

export function GearRowMeta({
  item,
  entry,
  ownedQty,
  extra,
}: {
  item: AnyItem;
  entry?: InventoryState['items'][number];
  ownedQty?: number;
  extra?: ReactNode;
}) {
  const rarityStyle = rarityBadgeColors[item.rarity] ?? defaultRarityBadgeColor;

  return (
    <p className="gear-bazaar-row-meta-line">
      <span>T{item.tier}</span>
      <span aria-hidden>·</span>
      <span
        className={cn(rarityStyle.text)}
        title={getRarityTooltip(item.rarity)}
      >
        {item.rarity}
      </span>
      {ownedQty != null && ownedQty > 0 ? (
        <>
          <span aria-hidden>·</span>
          <span>Own {ownedQty}</span>
        </>
      ) : null}
      {entry?.isEquipped ? (
        <>
          <span aria-hidden>·</span>
          <span className="gear-bazaar-row-flag">Equipped</span>
        </>
      ) : null}
      {entry?.isCustom ? (
        <>
          <span aria-hidden>·</span>
          <span className="gear-bazaar-row-flag">Custom</span>
        </>
      ) : null}
      {extra}
    </p>
  );
}

export function GearBazaarSearchField({
  value,
  onChange,
  placeholder,
  'aria-label': ariaLabel,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  'aria-label': string;
}) {
  return (
    <label className="gear-bazaar-search">
      <Search className="gear-bazaar-search-icon" aria-hidden />
      <input
        type="search"
        value={value}
        onChange={event => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
      />
      {value ? (
        <button
          type="button"
          className="gear-bazaar-search-clear"
          aria-label="Clear search"
          onClick={() => onChange('')}
        >
          <X className="size-3" aria-hidden />
        </button>
      ) : null}
    </label>
  );
}

export function GearBazaarFilterBar({
  selectedCategories,
  selectedRarities,
  onToggleCategory,
  onToggleRarity,
  onClear,
  showClear,
  className,
  'aria-label': ariaLabel = 'Filters',
}: {
  selectedCategories: ItemCategory[];
  selectedRarities: Rarity[];
  onToggleCategory: (category: ItemCategory) => void;
  onToggleRarity: (rarity: Rarity) => void;
  onClear?: () => void;
  showClear?: boolean;
  className?: string;
  'aria-label'?: string;
}) {
  return (
    <div
      className={cn('shop-bazaar-filters gear-bazaar-filters', className)}
      role="group"
      aria-label={ariaLabel}
    >
      <div className="shop-bazaar-filters-scroll">
        {ALL_CATEGORIES.map(category => {
          const active = selectedCategories.includes(category);
          return (
            <button
              key={category}
              type="button"
              aria-pressed={active}
              className={cn(
                'gear-bazaar-chip',
                active && 'gear-bazaar-chip-on'
              )}
              onClick={() => onToggleCategory(category)}
            >
              {SHOP_CATEGORY_SHORT[category]}
            </button>
          );
        })}
        <span className="shop-bazaar-filter-divider" aria-hidden />
        {GEAR_RARITIES.map(rarity => {
          const active = selectedRarities.includes(rarity);
          return (
            <button
              key={rarity}
              type="button"
              aria-pressed={active}
              title={rarity}
              className={cn(
                'gear-bazaar-chip gear-bazaar-rarity-chip',
                active && 'gear-bazaar-chip-on'
              )}
              onClick={() => onToggleRarity(rarity)}
            >
              {RARITY_CHIP[rarity]}
            </button>
          );
        })}
      </div>
      {showClear && onClear ? (
        <button
          type="button"
          className="shop-bazaar-filters-clear"
          onClick={onClear}
        >
          Clear
        </button>
      ) : null}
    </div>
  );
}

export function GearBazaarRowShell({
  id,
  selected,
  highlight,
  item,
  onActivate,
  actions,
  hint,
  children,
}: {
  id: string;
  selected: boolean;
  highlight?: 'cart' | 'tone';
  item: AnyItem;
  onActivate: () => void;
  actions?: ReactNode;
  hint?: string;
  children: ReactNode;
}) {
  const category = getShopItemCategory(item);
  const catConfig = CATEGORY_CONFIG[category];
  const CatIcon = catConfig.icon;

  return (
    <div
      role="option"
      aria-selected={selected}
      data-item-id={id}
      className={cn(
        'gear-bazaar-row',
        selected && 'gear-bazaar-row-selected',
        highlight === 'cart' && 'gear-bazaar-row-cart',
        highlight === 'tone' && 'gear-bazaar-row-tone'
      )}
      onClick={onActivate}
      onKeyDown={event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onActivate();
        }
      }}
      tabIndex={0}
    >
      <span
        className={cn('gear-bazaar-row-stripe', SHOP_CATEGORY_STRIPE[category])}
        aria-hidden
      />
      <span className={cn('gear-bazaar-row-icon', catConfig.bgColor)}>
        <CatIcon className={cn('size-3.5', catConfig.color)} aria-hidden />
      </span>
      <div className="gear-bazaar-row-body">{children}</div>
      {hint ? <GearBazaarRowHint hint={hint} /> : null}
      {actions ? (
        <div
          className="gear-bazaar-row-actions"
          onClick={stopGearRowClick}
          onKeyDown={stopGearRowClick}
        >
          {actions}
        </div>
      ) : null}
    </div>
  );
}

export function GearBazaarFocusFrame({
  title,
  icon,
  onClose,
  intro,
  children,
  footer,
  ariaLabel,
}: {
  title: string;
  icon: ReactNode;
  onClose: () => void;
  intro?: ReactNode;
  children: ReactNode;
  footer: ReactNode;
  ariaLabel: string;
}) {
  return (
    <div
      className="gear-bazaar-focus"
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
    >
      <header className="gear-bazaar-focus-header">
        <button
          type="button"
          className="gear-bazaar-focus-back"
          onClick={onClose}
        >
          <ArrowLeft className="size-3.5" aria-hidden />
          Back
        </button>
        <div className="gear-bazaar-focus-title">
          <span className="gear-bazaar-focus-icon">{icon}</span>
          <span className="gear-bazaar-focus-name">{title}</span>
        </div>
        <button
          type="button"
          className="gear-bazaar-focus-close"
          aria-label="Close details"
          onClick={onClose}
        >
          <X className="size-3.5" aria-hidden />
        </button>
      </header>
      <div className="gear-bazaar-focus-scroll">
        {intro ? <div className="gear-bazaar-focus-intro">{intro}</div> : null}
        {children}
      </div>
      <footer className="gear-bazaar-focus-footer">{footer}</footer>
    </div>
  );
}
