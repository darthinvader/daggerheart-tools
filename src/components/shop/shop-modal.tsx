import { ItemFilters } from '@/components/inventory/item-filters';
import { ItemPickerGrid } from '@/components/inventory/item-picker-grid';
import { ItemSearchHeader } from '@/components/inventory/item-search-header';
import type { usePickerFiltersState } from '@/components/inventory/use-item-picker';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useShopBrowseFilters } from '@/features/shop/use-shop-browse-filters';
import { useShopCartCore } from '@/features/shop/use-shop-cart-core';
import type { ShopSettings } from '@/lib/schemas/campaign';
import type { Gold } from '@/lib/schemas/character-state';
import type { AnyItem, InventoryState } from '@/lib/schemas/equipment';

import { CheckoutPanel } from './checkout-panel';

export interface ShopModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  gold: Gold;
  setGold: (gold: Gold) => void;
  inventory: InventoryState;
  setInventory: (inventory: InventoryState) => void;
  pushUndo?: (label: string) => void;
  shopSettings?: ShopSettings;
  campaignName?: string;
}

function ShopDialogHeader({ campaignName }: { campaignName?: string }) {
  return (
    <DialogHeader className="border-b px-6 py-4">
      <DialogTitle className="flex items-center gap-2">
        Shop
        {campaignName && (
          <span className="text-muted-foreground text-sm font-normal">
            — {campaignName}
          </span>
        )}
      </DialogTitle>
      <DialogDescription>
        Browse items, use Buy for instant purchase, or add to cart and checkout.
        Gold is deducted when you purchase.
      </DialogDescription>
    </DialogHeader>
  );
}

interface ShopBrowsePanelProps {
  filterState: ReturnType<typeof usePickerFiltersState>;
  activeFilterCount: number;
  filteredItems: AnyItem[];
  tempSelected: Map<string, { item: AnyItem; quantity: number }>;
  toggleItem: (item: AnyItem) => void;
  handleQuantityChange: (
    item: AnyItem,
    delta: number,
    maxAllowed?: number
  ) => void;
  inventoryItems: InventoryState['items'];
  unlimitedQuantity?: boolean;
  priceMap: Map<string, string>;
  onQuickPurchase?: (item: AnyItem) => void;
  canQuickPurchase?: (item: AnyItem) => boolean;
}

function ShopBrowsePanel({
  filterState,
  activeFilterCount,
  filteredItems,
  tempSelected,
  toggleItem,
  handleQuantityChange,
  inventoryItems,
  unlimitedQuantity,
  priceMap,
  onQuickPurchase,
  canQuickPurchase,
}: ShopBrowsePanelProps) {
  return (
    <div className="flex min-h-0 flex-1 flex-col border-r">
      <div className="shrink-0 border-b px-4 py-3">
        <ItemSearchHeader
          search={filterState.search}
          onSearchChange={filterState.setSearch}
          showFilters={filterState.showFilters}
          onToggleFilters={() =>
            filterState.setShowFilters(!filterState.showFilters)
          }
          activeFilterCount={activeFilterCount}
          onClearFilters={filterState.clearFilters}
        />
        {filterState.showFilters && (
          <div className="mt-3">
            <ItemFilters
              selectedCategories={filterState.selectedCategories}
              selectedRarities={filterState.selectedRarities}
              selectedTiers={filterState.selectedTiers}
              onToggleCategory={filterState.toggleCategory}
              onToggleRarity={filterState.toggleRarity}
              onToggleTier={filterState.toggleTier}
            />
          </div>
        )}
      </div>

      <ScrollArea className="min-h-0 flex-1 px-4 py-2">
        <div className="text-muted-foreground mb-2 text-sm">
          {filteredItems.length} items found
        </div>
        <ItemPickerGrid
          items={filteredItems}
          selectedItems={tempSelected}
          onToggleItem={toggleItem}
          onQuantityChange={handleQuantityChange}
          inventoryItems={inventoryItems}
          unlimitedQuantity={unlimitedQuantity}
          priceMap={priceMap}
          onQuickPurchase={onQuickPurchase}
          canQuickPurchase={canQuickPurchase}
        />
      </ScrollArea>
    </div>
  );
}

export function ShopModal({
  open,
  onOpenChange,
  gold,
  setGold,
  inventory,
  setInventory,
  pushUndo,
  shopSettings,
  campaignName,
}: ShopModalProps) {
  const { filterState, filteredItems, activeFilterCount } =
    useShopBrowseFilters();

  const cart = useShopCartCore({
    gold,
    setGold,
    inventory,
    setInventory,
    pushUndo,
    shopSettings,
    browseItems: filteredItems,
    resetWhen: open,
    onReset: () => {
      filterState.clearFilters();
    },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex h-full w-full flex-col gap-0 overflow-hidden p-0 sm:h-auto sm:max-h-[90vh] sm:w-[98vw] sm:max-w-5xl lg:max-w-6xl">
        <ShopDialogHeader campaignName={campaignName} />

        <div className="flex min-h-0 flex-1 overflow-hidden">
          <ShopBrowsePanel
            filterState={filterState}
            activeFilterCount={activeFilterCount}
            filteredItems={filteredItems}
            tempSelected={cart.tempSelected}
            toggleItem={cart.toggleItem}
            handleQuantityChange={cart.handleQuantityChange}
            inventoryItems={inventory.items}
            unlimitedQuantity={inventory.unlimitedQuantity}
            priceMap={cart.priceMap}
            onQuickPurchase={cart.handleQuickPurchase}
            canQuickPurchase={cart.canQuickPurchase}
          />

          <div className="flex w-72 shrink-0 flex-col p-4">
            <CheckoutPanel
              entries={cart.cartEntries}
              totalPrice={cart.totalPrice}
              totalItems={cart.totalQuantity}
              gold={gold}
              formatPrice={cart.formatPrice}
              onUpdateQuantity={cart.handleUpdateQuantity}
              onRemove={cart.handleRemoveFromCart}
              onClear={cart.reset}
              onPurchase={cart.handlePurchase}
              purchaseError={cart.purchaseError}
            />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
