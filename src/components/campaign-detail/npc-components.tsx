// NPC components - Enhanced with organization links and ally/enemy relationships

import { Plus, User } from 'lucide-react';
import { useDeferredValue, useMemo, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type {
  CampaignLocation,
  CampaignNPC,
  CampaignOrganization,
  CampaignQuest,
  SessionNote,
} from '@/lib/schemas/campaign';
import { cn } from '@/lib/utils';
import {
  EntityListToolbar,
  type EntityListViewMode,
} from './campaign-studio/entity-list-toolbar';
import { EntitySplitLayout } from './campaign-studio/entity-split-layout';
import { useEntityListExpansion } from './campaign-studio/use-entity-list-expansion';
import { EntityFilterBanner } from './entity-filter-banner';
import { entityCardDomId, useEntityAddFocus } from './entity-list-utils';
import { NPCCard } from './npc-card';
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
        <Button onClick={() => setAddDialogOpen(true)} size="sm">
          <Plus className="mr-2 h-4 w-4" />
          Add Character
        </Button>
        <div className="relative min-w-[12rem] flex-1 sm:max-w-xs">
          <Input
            value={searchQuery}
            onChange={event => setSearchQuery(event.target.value)}
            placeholder="Search characters..."
            className="pr-8 pl-9"
          />
          <User className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="text-muted-foreground hover:text-foreground absolute top-1/2 right-2 h-4 w-4 -translate-y-1/2"
            >
              ×
            </button>
          )}
        </div>
        {allTags.length > 0 && (
          <Select
            value={tagFilter ?? 'all'}
            onValueChange={v => setTagFilter(v === 'all' ? null : v)}
          >
            <SelectTrigger className="w-full sm:w-40">
              <SelectValue placeholder="Filter by tag" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Tags</SelectItem>
              {allTags.map(tag => (
                <SelectItem key={tag} value={tag}>
                  {tag}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </EntityListToolbar>

      <EntityFilterBanner
        hiddenCount={npcs.length - sortedNPCs.length}
        onClear={clearFilters}
      />

      {npcs.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-12">
            <EmptyState
              icon={User}
              title="No characters created yet"
              description="Add the NPCs your players will encounter — allies, villains, shopkeepers, quest givers, and more. Each character needs a name, description, and motive to bring them to life."
              action={{
                label: 'Add First Character',
                onClick: () => setAddDialogOpen(true),
                variant: 'outline',
              }}
            />
          </CardContent>
        </Card>
      ) : sortedNPCs.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-12">
            <EmptyState
              icon={User}
              title="No characters found"
              description="Try adjusting your search or filters to find what you're looking for."
              action={{
                label: 'Clear Filters',
                onClick: () => {
                  setSearchQuery('');
                  setTagFilter(null);
                },
                variant: 'outline',
              }}
            />
          </CardContent>
        </Card>
      ) : (
        <EntitySplitLayout
          viewMode={viewMode}
          list={
            viewMode === 'split'
              ? sortedNPCs.map(npc => (
                  <button
                    key={npc.id}
                    type="button"
                    onClick={() => expandOnly(npc.id)}
                    className={cn(
                      'hover:bg-muted/60 flex w-full flex-col rounded-lg px-2.5 py-2 text-left transition-colors',
                      selectedSplitId === npc.id &&
                        'bg-primary/10 ring-primary/30 ring-1'
                    )}
                  >
                    <span className="truncate text-sm font-medium">
                      {npc.name}
                    </span>
                    {npc.titleRole ? (
                      <span className="text-muted-foreground truncate text-[11px]">
                        {npc.titleRole}
                      </span>
                    ) : null}
                  </button>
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
