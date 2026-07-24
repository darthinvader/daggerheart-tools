import type { Dispatch, SetStateAction } from 'react';
import { useCallback } from 'react';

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
  useEntityCardState,
  useEntityIdListHandlers,
  useModalState,
  useSelectChangeHandler,
} from './entity-card-utils';
import { TagInputSection } from './entity-tag-input';
import {
  QuestBasicInfoSection,
  QuestCardHeader,
  QuestLocationsSection,
  QuestModalsSection,
  QuestNotesSection,
  QuestNPCsSection,
  QuestObjectivesSection,
  QuestOrganizationsSection,
  QuestRewardsSection,
  QuestSessionAppearancesSection,
  QuestStorySection,
} from './quest-card-sections';
import { QuestNPCInvolvementEditorModal } from './quest-npc-involvement-editor';
import { useQuestCardInputHandlers } from './use-quest-card-input-handlers';

interface QuestCardProps {
  quest: CampaignQuest;
  npcs: CampaignNPC[];
  locations: CampaignLocation[];
  sessions: SessionNote[];
  organizations: CampaignOrganization[];
  isExpanded: boolean;
  onToggle: () => void;
  onUpdate: (
    updates: Partial<Omit<CampaignQuest, 'id' | 'createdAt' | 'updatedAt'>>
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

function normalizeQuest(quest: CampaignQuest): CampaignQuest {
  return {
    ...quest,
    objectives: quest.objectives ?? [],
    rewards: Array.isArray(quest.rewards)
      ? quest.rewards
      : quest.rewards
        ? [quest.rewards]
        : [],
    npcsInvolved: quest.npcsInvolved ?? [],
    charactersInvolved: quest.charactersInvolved ?? [],
    locationIds: quest.locationIds ?? [],
    organizationIds: quest.organizationIds ?? [],
    sessionIds: quest.sessionIds ?? [],
    relatedNpcs: quest.relatedNpcs ?? [],
    relatedNpcsCustom: quest.relatedNpcsCustom ?? [],
    relatedLocations: quest.relatedLocations ?? [],
    relatedLocationsCustom: quest.relatedLocationsCustom ?? [],
    sessionAppearances: quest.sessionAppearances ?? [],
    tags: quest.tags ?? [],
  } as CampaignQuest;
}

// Modal keys for QuestCard
const QUEST_MODAL_KEYS = [
  'deleteConfirm',
  'npcPicker',
  'locationPicker',
  'orgPicker',
] as const;
type QuestModalKey = (typeof QUEST_MODAL_KEYS)[number];

/** Consolidates entity ID list handlers and select change handlers for QuestCard. */
function useQuestCardFieldHandlers(
  setLocalQuest: Dispatch<SetStateAction<CampaignQuest>>,
  scheduleAutoSave: (data: CampaignQuest) => void
) {
  const handlerContext = {
    setLocalEntity: setLocalQuest,
    scheduleAutoSave,
  };
  const locationHandlers = useEntityIdListHandlers(
    'locationIds',
    handlerContext
  );
  const orgHandlers = useEntityIdListHandlers(
    'organizationIds',
    handlerContext
  );

  const handleTypeChange = useSelectChangeHandler<CampaignQuest, 'type'>(
    'type',
    handlerContext
  );
  const handleStatusChange = useSelectChangeHandler<CampaignQuest, 'status'>(
    'status',
    handlerContext
  );
  const handlePriorityChange = useSelectChangeHandler<
    CampaignQuest,
    'priority'
  >('priority', handlerContext);

  return {
    locationHandlers,
    orgHandlers,
    handleTypeChange,
    handleStatusChange,
    handlePriorityChange,
  };
}

export function QuestCard({
  quest,
  npcs,
  locations,
  sessions,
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
}: QuestCardProps) {
  // Shared state management hook
  const {
    localEntity: localQuest,
    setLocalEntity: setLocalQuest,
    scheduleAutoSave,
    handleTextChange,
    handleBlur,
  } = useEntityCardState({
    entity: quest,
    normalizer: normalizeQuest,
    onUpdate,
    onSaveStart,
    onPendingChange,
  });

  // Modal state management
  const { modals, openModal, setModalOpen } =
    useModalState<QuestModalKey>(QUEST_MODAL_KEYS);

  // Tag management hook
  const { tagInput, setTagInput, addTag, removeTag } = useTagManager({
    entity: localQuest,
    setEntity: setLocalQuest,
    scheduleAutoSave,
  });

  // Field handlers (ID lists + select fields)
  const {
    locationHandlers,
    orgHandlers,
    handleTypeChange,
    handleStatusChange,
    handlePriorityChange,
  } = useQuestCardFieldHandlers(setLocalQuest, scheduleAutoSave);

  // Input state and handlers (extracted hook)
  const {
    newObjective,
    setNewObjective,
    addObjective,
    toggleObjective,
    removeObjective,
    newReward,
    setNewReward,
    handleAddReward,
    handleRemoveReward,
    rewards,
    editingNPCInvolvement,
    setEditingNPCInvolvement,
    handleAddNPC,
    handleRemoveNPC,
    handleUpdateNPCInvolvement,
  } = useQuestCardInputHandlers({
    localQuest,
    setLocalQuest,
    scheduleAutoSave,
  });

  // Named callbacks
  const getNpcName = (id: string) =>
    npcs.find(n => n.id === id)?.name ?? 'Unknown';

  const handleCloseNPCEditor = useCallback(
    (open: boolean) => {
      if (!open) setEditingNPCInvolvement(null);
    },
    [setEditingNPCInvolvement]
  );

  const completedCount = localQuest.objectives.filter(
    obj => obj.completed
  ).length;
  const totalCount = localQuest.objectives.length;

  return (
    <>
      <Card className="overflow-hidden transition-shadow hover:shadow-md">
        <Collapsible open={isExpanded} onOpenChange={onToggle}>
          <QuestCardHeader
            quest={localQuest}
            isExpanded={isExpanded}
            completedCount={completedCount}
            totalCount={totalCount}
            onOpenDeleteModal={() => openModal('deleteConfirm')}
          />

          <CollapsibleContent>
            <CardContent className="space-y-6 pt-6">
              <QuestBasicInfoSection
                quest={localQuest}
                onTextChange={handleTextChange}
                onBlur={handleBlur}
                onTypeChange={handleTypeChange}
                onStatusChange={handleStatusChange}
                onPriorityChange={handlePriorityChange}
              />

              <Separator />

              <QuestObjectivesSection
                objectives={localQuest.objectives}
                completedCount={completedCount}
                totalCount={totalCount}
                newObjective={newObjective}
                onNewObjectiveChange={setNewObjective}
                onAddObjective={addObjective}
                onToggleObjective={toggleObjective}
                onRemoveObjective={removeObjective}
              />

              <QuestRewardsSection
                rewards={rewards}
                newReward={newReward}
                onNewRewardChange={setNewReward}
                onAddReward={handleAddReward}
                onRemoveReward={handleRemoveReward}
              />

              <Separator />

              <QuestNPCsSection
                npcsInvolved={localQuest.npcsInvolved}
                npcs={npcs}
                onOpenNpcPicker={() => openModal('npcPicker')}
                onEditNPC={setEditingNPCInvolvement}
                onRemoveNPC={handleRemoveNPC}
              />

              <QuestLocationsSection
                locationIds={localQuest.locationIds ?? []}
                locations={locations}
                onAddLocation={() => openModal('locationPicker')}
                onRemoveLocation={locationHandlers.handleRemove}
              />

              <QuestOrganizationsSection
                organizationIds={localQuest.organizationIds ?? []}
                organizations={organizations}
                onAddOrganization={() => openModal('orgPicker')}
                onRemoveOrganization={orgHandlers.handleRemove}
              />

              <Separator />

              <QuestStorySection
                foreshadowing={localQuest.foreshadowing}
                consequences={localQuest.consequences}
                onTextChange={handleTextChange}
                onBlur={handleBlur}
              />

              <QuestSessionAppearancesSection
                sessionAppearances={localQuest.sessionAppearances ?? []}
                sessions={sessions}
                npcs={npcs}
                locations={locations}
              />

              <Separator />

              <TagInputSection
                tags={localQuest.tags}
                tagInput={tagInput}
                onInputChange={setTagInput}
                onAdd={addTag}
                onRemove={removeTag}
              />

              <QuestNotesSection
                notes={localQuest.notes}
                onTextChange={
                  handleTextChange as (field: string, value: string) => void
                }
                onBlur={handleBlur}
              />
            </CardContent>
          </CollapsibleContent>
        </Collapsible>
      </Card>

      <QuestModalsSection
        modals={modals}
        setModalOpen={setModalOpen}
        quest={localQuest}
        npcs={npcs}
        locations={locations}
        organizations={organizations}
        onDelete={onDelete}
        onAddNPC={handleAddNPC}
        onAddLocation={locationHandlers.handleAdd}
        onAddOrganization={orgHandlers.handleAdd}
        onCreateNPC={onCreateNPC}
        onCreateLocation={onCreateLocation}
        onCreateOrganization={onCreateOrganization}
      />

      {editingNPCInvolvement && (
        <QuestNPCInvolvementEditorModal
          open={!!editingNPCInvolvement}
          onOpenChange={handleCloseNPCEditor}
          involvement={editingNPCInvolvement}
          npcName={getNpcName(editingNPCInvolvement.npcId)}
          locations={locations}
          sessions={sessions}
          onSave={handleUpdateNPCInvolvement}
        />
      )}
    </>
  );
}
