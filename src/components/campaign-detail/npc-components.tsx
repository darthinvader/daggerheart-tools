// NPC components - Enhanced with organization links and ally/enemy relationships

import { Building2, MapPin as Map, Plus, User } from 'lucide-react';
import { useDeferredValue, useMemo, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Collapsible, CollapsibleContent } from '@/components/ui/collapsible';
import { EmptyState } from '@/components/ui/empty-state';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { useTagManager } from '@/hooks/use-tag-manager';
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
import {
  QuestAppearancesSection,
  SessionAppearancesSection,
} from './entity-appearance-sections';
import { useEntityCardState, useModalState } from './entity-card-utils';
import { EntityFilterBanner } from './entity-filter-banner';
import { entityCardDomId, useEntityAddFocus } from './entity-list-utils';
import { RemovableBadge } from './entity-modals';
import {
  NPCRelationshipBadgeList,
  OrgRelationshipBadgeList,
} from './entity-relationship-components';
import { TagInputSection } from './entity-tag-input';
import {
  NPC_DISPOSITION_OPTIONS,
  NPCAlliesSection,
  NPCBasicInfoSection,
  NPCCardHeader,
  NPCDescriptionFieldsSection,
  NPCEnemiesSection,
  NPCFeaturesSection,
  NPCKnownLocationsSection,
  NPCModalsSection,
  NPCNotesSection,
  NPCOrganizationsSection,
  NPCRoleSection,
  type NPCStatusOption,
} from './npc-card-sections';
import { QuickAddDialog } from './quick-add-dialog';
import { useNPCCardHandlers } from './use-npc-card-handlers';
import { useNPCEntityHandlers } from './use-npc-entity-handlers';

// =====================================================================================
// Status Options with Colors
// =====================================================================================

const NPC_STATUS_OPTIONS: NPCStatusOption[] = [
  {
    value: 'active',
    label: 'Active',
    color: 'bg-green-500/20 text-green-700 dark:text-green-400',
  },
  {
    value: 'deceased',
    label: 'Deceased',
    color: 'bg-red-500/20 text-red-700 dark:text-red-400',
  },
  {
    value: 'missing',
    label: 'Missing',
    color: 'bg-yellow-500/20 text-yellow-700 dark:text-yellow-400',
  },
  {
    value: 'retired',
    label: 'Retired',
    color: 'bg-gray-500/20 text-gray-700 dark:text-gray-400',
  },
];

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

// =====================================================================================
// Shared Sub-components
// =====================================================================================

interface LinkedBadgeListProps {
  ids: string[];
  emptyMessage: string;
  icon: React.ReactNode;
  getName: (id: string) => string;
  onRemove: (id: string) => void;
}

function LinkedBadgeList({
  ids,
  emptyMessage,
  icon,
  getName,
  onRemove,
}: LinkedBadgeListProps) {
  if (ids.length === 0) {
    return (
      <span className="text-muted-foreground text-sm">{emptyMessage}</span>
    );
  }
  return ids.map(id => (
    <RemovableBadge key={id} icon={icon} onRemove={() => onRemove(id)}>
      {getName(id)}
    </RemovableBadge>
  ));
}

// =====================================================================================
// Linked Entities Sub-component (orgs + locations)
// =====================================================================================

interface NPCLinkedEntitiesSectionProps {
  orgIds: string[];
  locationIds: string[];
  getOrgName: (id: string) => string;
  getLocationName: (id: string) => string;
  onRemoveOrg: (id: string) => void;
  onRemoveLocation: (id: string) => void;
  onOpenOrgPicker: () => void;
  onOpenLocationPicker: () => void;
}

function NPCLinkedEntitiesSection({
  orgIds,
  locationIds,
  getOrgName,
  getLocationName,
  onRemoveOrg,
  onRemoveLocation,
  onOpenOrgPicker,
  onOpenLocationPicker,
}: NPCLinkedEntitiesSectionProps) {
  return (
    <>
      <NPCOrganizationsSection onOpenPicker={onOpenOrgPicker}>
        <LinkedBadgeList
          ids={orgIds}
          emptyMessage="No organizations linked"
          icon={<Building2 className="h-3 w-3" />}
          getName={getOrgName}
          onRemove={onRemoveOrg}
        />
      </NPCOrganizationsSection>

      <NPCKnownLocationsSection onOpenPicker={onOpenLocationPicker}>
        <LinkedBadgeList
          ids={locationIds}
          emptyMessage="No locations linked"
          icon={<Map className="h-3 w-3" />}
          getName={getLocationName}
          onRemove={onRemoveLocation}
        />
      </NPCKnownLocationsSection>
    </>
  );
}

// =====================================================================================
// Relationships Sub-component (allies + enemies)
// =====================================================================================

interface NPCRelationshipsSectionProps {
  otherNPCs: CampaignNPC[];
  organizations: CampaignOrganization[];
  allyNpcIds: string[];
  enemyNpcIds: string[];
  allyOrgIds: string[];
  enemyOrgIds: string[];
  onToggleAllyNpc: (id: string) => void;
  onToggleEnemyNpc: (id: string) => void;
  onToggleAllyOrg: (id: string) => void;
  onToggleEnemyOrg: (id: string) => void;
  onOpenAllyNPCPicker: () => void;
  onOpenEnemyNPCPicker: () => void;
  onOpenAllyOrgPicker: () => void;
  onOpenEnemyOrgPicker: () => void;
}

function NPCRelationshipsSection({
  otherNPCs,
  organizations,
  allyNpcIds,
  enemyNpcIds,
  allyOrgIds,
  enemyOrgIds,
  onToggleAllyNpc,
  onToggleEnemyNpc,
  onToggleAllyOrg,
  onToggleEnemyOrg,
  onOpenAllyNPCPicker,
  onOpenEnemyNPCPicker,
  onOpenAllyOrgPicker,
  onOpenEnemyOrgPicker,
}: NPCRelationshipsSectionProps) {
  return (
    <>
      {/* Allies Section */}
      <NPCAlliesSection
        alliesNPCContent={
          <NPCRelationshipBadgeList
            label="Allied NPCs"
            npcs={otherNPCs}
            selectedIds={allyNpcIds}
            onToggle={onToggleAllyNpc}
            onAddClick={onOpenAllyNPCPicker}
          />
        }
        alliesOrgContent={
          <OrgRelationshipBadgeList
            label="Allied Organizations"
            organizations={organizations}
            selectedIds={allyOrgIds}
            onToggle={onToggleAllyOrg}
            onAddClick={onOpenAllyOrgPicker}
          />
        }
      />

      {/* Enemies Section */}
      <NPCEnemiesSection
        enemiesNPCContent={
          <NPCRelationshipBadgeList
            label="Enemy NPCs"
            npcs={otherNPCs}
            selectedIds={enemyNpcIds}
            onToggle={onToggleEnemyNpc}
            onAddClick={onOpenEnemyNPCPicker}
            isEnemy
          />
        }
        enemiesOrgContent={
          <OrgRelationshipBadgeList
            label="Enemy Organizations"
            organizations={organizations}
            selectedIds={enemyOrgIds}
            onToggle={onToggleEnemyOrg}
            onAddClick={onOpenEnemyOrgPicker}
            isEnemy
          />
        }
      />
    </>
  );
}

// =====================================================================================
// NPC Card Component
// =====================================================================================

interface NPCCardProps {
  npc: CampaignNPC;
  allNPCs: CampaignNPC[];
  quests: CampaignQuest[];
  sessions: SessionNote[];
  locations: CampaignLocation[];
  organizations: CampaignOrganization[];
  isExpanded: boolean;
  onToggle: () => void;
  onUpdate: (
    updates: Partial<Omit<CampaignNPC, 'id' | 'createdAt' | 'updatedAt'>>
  ) => Promise<void>;
  onDelete: () => void;
  onCreateNPC: (name: string) => Promise<string>;
  onCreateLocation: (
    name: string,
    type: CampaignLocation['type']
  ) => Promise<string>;
  onCreateOrganization: (
    name: string,
    type: CampaignOrganization['type']
  ) => Promise<string>;
  onSaveStart: () => void;
  onPendingChange: () => void;
}

function normalizeNPC(npc: CampaignNPC): CampaignNPC {
  return {
    ...npc,
    titleRole: npc.titleRole ?? '',
    role: npc.role ?? 'neutral',
    backgroundHistory: npc.backgroundHistory ?? '',
    locationIds: npc.locationIds ?? [],
    organizationIds: npc.organizationIds ?? [],
    allyNpcIds: npc.allyNpcIds ?? [],
    enemyNpcIds: npc.enemyNpcIds ?? [],
    allyOrganizationIds: npc.allyOrganizationIds ?? [],
    enemyOrganizationIds: npc.enemyOrganizationIds ?? [],
    features: npc.features ?? [],
    tags: npc.tags ?? [],
    sessionAppearances: npc.sessionAppearances ?? [],
    questAppearances: npc.questAppearances ?? [],
  };
}

// Modal keys for useModalState hook
const NPC_MODAL_KEYS = [
  'deleteConfirm',
  'locationPicker',
  'orgPicker',
  'allyNPCPicker',
  'enemyNPCPicker',
  'allyOrgPicker',
  'enemyOrgPicker',
] as const;
type NPCModalKey = (typeof NPC_MODAL_KEYS)[number];

function NPCCard({
  npc,
  allNPCs,
  quests,
  sessions,
  locations,
  organizations,
  isExpanded,
  onToggle,
  onUpdate,
  onDelete,
  onCreateNPC,
  onCreateLocation,
  onCreateOrganization,
  onSaveStart,
  onPendingChange,
}: NPCCardProps) {
  // Shared state management hook
  const {
    localEntity: localNPC,
    setLocalEntity: setLocalNPC,
    scheduleAutoSave,
    handleTextChange,
    handleBlur,
  } = useEntityCardState({
    entity: npc,
    normalizer: normalizeNPC,
    onUpdate,
    onSaveStart,
    onPendingChange,
  });

  // Modal state management
  const { modals, openModal, closeModal, setModalOpen } =
    useModalState<NPCModalKey>(NPC_MODAL_KEYS);

  // Tag management hook
  const { tagInput, setTagInput, addTag, removeTag } = useTagManager({
    entity: localNPC,
    setEntity: setLocalNPC,
    scheduleAutoSave,
  });

  // Consolidated handlers hook
  const {
    locationHandlers,
    orgHandlers,
    allyNpcHandlers,
    enemyNpcHandlers,
    allyOrgHandlers,
    enemyOrgHandlers,
    handleAddAllyNPC,
    handleAddEnemyNPC,
    handleAddAllyOrg,
    handleAddEnemyOrg,
    handleStatusChange,
    handleRoleChange,
    handleDispositionChange,
    handleAddFeature,
    handleUpdateFeature,
    handleDeleteFeature,
    handleToggleFeatureActive,
    handleResetFeatureUses,
    getLocationName,
    getOrgName,
    otherNPCs,
  } = useNPCCardHandlers({
    localNPC,
    setLocalNPC,
    scheduleAutoSave,
    closeModal,
    allNPCs,
    locations,
    organizations,
  });

  const statusInfo = NPC_STATUS_OPTIONS.find(s => s.value === localNPC.status);
  const dispositionInfo = NPC_DISPOSITION_OPTIONS.find(
    d => d.value === (localNPC.disposition ?? 'neutral')
  );

  // Pre-compute nullable arrays to eliminate branching in JSX
  const orgIds = localNPC.organizationIds ?? [];
  const locationIds = localNPC.locationIds ?? [];
  const allyNpcIds = localNPC.allyNpcIds ?? [];
  const enemyNpcIds = localNPC.enemyNpcIds ?? [];
  const allyOrgIds = localNPC.allyOrganizationIds ?? [];
  const enemyOrgIds = localNPC.enemyOrganizationIds ?? [];
  const features = localNPC.features ?? [];
  const sessionAppearances = localNPC.sessionAppearances ?? [];
  const questAppearances = localNPC.questAppearances ?? [];
  const hasAppearances =
    sessionAppearances.length > 0 || questAppearances.length > 0;

  // Named modal-open callbacks to avoid inline arrow functions in JSX
  const handleOpenDeleteModal = () => openModal('deleteConfirm');
  const handleOpenOrgPicker = () => openModal('orgPicker');
  const handleOpenLocationPicker = () => openModal('locationPicker');
  const handleOpenAllyNPCPicker = () => openModal('allyNPCPicker');
  const handleOpenEnemyNPCPicker = () => openModal('enemyNPCPicker');
  const handleOpenAllyOrgPicker = () => openModal('allyOrgPicker');
  const handleOpenEnemyOrgPicker = () => openModal('enemyOrgPicker');

  return (
    <>
      <Card className="overflow-hidden transition-shadow hover:shadow-md">
        <Collapsible open={isExpanded} onOpenChange={onToggle}>
          <NPCCardHeader
            localNPC={localNPC}
            isExpanded={isExpanded}
            statusInfo={statusInfo}
            dispositionInfo={dispositionInfo}
            onOpenDeleteModal={handleOpenDeleteModal}
          />

          <CollapsibleContent>
            <CardContent className="space-y-6 pt-6">
              <NPCBasicInfoSection
                localNPC={localNPC}
                statusOptions={NPC_STATUS_OPTIONS}
                handleTextChange={handleTextChange}
                handleBlur={handleBlur}
                handleStatusChange={handleStatusChange}
                handleDispositionChange={handleDispositionChange}
              />

              {/* Party Relationship Role */}
              <NPCRoleSection
                localNPC={localNPC}
                handleRoleChange={handleRoleChange}
              />

              <NPCDescriptionFieldsSection
                localNPC={localNPC}
                handleTextChange={handleTextChange}
                handleBlur={handleBlur}
              />

              <Separator />

              <NPCLinkedEntitiesSection
                orgIds={orgIds}
                locationIds={locationIds}
                getOrgName={getOrgName}
                getLocationName={getLocationName}
                onRemoveOrg={orgHandlers.handleRemove}
                onRemoveLocation={locationHandlers.handleRemove}
                onOpenOrgPicker={handleOpenOrgPicker}
                onOpenLocationPicker={handleOpenLocationPicker}
              />

              <Separator />

              <NPCRelationshipsSection
                otherNPCs={otherNPCs}
                organizations={organizations}
                allyNpcIds={allyNpcIds}
                enemyNpcIds={enemyNpcIds}
                allyOrgIds={allyOrgIds}
                enemyOrgIds={enemyOrgIds}
                onToggleAllyNpc={allyNpcHandlers.handleToggle}
                onToggleEnemyNpc={enemyNpcHandlers.handleToggle}
                onToggleAllyOrg={allyOrgHandlers.handleToggle}
                onToggleEnemyOrg={enemyOrgHandlers.handleToggle}
                onOpenAllyNPCPicker={handleOpenAllyNPCPicker}
                onOpenEnemyNPCPicker={handleOpenEnemyNPCPicker}
                onOpenAllyOrgPicker={handleOpenAllyOrgPicker}
                onOpenEnemyOrgPicker={handleOpenEnemyOrgPicker}
              />

              <Separator />

              {/* NPC Features - Trigger/Effect mechanics per Chapter 3 */}
              <NPCFeaturesSection
                features={features}
                onAddFeature={handleAddFeature}
                onUpdateFeature={handleUpdateFeature}
                onDeleteFeature={handleDeleteFeature}
                onToggleFeatureActive={handleToggleFeatureActive}
                onResetFeatureUses={handleResetFeatureUses}
              />

              <Separator />

              {/* Session Appearances (Read-only) */}
              <SessionAppearancesSection
                appearances={sessionAppearances}
                getLocationName={getLocationName}
                quests={quests}
              />

              {/* Quest Appearances (Read-only) */}
              <QuestAppearancesSection
                appearances={questAppearances}
                getLocationName={getLocationName}
                sessions={sessions}
              />

              {hasAppearances && <Separator />}

              {/* Tags */}
              <TagInputSection
                tags={localNPC.tags}
                tagInput={tagInput}
                onInputChange={setTagInput}
                onAdd={addTag}
                onRemove={removeTag}
              />

              <NPCNotesSection
                localNPC={localNPC}
                handleTextChange={handleTextChange}
                handleBlur={handleBlur}
              />
            </CardContent>
          </CollapsibleContent>
        </Collapsible>
      </Card>

      <NPCModalsSection
        modals={modals}
        setModalOpen={setModalOpen}
        localNPC={localNPC}
        locations={locations}
        organizations={organizations}
        otherNPCs={otherNPCs}
        quests={quests}
        onDelete={onDelete}
        locationHandlers={locationHandlers}
        orgHandlers={orgHandlers}
        handleAddAllyNPC={handleAddAllyNPC}
        handleAddEnemyNPC={handleAddEnemyNPC}
        handleAddAllyOrg={handleAddAllyOrg}
        handleAddEnemyOrg={handleAddEnemyOrg}
        onCreateLocation={onCreateLocation}
        onCreateOrganization={onCreateOrganization}
        onCreateNPC={onCreateNPC}
      />
    </>
  );
}
