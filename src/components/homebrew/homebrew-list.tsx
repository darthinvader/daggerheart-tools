/**
 * Homebrew Content List
 *
 * Tabbed grid display for homebrew content with category-specific filtering.
 */
import { useCallback, useMemo, useState } from 'react';
import { toast } from 'sonner';

import { useUpdateHomebrewVisibility } from '@/features/homebrew/use-homebrew-query';
import type {
  HomebrewContent,
  HomebrewContentType,
} from '@/lib/schemas/homebrew';

import { CONTENT_TYPE_CONFIG, CONTENT_TYPES } from './homebrew-list-config';
import {
  HomebrewCategoryChipTabs,
  HomebrewContentDisplaySection,
  HomebrewDialogsSection,
  HomebrewEmptyStateSection,
  HomebrewFilterBar,
  HomebrewLoadingState,
  HomebrewToolbarHeader,
} from './homebrew-list-sections';
import type { ViewMode } from './homebrew-list-toolbar';
import { useHomebrewCardRenderer } from './use-homebrew-card-renderer';
import { useHomebrewContentFilter } from './use-homebrew-content-filter';
import { useHomebrewDialogs } from './use-homebrew-dialogs';
import { useHomebrewListData } from './use-homebrew-list-data';

interface HomebrewListProps {
  items: HomebrewContent[];
  isLoading?: boolean;
  currentUserId?: string;
  linkedItemIds?: Set<string>;
  /** IDs of items the user can co-author (editor collaborator access). */
  editableItemIds?: Set<string>;
  onView?: (item: HomebrewContent) => void;
  onEdit?: (item: HomebrewContent) => void;
  onDelete?: (item: HomebrewContent) => void;
  onFork?: (item: HomebrewContent) => void;
  onLinkToCampaign?: (item: HomebrewContent) => void;
  onCreate?: (type: HomebrewContentType) => void;
  showCreateButton?: boolean;
  emptyMessage?: string;
}

export function HomebrewList({
  items,
  isLoading = false,
  currentUserId,
  linkedItemIds,
  editableItemIds,
  onView,
  onEdit,
  onDelete,
  onFork,
  onLinkToCampaign,
  onCreate,
  showCreateButton = true,
  emptyMessage,
}: HomebrewListProps) {
  // Category tab state
  const [activeCategory, setActiveCategory] =
    useState<HomebrewContentType>('adversary');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');

  // Filtering, sorting, and grouping logic (extracted to hook)
  const {
    search,
    setSearch,
    sortBy,
    setSortBy,
    filterState,
    handleFilterChange,
    resetFilters,
    filteredCategoryItems,
    groupedDisplayItems,
    orderedGroups,
    categoryFilters,
  } = useHomebrewContentFilter({ items, activeCategory });

  // Dialog states (extracted to hook)
  const {
    collectionDialog,
    openCollectionDialog,
    setCollectionDialogOpen,
    campaignDialog,
    openCampaignDialog,
    setCampaignDialogOpen,
    characterDialog,
    openCharacterDialog,
    setCharacterDialogOpen,
    shareDialog,
    openShareDialog,
    setShareDialogOpen,
  } = useHomebrewDialogs();

  // Owner-only release/unpublish toggle
  const updateVisibility = useUpdateHomebrewVisibility();
  const handleToggleVisibility = useCallback(
    (item: HomebrewContent) => {
      const next = item.visibility === 'public' ? 'draft' : 'public';
      updateVisibility.mutate(
        { id: item.id, visibility: next },
        {
          onSuccess: () =>
            toast.success(
              `"${item.name}" is now ${next === 'public' ? 'public' : 'draft'}.`
            ),
          onError: () => toast.error('Could not update visibility.'),
        }
      );
    },
    [updateVisibility]
  );

  // Data fetching and mutations (extracted to hook)
  const {
    starredSet,
    handleToggleStar,
    collections,
    createCollection,
    addToCollection,
    linkToCampaign,
    linkToCharacter,
    gmCampaigns,
    characters,
  } = useHomebrewListData({ items, currentUserId });

  // Get current category config
  const currentConfig = CONTENT_TYPE_CONFIG[activeCategory];
  const CurrentIcon = currentConfig.icon;

  // Compute item counts per category for tabs
  const itemCounts = useMemo(() => {
    const counts: Record<HomebrewContentType, number> = {} as Record<
      HomebrewContentType,
      number
    >;
    for (const type of CONTENT_TYPES) {
      counts[type] = items.filter(i => i.contentType === type).length;
    }
    return counts;
  }, [items]);

  // Reset filters when category changes
  const handleCategoryChange = useCallback(
    (type: HomebrewContentType) => {
      setActiveCategory(type);
      resetFilters();
    },
    [resetFilters]
  );

  const handleCreateClick = useCallback(() => {
    onCreate?.(activeCategory);
  }, [onCreate, activeCategory]);

  // Dialog action handlers
  const handleCreateCollection = useCallback(
    async (name: string, description = '') =>
      createCollection.mutateAsync({ name, description }),
    [createCollection]
  );

  const handleAddToCollection = useCallback(
    async (collectionId: string) => {
      const targetId = collectionDialog.target?.id;
      if (!targetId) return;
      await addToCollection.mutateAsync({
        collectionId,
        homebrewId: targetId,
      });
    },
    [addToCollection, collectionDialog.target]
  );

  const handleLinkToCampaign = useCallback(
    async (campaignId: string) => {
      const targetId = campaignDialog.target?.id;
      if (!targetId) return;
      await linkToCampaign.mutateAsync({
        homebrewId: targetId,
        campaignId,
      });
    },
    [linkToCampaign, campaignDialog.target]
  );

  const handleLinkToCharacter = useCallback(
    async (characterId: string) => {
      const targetId = characterDialog.target?.id;
      if (!targetId) return;
      await linkToCharacter.mutateAsync({
        homebrewId: targetId,
        characterId,
      });
    },
    [linkToCharacter, characterDialog.target]
  );

  const isCollectionSubmitting =
    createCollection.isPending || addToCollection.isPending;

  // Card/row renderers (extracted to hook)
  const { renderCard, renderRow } = useHomebrewCardRenderer({
    currentUserId,
    starredSet,
    linkedItemIds,
    editableItemIds,
    onView,
    onEdit,
    onDelete,
    onFork,
    onShare: openShareDialog,
    onToggleVisibility: handleToggleVisibility,
    onLinkToCampaign,
    openCampaignDialog,
    openCharacterDialog,
    handleToggleStar,
    openCollectionDialog,
  });

  if (isLoading) {
    return <HomebrewLoadingState />;
  }

  return (
    <div className="space-y-4">
      {/* Category Tabs */}
      <HomebrewCategoryChipTabs
        activeCategory={activeCategory}
        itemCounts={itemCounts}
        onCategoryChange={handleCategoryChange}
      />

      {/* Toolbar */}
      <HomebrewFilterBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder={`Search ${currentConfig.label.toLowerCase()}...`}
        categoryFilters={categoryFilters}
        filterState={filterState}
        onFilterChange={handleFilterChange}
        sortBy={sortBy}
        onSortChange={setSortBy}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
      />

      {/* Create Button + Results Count */}
      <HomebrewToolbarHeader
        Icon={CurrentIcon}
        iconClassName={currentConfig.iconSquare}
        filteredCount={filteredCategoryItems.length}
        categoryLabel={currentConfig.label}
        search={search}
        filterState={filterState}
        showCreateButton={showCreateButton && !!onCreate}
        activeCategory={activeCategory}
        onCreateClick={handleCreateClick}
      />

      {/* Content Display */}
      {filteredCategoryItems.length === 0 ? (
        <HomebrewEmptyStateSection
          categoryItemsCount={itemCounts[activeCategory]}
          categoryLabel={currentConfig.label}
          activeCategory={activeCategory}
          showCreateButton={showCreateButton}
          hasAnyItems={items.length > 0}
          emptyMessage={emptyMessage}
          onCreate={onCreate}
        />
      ) : (
        <HomebrewContentDisplaySection
          viewMode={viewMode}
          filteredItems={filteredCategoryItems}
          groupedItems={groupedDisplayItems}
          orderedGroups={orderedGroups}
          renderCard={renderCard}
          renderRow={renderRow}
        />
      )}

      <HomebrewDialogsSection
        collectionDialogOpen={collectionDialog.open}
        collectionDialogTarget={collectionDialog.target}
        setCollectionDialogOpen={setCollectionDialogOpen}
        collections={collections}
        onCreateCollection={handleCreateCollection}
        onAddToCollection={handleAddToCollection}
        isCollectionSubmitting={isCollectionSubmitting}
        campaignDialogOpen={campaignDialog.open}
        campaignDialogTarget={campaignDialog.target}
        setCampaignDialogOpen={setCampaignDialogOpen}
        campaigns={gmCampaigns}
        onLinkToCampaign={handleLinkToCampaign}
        isCampaignSubmitting={linkToCampaign.isPending}
        characterDialogOpen={characterDialog.open}
        characterDialogTarget={characterDialog.target}
        setCharacterDialogOpen={setCharacterDialogOpen}
        characters={characters}
        onLinkToCharacter={handleLinkToCharacter}
        isCharacterSubmitting={linkToCharacter.isPending}
        shareDialogOpen={shareDialog.open}
        shareDialogTarget={shareDialog.target}
        setShareDialogOpen={setShareDialogOpen}
      />
    </div>
  );
}
