import { useMemo } from 'react';

import {
  useItemFilters,
  usePickerFiltersState,
} from '@/components/inventory/use-item-picker';

export function useShopBrowseFilters() {
  const filterState = usePickerFiltersState();
  const filteredItems = useItemFilters(
    filterState.selectedCategories,
    filterState.selectedRarities,
    filterState.selectedTiers,
    filterState.search
  );

  const activeFilterCount = useMemo(
    () =>
      filterState.selectedCategories.length +
      filterState.selectedRarities.length +
      filterState.selectedTiers.length,
    [
      filterState.selectedCategories,
      filterState.selectedRarities,
      filterState.selectedTiers,
    ]
  );

  return { filterState, filteredItems, activeFilterCount };
}
