/**
 * Official Content Browser — main component (shell).
 *
 * Composes the category chip tabs (HomebrewChipTabs), the filter toolbar
 * (HomebrewToolbar), results, cards, and the view/split dialogs. Static
 * config, content building, cards, and the view dialog live in the
 * `official-content-browser-*` siblings.
 */
import { Search } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';

import { GmEmptyState } from '@/components/gm/gm-surface';
import {
  type HomebrewChipTabItem,
  HomebrewChipTabs,
  HomebrewToolbar,
  type HomebrewToolbarSelect,
} from '@/components/homebrew';
import { useCreateHomebrewContent } from '@/features/homebrew/use-homebrew-query';
import type {
  HomebrewContent,
  HomebrewVisibility,
} from '@/lib/schemas/homebrew';

import { HomebrewFormDialog } from './homebrew-form-dialog';
import { CONTENT_TYPE_CONFIG } from './homebrew-list-config';
import { OfficialItemCard } from './official-content-browser-cards';
import { CATEGORY_ORDER } from './official-content-browser-config';
import { buildOfficialContent } from './official-content-browser-data';
import { OfficialViewDialog } from './official-content-browser-dialog';
import {
  GroupedContentGrid,
  ResultsCountSection,
} from './official-content-browser-sections';
import {
  type OfficialContentType,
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
    async (data: { content: unknown; visibility: HomebrewVisibility }) => {
      if (!forkingItem) return;
      const content = data.content as { name: string };
      await createMutation.mutateAsync({
        contentType: forkingItem.type,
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

  const forkContentType = forkingItem?.type;

  const currentConfig = CONTENT_TYPE_CONFIG[activeCategory];
  const CurrentIcon = currentConfig.icon;

  const categoryTabs = useMemo<HomebrewChipTabItem[]>(() => {
    const counts = new Map<OfficialContentType, number>();
    for (const item of allOfficialContent) {
      counts.set(item.type, (counts.get(item.type) ?? 0) + 1);
    }
    return CATEGORY_ORDER.map(type => {
      const config = CONTENT_TYPE_CONFIG[type];
      return {
        value: type,
        label: config.label,
        icon: config.icon,
        tone: config.tone,
        count: counts.get(type) ?? 0,
      };
    });
  }, [allOfficialContent]);

  const handleCategoryTabChange = useCallback(
    (value: string) => handleCategoryChange(value as OfficialContentType),
    [handleCategoryChange]
  );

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

  const toolbarSelects = useMemo<HomebrewToolbarSelect[]>(() => {
    const selects: HomebrewToolbarSelect[] = [];
    if (categoryFilters.tierOptions) {
      selects.push({
        key: 'tier',
        label: 'Tier',
        value: tierFilter,
        options: categoryFilters.tierOptions.map(tier => ({
          value: tier,
          label: tier === 'all' ? 'All Tiers' : `Tier ${tier}`,
        })),
        onChange: setTierFilter,
      });
    }
    if (categoryFilters.roleOptions) {
      selects.push({
        key: 'role',
        label: 'Role',
        value: roleFilter,
        options: categoryFilters.roleOptions.map(role => ({
          value: role,
          label: role === 'all' ? 'All Roles' : role,
        })),
        onChange: setRoleFilter,
      });
    }
    if (categoryFilters.domainOptions) {
      selects.push({
        key: 'domain',
        label: 'Domain',
        value: domainFilter,
        options: categoryFilters.domainOptions.map(domain => ({
          value: domain,
          label: domain === 'all' ? 'All Domains' : domain,
        })),
        onChange: setDomainFilter,
      });
    }
    if (categoryFilters.levelOptions) {
      selects.push({
        key: 'level',
        label: 'Level',
        value: levelFilter,
        options: categoryFilters.levelOptions.map(level => ({
          value: level,
          label: level === 'all' ? 'All Levels' : `Level ${level}`,
        })),
        onChange: setLevelFilter,
      });
    }
    if (categoryFilters.categoryOptions) {
      selects.push({
        key: 'type',
        label: 'Type',
        value: equipmentCategoryFilter,
        options: categoryFilters.categoryOptions.map(category => ({
          value: category,
          label:
            category === 'all'
              ? 'All Types'
              : category === 'Primary Weapon'
                ? 'Primary'
                : category === 'Secondary Weapon'
                  ? 'Secondary'
                  : category,
        })),
        onChange: setEquipmentCategoryFilter,
      });
    }
    return selects;
  }, [
    categoryFilters,
    tierFilter,
    roleFilter,
    domainFilter,
    levelFilter,
    equipmentCategoryFilter,
    setTierFilter,
    setRoleFilter,
    setDomainFilter,
    setLevelFilter,
    setEquipmentCategoryFilter,
  ]);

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
    <div className="space-y-3">
      <HomebrewChipTabs
        items={categoryTabs}
        value={activeCategory}
        onValueChange={handleCategoryTabChange}
      />

      <HomebrewToolbar
        search={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder={`Search ${currentConfig.label.toLowerCase()}...`}
        selects={toolbarSelects}
      />

      <ResultsCountSection
        Icon={CurrentIcon}
        iconColor={currentConfig.color}
        count={filteredCategoryItems.length}
        label={currentConfig.label.toLowerCase()}
        hasActiveFilters={hasActiveFilters}
      />

      {filteredCategoryItems.length === 0 ? (
        <GmEmptyState
          icon={Search}
          title={`No ${currentConfig.label.toLowerCase()} found`}
          description="Try clearing the search or filters."
        />
      ) : (
        <GroupedContentGrid
          orderedGroups={orderedGroups}
          groupedItems={groupedDisplayItems}
          onViewItem={handleView}
          onForkItem={handleFork}
          renderCard={(item, onView, onFork) => (
            <OfficialItemCard
              key={item.id}
              item={item}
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
