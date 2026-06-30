import { Plus, Sparkles, Trash2 } from 'lucide-react';
import { lazy, Suspense, useMemo } from 'react';

import { CompactList } from '@/components/references/browser/compact-list';
import { MetaBadge } from '@/components/references/browser/reference-detail-layout';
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
  type InventoryEntry,
} from '@/components/shared/gear-bazaar';
import { ShopBuyStrip, ShopQtyStepper } from '@/components/shop/shop-buy-strip';
import type { AnyItem, InventoryState } from '@/lib/schemas/equipment';
import { cn } from '@/lib/utils';
import type { InventoryStudioCore } from './use-inventory-studio-core';

const CustomItemForm = lazy(() =>
  import('./custom-item-form').then(m => ({ default: m.CustomItemForm }))
);

function InventoryBazaarToolbar({
  studio,
  search,
  onSearchChange,
  searchPlaceholder,
  searchLabel,
}: {
  studio: InventoryStudioCore;
  search: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder: string;
  searchLabel: string;
}) {
  const { mode, setMode, totalQuantity, uniqueTypes, customCount } = studio;

  return (
    <header className="shop-bazaar-toolbar">
      <div className="shop-bazaar-toolbar-pills">
        <button
          type="button"
          className={cn(
            'shop-bazaar-pill',
            mode === 'carried' && 'shop-bazaar-pill-cart-active'
          )}
          aria-pressed={mode === 'carried'}
          onClick={() => setMode('carried')}
        >
          Carried · {totalQuantity}
        </button>
        <button
          type="button"
          className={cn(
            'shop-bazaar-pill shop-bazaar-pill-local',
            mode === 'catalog' && 'shop-bazaar-pill-cart-active'
          )}
          aria-pressed={mode === 'catalog'}
          onClick={() => setMode('catalog')}
        >
          <Plus className="size-3" aria-hidden />
          Add from SRD
        </button>
        {uniqueTypes > 0 ? (
          <span className="shop-bazaar-pill shop-bazaar-pill-source gear-bazaar-pill-muted">
            {uniqueTypes} type{uniqueTypes === 1 ? '' : 's'}
          </span>
        ) : null}
        {customCount > 0 ? (
          <span className="shop-bazaar-pill shop-bazaar-pill-local gear-bazaar-pill-muted">
            <Sparkles className="size-3" aria-hidden />
            {customCount} custom
          </span>
        ) : null}
      </div>
      <GearBazaarSearchField
        value={search}
        onChange={onSearchChange}
        placeholder={searchPlaceholder}
        aria-label={searchLabel}
      />
    </header>
  );
}

function InventoryCarriedRow({
  entry,
  selected,
  studio,
  onOpenDetail,
}: {
  entry: InventoryEntry;
  selected: boolean;
  studio: InventoryStudioCore;
  onOpenDetail: () => void;
}) {
  const { item } = entry;
  const hint = getGearRowHint(item);

  return (
    <GearBazaarRowShell
      id={entry.id}
      item={item}
      selected={selected}
      highlight={selected ? 'tone' : undefined}
      hint={hint}
      onActivate={onOpenDetail}
      actions={
        <ShopQtyStepper
          quantity={entry.quantity}
          maxQuantity={9999}
          compact
          onChange={next => {
            const delta = next - entry.quantity;
            if (delta !== 0) studio.handleQuantityChange(entry.id, delta);
          }}
        />
      }
    >
      <div className="gear-bazaar-row-title-line">
        <span className="gear-bazaar-row-title">{item.name}</span>
        <span className="gear-bazaar-row-qty">×{entry.quantity}</span>
      </div>
      <GearRowMeta item={item} entry={entry} />
    </GearBazaarRowShell>
  );
}

function InventoryCatalogRow({
  item,
  studio,
  inventory,
  selected,
  onOpenDetail,
}: {
  item: AnyItem;
  studio: InventoryStudioCore;
  inventory: InventoryState;
  selected: boolean;
  onOpenDetail: () => void;
}) {
  const hint = getGearRowHint(item);
  const owned = inventory.items.find(row => row.item.name === item.name);

  return (
    <GearBazaarRowShell
      id={item.name}
      item={item}
      selected={selected}
      highlight={selected ? 'tone' : undefined}
      hint={hint}
      onActivate={onOpenDetail}
      actions={
        <>
          <button
            type="button"
            className="shop-bazaar-row-add"
            aria-label={`Add ${item.name} to pack`}
            onClick={() => studio.addCatalogItem(item, 1)}
          >
            <Plus className="size-3.5" aria-hidden />
          </button>
        </>
      }
    >
      <div className="gear-bazaar-row-title-line">
        <span className="gear-bazaar-row-title">{item.name}</span>
      </div>
      <GearRowMeta item={item} ownedQty={owned?.quantity} />
    </GearBazaarRowShell>
  );
}

function InventoryFocusPanel({
  studio,
  onCreateCustom,
}: {
  studio: InventoryStudioCore;
  onCreateCustom: () => void;
}) {
  const entry = studio.previewEntry;
  const catalogItem = studio.previewCatalogItem;
  const item = entry?.item ?? catalogItem;
  if (!item) return null;

  const isCatalog = Boolean(catalogItem && !entry);
  const addQty = catalogItem ? studio.getAddQuantity(catalogItem) : 1;

  return (
    <GearBazaarFocusFrame
      title={item.name}
      ariaLabel={`${item.name} details`}
      onClose={studio.closeDetail}
      icon={<GearItemFocusIcon item={item} />}
      intro={
        <GearItemFocusBadges
          item={item}
          extra={
            <>
              {entry?.isCustom ? (
                <MetaBadge compact variant="outline">
                  Custom
                </MetaBadge>
              ) : null}
              {entry?.isEquipped ? (
                <MetaBadge compact variant="outline">
                  Equipped
                </MetaBadge>
              ) : null}
              {entry?.location ? (
                <MetaBadge compact variant="outline">
                  {entry.location}
                </MetaBadge>
              ) : null}
            </>
          }
        />
      }
      footer={
        <>
          {isCatalog && catalogItem ? (
            <ShopBuyStrip
              quantity={addQty}
              maxQuantity={99}
              buyLabel="Add to pack"
              onDecrease={() => studio.bumpAddQuantity(catalogItem, -1)}
              onIncrease={() => studio.bumpAddQuantity(catalogItem, 1)}
              onBuy={() => {
                if (studio.addCatalogItem(catalogItem, addQty)) {
                  studio.closeDetail();
                }
              }}
            />
          ) : entry ? (
            <>
              <ShopQtyStepper
                quantity={entry.quantity}
                maxQuantity={9999}
                onChange={next => {
                  const delta = next - entry.quantity;
                  if (delta !== 0) studio.handleQuantityChange(entry.id, delta);
                }}
              />
              {entry.isCustom ? (
                <button
                  type="button"
                  className="gear-bazaar-action-btn"
                  onClick={() => {
                    studio.closeDetail();
                    studio.handleEdit(entry.id);
                  }}
                >
                  Edit custom
                </button>
              ) : null}
              <button
                type="button"
                className="gear-bazaar-action-btn gear-bazaar-action-btn-danger"
                onClick={() => {
                  studio.handleRemove(entry.id);
                  studio.closeDetail();
                }}
              >
                <Trash2 className="size-3.5" aria-hidden />
                Remove
              </button>
            </>
          ) : null}
          {isCatalog ? (
            <button
              type="button"
              className="gear-bazaar-action-btn"
              onClick={() => {
                studio.closeDetail();
                onCreateCustom();
              }}
            >
              <Sparkles className="size-3.5" aria-hidden />
              Custom item
            </button>
          ) : null}
        </>
      }
    >
      <GearItemReferenceDetail item={item} showDescription />
    </GearBazaarFocusFrame>
  );
}

export function InventoryBazaar({
  studio,
  inventory,
  layoutTier,
  onCreateCustom,
}: {
  studio: InventoryStudioCore;
  inventory: InventoryState;
  layoutTier: RestStudioLayout;
  onCreateCustom: () => void;
}) {
  const catalogGroups = useMemo(
    () => groupShopCatalog(studio.catalogItems),
    [studio.catalogItems]
  );
  const dense = layoutTier === 'compact' || layoutTier === 'sliver';
  const detailOpen = Boolean(studio.previewEntry ?? studio.previewCatalogItem);
  const isCarried = studio.mode === 'carried';

  return (
    <GearBazaarShell
      detailOpen={detailOpen}
      panelClassName="inventory-bazaar"
      dense={dense}
      sliver={layoutTier === 'sliver'}
      tierDataAttr={{ 'data-inventory-tier': layoutTier }}
      controls={
        <>
          <InventoryBazaarToolbar
            studio={studio}
            search={
              isCarried
                ? studio.carriedSearch
                : studio.catalogFilterState.search
            }
            onSearchChange={
              isCarried
                ? studio.setCarriedSearch
                : studio.catalogFilterState.setSearch
            }
            searchPlaceholder={
              isCarried ? 'Search carried items…' : 'Search SRD items…'
            }
            searchLabel={
              isCarried ? 'Search carried items' : 'Search SRD items'
            }
          />
          {isCarried ? (
            <GearBazaarFilterBar
              aria-label="Inventory filters"
              selectedCategories={studio.carriedFilters.categories}
              selectedRarities={studio.carriedFilters.rarities}
              onToggleCategory={studio.toggleCarriedCategory}
              onToggleRarity={studio.toggleCarriedRarity}
              onClear={studio.clearCarriedFilters}
              showClear={
                studio.carriedActiveFilterCount > 0 ||
                Boolean(studio.carriedSearch)
              }
            />
          ) : (
            <GearBazaarFilterBar
              aria-label="Catalog filters"
              selectedCategories={studio.catalogFilterState.selectedCategories}
              selectedRarities={studio.catalogFilterState.selectedRarities}
              onToggleCategory={studio.catalogFilterState.toggleCategory}
              onToggleRarity={studio.catalogFilterState.toggleRarity}
              onClear={studio.catalogFilterState.clearFilters}
              showClear={
                studio.catalogActiveFilterCount > 0 ||
                Boolean(studio.catalogFilterState.search)
              }
            />
          )}
          {!isCarried && studio.catalogError ? (
            <p className="shop-bazaar-cart-error" role="alert">
              {studio.catalogError}
            </p>
          ) : null}
        </>
      }
      main={
        <GearBazaarCatalogSection
          ariaLabel={isCarried ? 'Carried inventory' : 'SRD catalog'}
        >
          {isCarried ? (
            studio.carriedGroups.length === 0 ? (
              <div className="gear-bazaar-empty">
                <p>
                  {inventory.items.length === 0
                    ? 'Nothing in your pack yet.'
                    : 'No items match your filters.'}
                </p>
                <div className="gear-bazaar-empty-actions">
                  <button
                    type="button"
                    className="gear-bazaar-action-btn"
                    onClick={() => studio.setMode('catalog')}
                  >
                    <Plus className="size-3.5" aria-hidden />
                    Add from SRD
                  </button>
                  <button
                    type="button"
                    className="gear-bazaar-action-btn"
                    onClick={onCreateCustom}
                  >
                    <Sparkles className="size-3.5" aria-hidden />
                    Custom item
                  </button>
                </div>
              </div>
            ) : (
              <CompactList
                groups={studio.carriedGroups}
                selectedId={studio.previewEntryId}
                getItemId={entry => entry.id}
                renderItem={(entry, isSelected) => (
                  <InventoryCarriedRow
                    entry={entry}
                    selected={isSelected}
                    studio={studio}
                    onOpenDetail={() => studio.selectCarriedEntry(entry.id)}
                  />
                )}
                itemCount={studio.filteredEntries.length}
                emptyState={
                  <p className="gear-bazaar-empty">No carried items.</p>
                }
              />
            )
          ) : catalogGroups.length === 0 ? (
            <p className="gear-bazaar-empty">No items match your filters.</p>
          ) : (
            <CompactList
              groups={catalogGroups}
              selectedId={studio.previewCatalogName}
              getItemId={item => item.name}
              renderItem={(item, isSelected) => (
                <InventoryCatalogRow
                  item={item}
                  studio={studio}
                  inventory={inventory}
                  selected={isSelected}
                  onOpenDetail={() => studio.selectCatalogItem(item)}
                />
              )}
              itemCount={studio.catalogItems.length}
              emptyState={
                <p className="gear-bazaar-empty">No items in the catalog.</p>
              }
            />
          )}
        </GearBazaarCatalogSection>
      }
      footer={
        studio.customFormOpen ? (
          <Suspense fallback={null}>
            <CustomItemForm
              open={studio.customFormOpen}
              onOpenChange={studio.handleCustomFormClose}
              onSave={studio.handleAddCustomItem}
              initialItem={studio.editingItem}
            />
          </Suspense>
        ) : null
      }
      focus={
        detailOpen ? (
          <InventoryFocusPanel
            studio={studio}
            onCreateCustom={onCreateCustom}
          />
        ) : null
      }
    />
  );
}
