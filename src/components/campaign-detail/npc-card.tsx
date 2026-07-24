// NPC card - expanded character card with linked entities, relationships, and appearances

import { Card, CardContent } from '@/components/ui/card';
import { Collapsible, CollapsibleContent } from '@/components/ui/collapsible';
import { Separator } from '@/components/ui/separator';
import { useTagManager } from '@/hooks/use-tag-manager';
import type {
  CampaignLocation,
  CampaignNPC,
  CampaignOrganization,
  CampaignQuest,
  SessionNote,
} from '@/lib/schemas/campaign';
import {
  QuestAppearancesSection,
  SessionAppearancesSection,
} from './entity-appearance-sections';
import { useEntityCardState, useModalState } from './entity-card-utils';
import { TagInputSection } from './entity-tag-input';
import {
  NPCLinkedEntitiesSection,
  NPCRelationshipsSection,
} from './npc-card-parts';
import {
  NPC_DISPOSITION_OPTIONS,
  NPCBasicInfoSection,
  NPCCardHeader,
  NPCDescriptionFieldsSection,
  NPCFeaturesSection,
  NPCModalsSection,
  NPCNotesSection,
  NPCRoleSection,
  type NPCStatusOption,
} from './npc-card-sections';
import { useNPCCardHandlers } from './use-npc-card-handlers';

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

export function NPCCard({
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
