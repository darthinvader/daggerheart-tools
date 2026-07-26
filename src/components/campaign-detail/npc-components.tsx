import { useDeferredValue, useMemo, useState } from 'react';

import type {
  CampaignLocation,
  CampaignNPC,
  CampaignOrganization,
  CampaignQuest,
  SessionNote,
} from '@/lib/schemas/campaign';
import {
  EntityListToolbar,
  type EntityListViewMode,
} from './campaign-studio/entity-list-toolbar';
import { EntitySplitLayout } from './campaign-studio/entity-split-layout';
import { useEntityListExpansion } from './campaign-studio/use-entity-list-expansion';
import { EntityFilterBanner } from './entity-filter-banner';
import { entityCardDomId, useEntityAddFocus } from './entity-list-utils';
import { NPCCard } from './npc-card';
import {
  NpcEmptyState,
  NpcSplitListItem,
  NpcToolbarControls,
} from './npc-list-parts';
import { QuickAddDialog } from './quick-add-dialog';
import { useNPCEntityHandlers } from './use-npc-entity-handlers';

// =====================================================================================
// Types
// =====================================================================================

interface EditableNPCsProps {
  npcs: CampaignNPC[];
  quests: CampaignQuest[];
  sessions: SessionNote[];
  locations: CampaignLocation[];
  organizations: CampaignOrganization[];
  campaignId: string;
  onSaveStart: () => void;
  onPendingChange: () => void;
  onSaveEnd: () => void;
  onNPCsChange: () => void;
  onLocationsChange?: () => void;
  onOrganizationsChange?: () => void;
}

// =====================================================================================
// Main Component
// =====================================================================================

export function EditableNPCs({
  npcs,
  quests,
  sessions,
  locations,
  organizations,
  campaignId,
  onSaveStart,
  onPendingChange,
  onSaveEnd,
  onNPCsChange,
  onLocationsChange,
  onOrganizationsChange,
}: EditableNPCsProps) {
  const [tagFilter, setTagFilter] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const deferredSearchQuery = useDeferredValue(searchQuery);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [viewMode, setViewMode] = useState<EntityListViewMode>(() => {
    if (typeof window === 'undefined') return 'list';
    try {
      return localStorage.getItem(`campaign-studio:npc-view:${campaignId}`) ===
        'split'
        ? 'split'
        : 'list';
    } catch {
      return 'list';
    }
  });

  const handleViewModeChange = (mode: EntityListViewMode) => {
    setViewMode(mode);
    try {
      localStorage.setItem(`campaign-studio:npc-view:${campaignId}`, mode);
    } catch {
      /* ignore */
    }
  };

  // Entity CRUD handlers (extracted hook)
  const {
    handleAddNPC,
    handleUpdateNPC,
    handleDeleteNPC,
    handleCreateLocation,
    handleCreateOrganization,
    handleCreateNPCWithName,
  } = useNPCEntityHandlers({
    campaignId,
    onSaveStart,
    onSaveEnd,
    onNPCsChange,
    onLocationsChange,
    onOrganizationsChange,
  });

  const focusAfterAdd = useEntityAddFocus('npc');

  const clearFilters = () => {
    setSearchQuery('');
    setTagFilter(null);
  };

  const allTags = useMemo(
    () => [...new Set(npcs.flatMap(npc => npc.tags))].sort(),
    [npcs]
  );

  const filteredNPCs = useMemo(
    () =>
      npcs
        .filter(npc => (tagFilter ? npc.tags.includes(tagFilter) : true))
        .filter(npc => {
          const query = deferredSearchQuery.trim().toLowerCase();
          if (!query) return true;
          return [npc.name, npc.titleRole, npc.faction, npc.tags.join(' ')]
            .join(' ')
            .toLowerCase()
            .includes(query);
        }),
    [npcs, tagFilter, deferredSearchQuery]
  );

  const sortedNPCs = useMemo(
    () => [...filteredNPCs].sort((a, b) => a.name.localeCompare(b.name)),
    [filteredNPCs]
  );

  const sortedIds = useMemo(() => sortedNPCs.map(npc => npc.id), [sortedNPCs]);

  const {
    isExpanded,
    toggle,
    expandAll,
    collapseAll,
    expandOnly,
    expandIncluding,
    expandedCount,
  } = useEntityListExpansion(sortedIds);

  const selectedSplitId =
    viewMode === 'split'
      ? (sortedNPCs.find(npc => isExpanded(npc.id))?.id ?? null)
      : null;

  const handleConfirmAdd = async (name: string) => {
    const created = await handleAddNPC(name);
    if (created) {
      focusAfterAdd(created.id, { expand: expandIncluding, clearFilters });
    }
  };

  const renderNpcCard = (npc: CampaignNPC, forceExpanded?: boolean) => (
    <div key={npc.id} id={entityCardDomId('npc', npc.id)}>
      <NPCCard
        npc={npc}
        allNPCs={npcs}
        quests={quests}
        sessions={sessions}
        locations={locations}
        organizations={organizations}
        isExpanded={forceExpanded ?? isExpanded(npc.id)}
        onToggle={() =>
          viewMode === 'split' ? expandOnly(npc.id) : toggle(npc.id)
        }
        onUpdate={updates => handleUpdateNPC(npc.id, updates)}
        onDelete={() => handleDeleteNPC(npc.id)}
        onCreateNPC={handleCreateNPCWithName}
        onCreateLocation={handleCreateLocation}
        onCreateOrganization={handleCreateOrganization}
        onSaveStart={onSaveStart}
        onPendingChange={onPendingChange}
      />
    </div>
  );

  return (
    <div className="space-y-4">
      <EntityListToolbar
        totalCount={npcs.length}
        visibleCount={sortedNPCs.length}
        expandedCount={expandedCount}
        onExpandAll={expandAll}
        onCollapseAll={collapseAll}
        viewMode={viewMode}
        onViewModeChange={handleViewModeChange}
        showSplitToggle
      >
        <NpcToolbarControls
          searchQuery={searchQuery}
          onSearchQueryChange={setSearchQuery}
          tagFilter={tagFilter}
          onTagFilterChange={setTagFilter}
          allTags={allTags}
          onOpenAddDialog={() => setAddDialogOpen(true)}
        />
      </EntityListToolbar>

      <EntityFilterBanner
        hiddenCount={npcs.length - sortedNPCs.length}
        onClear={clearFilters}
      />

      {npcs.length === 0 ? (
        <NpcEmptyState
          kind="no-characters"
          onAdd={() => setAddDialogOpen(true)}
          onClearFilters={clearFilters}
        />
      ) : sortedNPCs.length === 0 ? (
        <NpcEmptyState
          kind="no-matches"
          onAdd={() => setAddDialogOpen(true)}
          onClearFilters={clearFilters}
        />
      ) : (
        <EntitySplitLayout
          viewMode={viewMode}
          list={
            viewMode === 'split'
              ? sortedNPCs.map(npc => (
                  <NpcSplitListItem
                    key={npc.id}
                    npc={npc}
                    selected={selectedSplitId === npc.id}
                    onSelect={() => expandOnly(npc.id)}
                  />
                ))
              : sortedNPCs.map(npc => renderNpcCard(npc))
          }
          detail={
            selectedSplitId
              ? renderNpcCard(
                  sortedNPCs.find(n => n.id === selectedSplitId)!,
                  true
                )
              : null
          }
        />
      )}

      <QuickAddDialog
        open={addDialogOpen}
        onOpenChange={setAddDialogOpen}
        title="Add New Character"
        label="Add Character"
        fieldLabel="Character name"
        placeholder="e.g. Captain Aldric"
        defaultName="New Character"
        description="Create an NPC, ally, villain, or other character for your campaign."
        onConfirm={handleConfirmAdd}
      />
    </div>
  );
}
