import { useCallback, useMemo } from 'react';

import { useCampaignHomebrewContentData } from '@/hooks/use-campaign-homebrew-content-data';
import type { HomebrewContent } from '@/lib/schemas/homebrew';

type EquipmentTypeFilter = 'weapon' | 'armor' | 'wheelchair' | 'custom';

interface UseHomebrewEquipmentDataOptions {
  equipmentType: EquipmentTypeFilter;
  campaignId?: string;
}

function matchesEquipmentType(
  item: HomebrewContent,
  equipmentType: EquipmentTypeFilter
): boolean {
  const content = item.content as { equipmentType?: string };
  return content.equipmentType === equipmentType;
}

export function useHomebrewEquipmentData({
  equipmentType,
  campaignId,
}: UseHomebrewEquipmentDataOptions) {
  const filterItem = useCallback(
    (item: HomebrewContent) => matchesEquipmentType(item, equipmentType),
    [equipmentType]
  );

  const {
    source,
    setSource,
    searchQuery,
    setSearchQuery,
    filteredItems,
    isLoading,
    hasCampaign,
  } = useCampaignHomebrewContentData({
    contentType: 'equipment',
    campaignId,
    filterItem,
  });

  return useMemo(
    () => ({
      source,
      setSource,
      searchQuery,
      setSearchQuery,
      filteredItems,
      isLoading,
      hasCampaign,
    }),
    [
      filteredItems,
      hasCampaign,
      isLoading,
      searchQuery,
      setSearchQuery,
      setSource,
      source,
    ]
  );
}
