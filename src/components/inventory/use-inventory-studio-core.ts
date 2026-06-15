import { useCallback, useMemo, useState } from 'react';

import { groupInventoryCatalog } from '@/components/shared/gear-bazaar';
import { mergeItemsIntoInventory } from '@/features/inventory/merge-inventory-items';
import type { AnyItem, InventoryState } from '@/lib/schemas/equipment';
import { filterInventoryItems } from './inventory-filter-utils';
import type { InventoryFilters } from './inventory-filters-panel';
import { useInventoryHandlers } from './use-inventory-handlers';
import {
  useItemFilters,
  usePickerFiltersState,
  usePickerReset,
} from './use-item-picker';

export type InventoryStudioMode = 'carried' | 'catalog';

const MAX_ADD_QTY = 99;

export interface InventoryStudioCoreInput {
  inventory: InventoryState;
  setInventory: (inventory: InventoryState) => void;
  allowedTiers?: string[];
}

export function useInventoryStudioCore(
  props: InventoryStudioCoreInput,
  active: boolean
) {
  const [mode, setMode] = useState<InventoryStudioMode>('carried');
  const [previewEntryId, setPreviewEntryId] = useState<string | null>(null);
  const [previewCatalogName, setPreviewCatalogName] = useState<string | null>(
    null
  );
  const [carriedSearch, setCarriedSearch] = useState('');
  const [carriedFilters, setCarriedFilters] = useState<InventoryFilters>({
    categories: [],
    rarities: [],
    tiers: [],
  });
  const [addQuantities, setAddQuantities] = useState<Record<string, number>>(
    {}
  );
  const [catalogError, setCatalogError] = useState<string>();

  const catalogFilterState = usePickerFiltersState();
  const catalogItems = useItemFilters(
    catalogFilterState.selectedCategories,
    catalogFilterState.selectedRarities,
    catalogFilterState.selectedTiers,
    catalogFilterState.search,
    props.allowedTiers
  );

  const inventoryHandlers = useInventoryHandlers({
    inventory: props.inventory,
    onChange: props.setInventory,
  });

  usePickerReset(active, () => {
    setMode('carried');
    setPreviewEntryId(null);
    setPreviewCatalogName(null);
    setCarriedSearch('');
    setCarriedFilters({ categories: [], rarities: [], tiers: [] });
    setAddQuantities({});
    setCatalogError(undefined);
    catalogFilterState.clearFilters();
  });

  const filteredEntries = useMemo(
    () =>
      filterInventoryItems(
        props.inventory.items,
        carriedSearch,
        carriedFilters
      ),
    [props.inventory.items, carriedSearch, carriedFilters]
  );

  const carriedGroups = useMemo(
    () => groupInventoryCatalog(filteredEntries),
    [filteredEntries]
  );

  const previewEntry = useMemo(
    () =>
      props.inventory.items.find(entry => entry.id === previewEntryId) ?? null,
    [props.inventory.items, previewEntryId]
  );

  const previewCatalogItem = useMemo(
    () => catalogItems.find(item => item.name === previewCatalogName) ?? null,
    [catalogItems, previewCatalogName]
  );

  const totalQuantity = useMemo(
    () => props.inventory.items.reduce((sum, entry) => sum + entry.quantity, 0),
    [props.inventory.items]
  );

  const uniqueTypes = props.inventory.items.length;
  const customCount = props.inventory.items.filter(
    entry => entry.isCustom
  ).length;

  const carriedActiveFilterCount =
    carriedFilters.categories.length +
    carriedFilters.rarities.length +
    carriedFilters.tiers.length;

  const getAddQuantity = useCallback(
    (item: AnyItem) => Math.max(1, addQuantities[item.name] ?? 1),
    [addQuantities]
  );

  const setAddQuantity = useCallback((item: AnyItem, quantity: number) => {
    setAddQuantities(prev => ({
      ...prev,
      [item.name]: Math.min(Math.max(1, quantity), MAX_ADD_QTY),
    }));
  }, []);

  const bumpAddQuantity = useCallback(
    (item: AnyItem, delta: number) => {
      setAddQuantity(item, getAddQuantity(item) + delta);
    },
    [getAddQuantity, setAddQuantity]
  );

  const addCatalogItem = useCallback(
    (item: AnyItem, quantity?: number): boolean => {
      const qty = quantity ?? getAddQuantity(item);
      const result = mergeItemsIntoInventory(props.inventory, [
        { item, quantity: qty },
      ]);
      if (!result.success) {
        setCatalogError(result.error);
        return false;
      }

      setCatalogError(undefined);
      props.setInventory(result.inventory);
      setPreviewEntryId(
        result.inventory.items.find(
          entry => entry.item.name === item.name && !entry.isCustom
        )?.id ?? null
      );
      setMode('carried');
      setPreviewCatalogName(null);
      return true;
    },
    [getAddQuantity, props]
  );

  const clearCarriedFilters = useCallback(() => {
    setCarriedFilters({ categories: [], rarities: [], tiers: [] });
    setCarriedSearch('');
  }, []);

  const toggleCarriedCategory = useCallback(
    (category: InventoryFilters['categories'][number]) => {
      setCarriedFilters(prev => ({
        ...prev,
        categories: prev.categories.includes(category)
          ? prev.categories.filter(value => value !== category)
          : [...prev.categories, category],
      }));
    },
    []
  );

  const toggleCarriedRarity = useCallback(
    (rarity: InventoryFilters['rarities'][number]) => {
      setCarriedFilters(prev => ({
        ...prev,
        rarities: prev.rarities.includes(rarity)
          ? prev.rarities.filter(value => value !== rarity)
          : [...prev.rarities, rarity],
      }));
    },
    []
  );

  const toggleCarriedTier = useCallback(
    (tier: InventoryFilters['tiers'][number]) => {
      setCarriedFilters(prev => ({
        ...prev,
        tiers: prev.tiers.includes(tier)
          ? prev.tiers.filter(value => value !== tier)
          : [...prev.tiers, tier],
      }));
    },
    []
  );

  const selectCarriedEntry = useCallback((entryId: string | null) => {
    setPreviewEntryId(entryId);
    setPreviewCatalogName(null);
  }, []);

  const selectCatalogItem = useCallback((item: AnyItem) => {
    setPreviewCatalogName(item.name);
    setPreviewEntryId(null);
  }, []);

  const closeDetail = useCallback(() => {
    setPreviewEntryId(null);
    setPreviewCatalogName(null);
  }, []);

  const catalogActiveFilterCount =
    catalogFilterState.selectedCategories.length +
    catalogFilterState.selectedRarities.length +
    catalogFilterState.selectedTiers.length;

  return {
    mode,
    setMode,
    carriedSearch,
    setCarriedSearch,
    carriedFilters,
    carriedActiveFilterCount,
    toggleCarriedCategory,
    toggleCarriedRarity,
    toggleCarriedTier,
    clearCarriedFilters,
    catalogFilterState,
    catalogActiveFilterCount,
    catalogItems,
    filteredEntries,
    carriedGroups,
    previewEntry,
    previewEntryId,
    previewCatalogItem,
    previewCatalogName,
    selectCarriedEntry,
    selectCatalogItem,
    closeDetail,
    totalQuantity,
    uniqueTypes,
    customCount,
    getAddQuantity,
    setAddQuantity,
    bumpAddQuantity,
    addCatalogItem,
    catalogError,
    clearCatalogError: () => setCatalogError(undefined),
    ...inventoryHandlers,
  };
}

export type InventoryStudioCore = ReturnType<typeof useInventoryStudioCore>;
