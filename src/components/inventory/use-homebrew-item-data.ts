import { useMemo, useState } from 'react';

import { useCampaignHomebrewContentData } from '@/hooks/use-campaign-homebrew-content-data';
import type { AnyItem, EquipmentTier, Rarity } from '@/lib/schemas/equipment';
import type {
  HomebrewContent,
  HomebrewItemContent,
  ItemCategory,
} from '@/lib/schemas/homebrew';

interface UseHomebrewItemDataOptions {
  campaignId?: string;
}

export interface HomebrewItemWithMeta {
  item: AnyItem;
  contentId: string;
  content: HomebrewContent;
}

function homebrewContentToAnyItem(content: HomebrewContent): AnyItem {
  const itemContent = content.content as HomebrewItemContent;
  return {
    id: `homebrew-${content.id}`,
    name: itemContent.name,
    description: itemContent.description ?? '',
    tier: (itemContent.tier ?? '1') as EquipmentTier,
    category: itemContent.category as ItemCategory,
    rarity: (itemContent.rarity ?? 'Common') as Rarity,
    features: itemContent.features ?? [],
    maxQuantity: itemContent.maxQuantity ?? 1,
    isConsumable: itemContent.isConsumable ?? false,
    isHomebrew: true,
  } as unknown as AnyItem;
}

function toHomebrewItemWithMeta(
  content: HomebrewContent
): HomebrewItemWithMeta {
  return {
    item: homebrewContentToAnyItem(content),
    contentId: content.id,
    content,
  };
}

function matchesSearchQuery(
  { item, content }: HomebrewItemWithMeta,
  query: string
): boolean {
  return (
    item.name.toLowerCase().includes(query) ||
    content.name.toLowerCase().includes(query) ||
    (item.description?.toLowerCase().includes(query) ?? false)
  );
}

function matchesCategory(
  content: HomebrewContent,
  allowedCategories: ItemCategory[]
): boolean {
  const itemContent = content.content as HomebrewItemContent;
  return allowedCategories.includes(itemContent.category as ItemCategory);
}

function matchesRarity(
  content: HomebrewContent,
  allowedRarities: Rarity[]
): boolean {
  const itemContent = content.content as HomebrewItemContent;
  return allowedRarities.includes((itemContent.rarity ?? 'Common') as Rarity);
}

function matchesTier(
  content: HomebrewContent,
  allowedTiers: EquipmentTier[]
): boolean {
  const itemContent = content.content as HomebrewItemContent;
  return allowedTiers.includes((itemContent.tier ?? '1') as EquipmentTier);
}

function applyFilters(
  items: HomebrewItemWithMeta[],
  searchQuery: string,
  selectedCategories: ItemCategory[],
  selectedRarities: Rarity[],
  selectedTiers: EquipmentTier[]
): HomebrewItemWithMeta[] {
  const query = searchQuery.trim().toLowerCase();

  return items.filter(entry => {
    if (query && !matchesSearchQuery(entry, query)) return false;
    if (
      selectedCategories.length > 0 &&
      !matchesCategory(entry.content, selectedCategories)
    )
      return false;
    if (
      selectedRarities.length > 0 &&
      !matchesRarity(entry.content, selectedRarities)
    )
      return false;
    if (selectedTiers.length > 0 && !matchesTier(entry.content, selectedTiers))
      return false;
    return true;
  });
}

function toggleArrayValue<T>(prev: T[], value: T): T[] {
  return prev.includes(value)
    ? prev.filter(v => v !== value)
    : [...prev, value];
}

export function useHomebrewItemData({
  campaignId,
}: UseHomebrewItemDataOptions) {
  const [selectedCategories, setSelectedCategories] = useState<ItemCategory[]>(
    []
  );
  const [selectedRarities, setSelectedRarities] = useState<Rarity[]>([]);
  const [selectedTiers, setSelectedTiers] = useState<EquipmentTier[]>([]);

  const {
    source,
    setSource,
    searchQuery,
    setSearchQuery,
    items,
    isLoading,
    hasCampaign,
  } = useCampaignHomebrewContentData({
    contentType: 'item',
    campaignId,
  });

  const filteredItems = useMemo(() => {
    const mapped = items.map(toHomebrewItemWithMeta);
    return applyFilters(
      mapped,
      searchQuery,
      selectedCategories,
      selectedRarities,
      selectedTiers
    );
  }, [items, searchQuery, selectedCategories, selectedRarities, selectedTiers]);

  const toggleCategory = (category: ItemCategory) => {
    setSelectedCategories(prev => toggleArrayValue(prev, category));
  };

  const toggleRarity = (rarity: Rarity) => {
    setSelectedRarities(prev => toggleArrayValue(prev, rarity));
  };

  const toggleTier = (tier: EquipmentTier) => {
    setSelectedTiers(prev => toggleArrayValue(prev, tier));
  };

  const clearFilters = () => {
    setSelectedCategories([]);
    setSelectedRarities([]);
    setSelectedTiers([]);
    setSearchQuery('');
  };

  const activeFilterCount =
    selectedCategories.length + selectedRarities.length + selectedTiers.length;

  return {
    source,
    setSource,
    searchQuery,
    setSearchQuery,
    filteredItems,
    isLoading,
    hasCampaign,
    selectedCategories,
    selectedRarities,
    selectedTiers,
    toggleCategory,
    toggleRarity,
    toggleTier,
    clearFilters,
    activeFilterCount,
  };
}
