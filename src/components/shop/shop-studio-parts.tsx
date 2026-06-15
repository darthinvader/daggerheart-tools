import { ChevronDown, ShoppingCart, Sparkles, Trash2 } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';

import { CompactList } from '@/components/references/browser/compact-list';
import type { RestStudioLayout } from '@/components/rest/rest-studio-context';
import {
  GearBazaarCatalogSection,
  GearBazaarFilterBar,
  GearBazaarFocusFrame,
  GearBazaarRowShell,
  GearBazaarSearchField,
  GearBazaarShell,
  GearItemFocusBadges,
  GearItemFocusIcon,
  GearItemReferenceDetail,
  GearRowMeta,
  getGearRowHint,
  groupShopCatalog,
} from '@/components/shared/gear-bazaar';
import type { ShopStudioCore } from '@/components/shop/shop-studio-panel';
import { canAfford } from '@/features/shop/gold-math';
import type { Gold } from '@/lib/schemas/character-state';
import type { AnyItem, InventoryState } from '@/lib/schemas/equipment';
import { cn } from '@/lib/utils';

import {
  ShopCartLineControls,
  ShopItemCartControls,
} from './shop-cart-controls';

function useItemInventoryMeta(item: AnyItem, inventory: InventoryState) {
  return useMemo(() => {
    const entry = inventory.items.find(row => row.item.name === item.name);
    return { ownedQty: entry?.quantity ?? 0 };
  }, [inventory, item]);
}

function ShopBazaarToolbar({
  studio,
  campaignName,
  isStandaloneShop,
  onDisableStandalone,
  onCartToggle,
  cartExpanded,
}: {
  studio: ShopStudioCore;
  campaignName?: string;
  isStandaloneShop?: boolean;
  onDisableStandalone?: () => void;
  onCartToggle: () => void;
  cartExpanded: boolean;
}) {
  const { filterState, totalQuantity, totalPrice } = studio;

  return (
    <header className="shop-bazaar-toolbar">
      <div className="shop-bazaar-toolbar-pills">
        <span
          className="shop-bazaar-pill shop-bazaar-pill-wallet"
          title="Wallet"
        >
          {studio.walletLabel}
        </span>
        <button
          type="button"
          className={cn(
            'shop-bazaar-pill shop-bazaar-pill-cart',
            totalQuantity > 0 && 'shop-bazaar-pill-cart-active'
          )}
          onClick={onCartToggle}
          aria-expanded={cartExpanded}
        >
          <ShoppingCart className="size-3" aria-hidden />
          {totalQuantity > 0
            ? `${totalQuantity} · ${studio.formatPrice(totalPrice)}`
            : 'Cart'}
          <ChevronDown
            className={cn(
              'shop-bazaar-pill-chevron',
              cartExpanded && 'shop-bazaar-pill-chevron-open'
            )}
            aria-hidden
          />
        </button>
        {isStandaloneShop ? (
          <button
            type="button"
            className="shop-bazaar-pill shop-bazaar-pill-local"
            onClick={onDisableStandalone}
            title="Local shop — tap to disable"
          >
            <Sparkles className="size-3" aria-hidden />
            Local
          </button>
        ) : campaignName ? (
          <span
            className="shop-bazaar-pill shop-bazaar-pill-source"
            title="Campaign shop"
          >
            {campaignName}
          </span>
        ) : null}
      </div>
      <GearBazaarSearchField
        value={filterState.search}
        onChange={filterState.setSearch}
        placeholder="Search items…"
        aria-label="Search shop items"
      />
    </header>
  );
}

function ShopBazaarRow({
  item,
  studio,
  inventory,
  selected,
  gold,
}: {
  item: AnyItem;
  studio: ShopStudioCore;
  inventory: InventoryState;
  selected: boolean;
  gold: Gold;
}) {
  const { ownedQty } = useItemInventoryMeta(item, inventory);
  const cartEntry = studio.tempSelected.get(item.name);
  const inCart = Boolean(cartEntry);
  const hint = getGearRowHint(item);

  return (
    <GearBazaarRowShell
      id={item.name}
      item={item}
      selected={selected}
      highlight={inCart ? 'cart' : undefined}
      hint={hint}
      onActivate={() => studio.selectPreview(item)}
      actions={<ShopItemCartControls item={item} studio={studio} gold={gold} />}
    >
      <div className="gear-bazaar-row-title-line">
        <span className="gear-bazaar-row-title">{item.name}</span>
        {inCart ? (
          <span className="gear-bazaar-row-qty">
            ×{cartEntry?.quantity ?? 1}
          </span>
        ) : null}
      </div>
      <GearRowMeta item={item} ownedQty={ownedQty} />
    </GearBazaarRowShell>
  );
}

function ShopFocusPanel({
  item,
  studio,
  inventory,
  gold,
}: {
  item: AnyItem;
  studio: ShopStudioCore;
  inventory: InventoryState;
  gold: Gold;
}) {
  const cartEntry = studio.tempSelected.get(item.name);
  const inCart = Boolean(cartEntry);
  const cartQty = cartEntry?.quantity ?? 0;
  const maxQty = studio.getMaxPurchaseQuantity(item);
  const unitPrice = studio.prices.get(item.name)?.handfuls ?? 0;
  const priceLabel = studio.priceMap.get(item.name) ?? '—';
  const buyDisabled =
    maxQty <= 0 ||
    (cartQty > 0
      ? !canAfford(gold, unitPrice * cartQty)
      : !canAfford(gold, unitPrice));
  const { ownedQty } = useItemInventoryMeta(item, inventory);

  return (
    <GearBazaarFocusFrame
      title={item.name}
      ariaLabel={`${item.name} details`}
      onClose={studio.closePreview}
      icon={<GearItemFocusIcon item={item} />}
      intro={<GearItemFocusBadges item={item} />}
      footer={
        <>
          <ShopItemCartControls item={item} studio={studio} gold={gold} />
          <button
            type="button"
            className="shop-bazaar-buy-submit shop-bazaar-focus-buy"
            disabled={buyDisabled}
            onClick={() => studio.handleQuickPurchase(item)}
          >
            Buy now
          </button>
          {inCart ? (
            <button
              type="button"
              className="gear-bazaar-action-btn gear-bazaar-action-btn-danger"
              onClick={() => studio.handleRemoveFromCart(item.name)}
            >
              <Trash2 className="size-3.5" aria-hidden />
              Remove from cart
            </button>
          ) : null}
        </>
      }
    >
      <GearItemReferenceDetail
        item={item}
        priceLabel={priceLabel}
        ownedQty={ownedQty}
      />
    </GearBazaarFocusFrame>
  );
}

function ShopBazaarCart({
  studio,
  gold,
  expanded,
  onCollapse,
}: {
  studio: ShopStudioCore;
  gold: Gold;
  expanded: boolean;
  onCollapse: () => void;
}) {
  const { cartEntries, totalPrice, totalQuantity, purchaseError } = studio;
  const affordable = canAfford(gold, totalPrice);

  if (!expanded) {
    return null;
  }

  return (
    <footer className="shop-bazaar-cart" aria-label="Shopping cart">
      <div className="shop-bazaar-cart-head">
        <span>
          Cart · {totalQuantity} item{totalQuantity === 1 ? '' : 's'} ·{' '}
          {studio.formatPrice(totalPrice)}
        </span>
        <div className="shop-bazaar-cart-head-actions">
          {cartEntries.length > 0 ? (
            <button type="button" onClick={studio.reset}>
              Remove all
            </button>
          ) : null}
          <button type="button" onClick={onCollapse} aria-label="Close cart">
            <ChevronDown
              className="shop-bazaar-pill-chevron-open size-3.5"
              aria-hidden
            />
          </button>
        </div>
      </div>

      {cartEntries.length === 0 ? (
        <p className="shop-bazaar-cart-empty">Nothing stashed yet.</p>
      ) : (
        <>
          <ul className="shop-bazaar-cart-lines">
            {cartEntries.map(entry => {
              const lineTotal = entry.unitPrice * entry.quantity;
              const maxQty = Math.max(
                entry.quantity,
                studio.getMaxPurchaseQuantity(entry.item)
              );
              return (
                <li key={entry.item.name}>
                  <span className="shop-bazaar-cart-line-name">
                    {entry.item.name}
                  </span>
                  <ShopCartLineControls
                    item={entry.item}
                    quantity={entry.quantity}
                    unitLabel={studio.priceMap.get(entry.item.name) ?? '—'}
                    lineTotalLabel={
                      entry.quantity > 1
                        ? ` · ${studio.formatPrice(lineTotal)}`
                        : undefined
                    }
                    priceMuted={!canAfford(gold, lineTotal)}
                    maxQty={maxQty}
                    onSetQuantity={next =>
                      studio.handleUpdateQuantity(entry.item.name, next)
                    }
                    onRemove={() =>
                      studio.handleRemoveFromCart(entry.item.name)
                    }
                  />
                </li>
              );
            })}
          </ul>
          <div className="shop-bazaar-cart-foot">
            <div className="shop-bazaar-cart-total">
              <span>Total</span>
              <span
                className={cn(!affordable && 'shop-bazaar-cart-total-warn')}
              >
                {studio.formatPrice(totalPrice)}
              </span>
            </div>
            {purchaseError ? (
              <p className="shop-bazaar-cart-error" role="alert">
                {purchaseError}
              </p>
            ) : !affordable ? (
              <p className="shop-bazaar-cart-error" role="alert">
                Not enough gold
              </p>
            ) : null}
            <button
              type="button"
              className="shop-bazaar-cart-checkout"
              disabled={!affordable}
              onClick={studio.handlePurchase}
            >
              Purchase
            </button>
          </div>
        </>
      )}
    </footer>
  );
}

export function ShopBazaar({
  studio,
  gold,
  inventory,
  campaignName,
  layoutTier,
  isStandaloneShop,
  onDisableStandalone,
}: {
  studio: ShopStudioCore;
  gold: Gold;
  inventory: InventoryState;
  campaignName?: string;
  layoutTier: RestStudioLayout;
  isStandaloneShop?: boolean;
  onDisableStandalone?: () => void;
}) {
  const dense = layoutTier === 'compact' || layoutTier === 'sliver';
  const [cartExpanded, setCartExpanded] = useState(false);
  const { filterState, activeFilterCount } = studio;

  const groups = useMemo(
    () => groupShopCatalog(studio.filteredItems),
    [studio.filteredItems]
  );

  const previewItem = studio.previewItem;
  const detailOpen = Boolean(previewItem);
  const toggleCart = useCallback(() => {
    setCartExpanded(open => !open);
  }, []);

  return (
    <GearBazaarShell
      detailOpen={detailOpen}
      dense={dense}
      sliver={layoutTier === 'sliver'}
      tierDataAttr={{ 'data-shop-tier': layoutTier }}
      cartOpen={cartExpanded}
      controls={
        <>
          <ShopBazaarToolbar
            studio={studio}
            campaignName={campaignName}
            isStandaloneShop={isStandaloneShop}
            onDisableStandalone={onDisableStandalone}
            onCartToggle={toggleCart}
            cartExpanded={cartExpanded}
          />
          {!cartExpanded ? (
            <GearBazaarFilterBar
              aria-label="Shop filters"
              selectedCategories={filterState.selectedCategories}
              selectedRarities={filterState.selectedRarities}
              onToggleCategory={filterState.toggleCategory}
              onToggleRarity={filterState.toggleRarity}
              onClear={filterState.clearFilters}
              showClear={activeFilterCount > 0 || Boolean(filterState.search)}
            />
          ) : null}
        </>
      }
      main={
        !cartExpanded ? (
          <GearBazaarCatalogSection ariaLabel="Shop catalog">
            {groups.length === 0 ? (
              <p className="gear-bazaar-empty">No items match your filters.</p>
            ) : (
              <CompactList
                groups={groups}
                selectedId={studio.previewItemName}
                getItemId={item => item.name}
                renderItem={(item, isSelected) => (
                  <ShopBazaarRow
                    item={item}
                    studio={studio}
                    inventory={inventory}
                    selected={isSelected}
                    gold={gold}
                  />
                )}
                itemCount={studio.filteredItems.length}
                emptyState={
                  <p className="gear-bazaar-empty">No items in this shop.</p>
                }
              />
            )}
          </GearBazaarCatalogSection>
        ) : null
      }
      footer={
        <ShopBazaarCart
          studio={studio}
          gold={gold}
          expanded={cartExpanded}
          onCollapse={() => setCartExpanded(false)}
        />
      }
      focus={
        previewItem ? (
          <ShopFocusPanel
            item={previewItem}
            studio={studio}
            inventory={inventory}
            gold={gold}
          />
        ) : null
      }
    />
  );
}
