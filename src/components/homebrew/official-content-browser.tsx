/**
 * Official Content Browser — main component (shell).
 *
 * Composes the category tabs, filter bar, results, cards, and the view/fork
 * dialogs. Static config, content building, cards, and the view dialog live
 * in the `official-content-browser-*` siblings.
 */
import { useCallback, useMemo, useState } from 'react';

import { useCreateHomebrewContent } from '@/features/homebrew/use-homebrew-query';
import type {
  HomebrewContent,
  HomebrewContentType,
} from '@/lib/schemas/homebrew';

import { HomebrewFormDialog } from './homebrew-form-dialog';
import { OfficialItemCard } from './official-content-browser-cards';
import { CATEGORY_ORDER, TYPE_CONFIG } from './official-content-browser-config';
import { buildOfficialContent } from './official-content-browser-data';
import { OfficialViewDialog } from './official-content-browser-dialog';
import {
  CategoryTabsSection,
  ContentEmptyState,
  FilterBarSection,
  GroupedContentGrid,
  ResultsCountSection,
} from './official-content-browser-sections';
import {
  type OfficialItem,
  useOfficialContentFilter,
} from './use-official-content-filter';

export function OfficialContentBrowser() {
  const allOfficialContent = useMemo<OfficialItem[]>(
    () => buildOfficialContent(),
    []
  );

  const {
    activeCategory,
    handleCategoryChange,
    searchQuery,
    setSearchQuery,
    tierFilter,
    setTierFilter,
    roleFilter,
    setRoleFilter,
    domainFilter,
    setDomainFilter,
    levelFilter,
    setLevelFilter,
    equipmentCategoryFilter,
    setEquipmentCategoryFilter,
    categoryFilters,
    filteredCategoryItems,
    groupedDisplayItems,
    orderedGroups,
  } = useOfficialContentFilter({ allItems: allOfficialContent });

  const [viewingItem, setViewingItem] = useState<OfficialItem | null>(null);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [forkingItem, setForkingItem] = useState<OfficialItem | null>(null);
  const [isForkOpen, setIsForkOpen] = useState(false);

  const createMutation = useCreateHomebrewContent();

  const handleView = useCallback((item: OfficialItem) => {
    setViewingItem(item);
    setIsViewOpen(true);
  }, []);
  const handleFork = useCallback((item: OfficialItem) => {
    setForkingItem(item);
    setIsForkOpen(true);
    setIsViewOpen(false);
  }, []);

  const handleViewDialogFork = useCallback(() => {
    if (viewingItem) handleFork(viewingItem);
  }, [viewingItem, handleFork]);

  const handleForkSubmit = useCallback(
    async (data: {
      content: unknown;
      visibility: 'public' | 'private' | 'campaign_only';
    }) => {
      if (!forkingItem) return;
      const homebrewType =
        forkingItem.type === 'all'
          ? 'adversary'
          : (forkingItem.type as HomebrewContentType);
      const content = data.content as { name: string };
      await createMutation.mutateAsync({
        contentType: homebrewType,
        content: data.content as HomebrewContent['content'],
        name: content.name,
        description: '',
        tags: ['forked-from-official'],
        visibility: data.visibility,
        campaignLinks: [],
      });
      setIsForkOpen(false);
      setForkingItem(null);
    },
    [forkingItem, createMutation]
  );

  const forkContentType =
    forkingItem?.type === 'all'
      ? 'adversary'
      : (forkingItem?.type as HomebrewContentType | undefined);

  const currentConfig = TYPE_CONFIG[activeCategory];
  const CurrentIcon = currentConfig.icon;

  const hasActiveFilters = useMemo(
    () =>
      !!searchQuery ||
      tierFilter !== 'all' ||
      roleFilter !== 'all' ||
      domainFilter !== 'all' ||
      levelFilter !== 'all' ||
      equipmentCategoryFilter !== 'all',
    [
      searchQuery,
      tierFilter,
      roleFilter,
      domainFilter,
      levelFilter,
      equipmentCategoryFilter,
    ]
  );

  const resolvedCategoryFilters = useMemo(
    () => ({
      tierOptions:
        'tierOptions' in categoryFilters
          ? categoryFilters.tierOptions
          : undefined,
      roleOptions:
        'roleOptions' in categoryFilters
          ? categoryFilters.roleOptions
          : undefined,
      domainOptions:
        'domainOptions' in categoryFilters
          ? categoryFilters.domainOptions
          : undefined,
      levelOptions:
        'levelOptions' in categoryFilters
          ? categoryFilters.levelOptions
          : undefined,
      categoryOptions:
        'categoryOptions' in categoryFilters
          ? categoryFilters.categoryOptions
          : undefined,
    }),
    [categoryFilters]
  );

  const forkDialogInitialData = useMemo(
    () =>
      forkContentType && forkingItem
        ? ({
            id: '',
            ownerId: '',
            contentType: forkContentType,
            name: forkingItem.name,
            description: forkingItem.description ?? '',
            content: forkingItem.rawData as HomebrewContent['content'],
            visibility: 'private' as const,
            tags: [] as string[],
            campaignLinks: [] as string[],
            forkCount: 0,
            viewCount: 0,
            starCount: 0,
            commentCount: 0,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          } as HomebrewContent)
        : null,
    [forkContentType, forkingItem]
  );

  return (
    <div className="space-y-4">
      <CategoryTabsSection
        categoryOrder={CATEGORY_ORDER}
        allContent={allOfficialContent}
        activeCategory={activeCategory}
        typeConfig={TYPE_CONFIG}
        onCategoryChange={handleCategoryChange}
      />

      <FilterBarSection
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder={`Search ${currentConfig.label.toLowerCase()}...`}
        categoryFilters={resolvedCategoryFilters}
        tierFilter={tierFilter}
        onTierChange={setTierFilter}
        roleFilter={roleFilter}
        onRoleChange={setRoleFilter}
        domainFilter={domainFilter}
        onDomainChange={setDomainFilter}
        levelFilter={levelFilter}
        onLevelChange={setLevelFilter}
        equipmentCategoryFilter={equipmentCategoryFilter}
        onEquipmentCategoryChange={setEquipmentCategoryFilter}
      />

      <ResultsCountSection
        Icon={CurrentIcon}
        iconColor={currentConfig.color}
        count={filteredCategoryItems.length}
        label={currentConfig.label.toLowerCase()}
        hasActiveFilters={hasActiveFilters}
      />

      {filteredCategoryItems.length === 0 ? (
        <ContentEmptyState label={currentConfig.label.toLowerCase()} />
      ) : (
        <GroupedContentGrid
          orderedGroups={orderedGroups}
          groupedItems={groupedDisplayItems}
          config={currentConfig}
          onViewItem={handleView}
          onForkItem={handleFork}
          renderCard={(item, config, onView, onFork) => (
            <OfficialItemCard
              key={item.id}
              item={item}
              config={config}
              onView={onView}
              onFork={onFork}
            />
          )}
        />
      )}

      <OfficialViewDialog
        item={viewingItem}
        open={isViewOpen}
        onOpenChange={setIsViewOpen}
        onFork={handleViewDialogFork}
      />

      {forkContentType && forkDialogInitialData && (
        <HomebrewFormDialog
          open={isForkOpen}
          onOpenChange={setIsForkOpen}
          contentType={forkContentType}
          initialData={forkDialogInitialData}
          onSubmit={handleForkSubmit}
          isSubmitting={createMutation.isPending}
        />
      )}
    </div>
  );
}
