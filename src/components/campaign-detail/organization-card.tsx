import {
  Building2,
  Crown,
  Eye,
  Flag,
  Key,
  Shield,
  Swords,
  Users,
} from 'lucide-react';

import { Card, CardContent } from '@/components/ui/card';
import { Collapsible, CollapsibleContent } from '@/components/ui/collapsible';
import { Separator } from '@/components/ui/separator';
import { useTagManager } from '@/hooks/use-tag-manager';
import type {
  CampaignLocation,
  CampaignNPC,
  CampaignOrganization,
  CampaignQuest,
} from '@/lib/schemas/campaign';
import { useEntityCardState, useModalState } from './entity-card-utils';
import {
  ORG_MODAL_KEYS,
  OrganizationCardModals,
  type OrgModalKey,
} from './organization-card-modals';
import {
  OrganizationBasicInfoSection,
  OrganizationCardHeader,
  OrganizationHeadquartersSection,
  OrganizationLocationsQuestsSection,
  OrganizationMembersSection,
  OrganizationNotesSection,
  OrganizationRelationshipsSection,
  OrganizationSessionAppearancesSection,
  type OrganizationTypeOption,
} from './organization-card-sections';
import { useOrganizationCardHandlers } from './use-organization-card-handlers';

export const ORGANIZATION_TYPE_OPTIONS: OrganizationTypeOption[] = [
  {
    value: 'guild',
    label: 'Guild',
    Icon: Building2,
    color: 'bg-blue-500/20 text-blue-600 dark:text-blue-400',
  },
  {
    value: 'faction',
    label: 'Faction',
    Icon: Flag,
    color: 'bg-red-500/20 text-red-600 dark:text-red-400',
  },
  {
    value: 'government',
    label: 'Government',
    Icon: Crown,
    color: 'bg-purple-500/20 text-purple-600 dark:text-purple-400',
  },
  {
    value: 'religious',
    label: 'Religious',
    Icon: Eye,
    color: 'bg-amber-500/20 text-amber-600 dark:text-amber-400',
  },
  {
    value: 'criminal',
    label: 'Criminal',
    Icon: Swords,
    color: 'bg-slate-500/20 text-slate-600 dark:text-slate-400',
  },
  {
    value: 'mercenary',
    label: 'Mercenary',
    Icon: Shield,
    color: 'bg-orange-500/20 text-orange-600 dark:text-orange-400',
  },
  {
    value: 'merchant',
    label: 'Merchant',
    Icon: Building2,
    color: 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400',
  },
  {
    value: 'secret',
    label: 'Secret Society',
    Icon: Key,
    color: 'bg-indigo-500/20 text-indigo-600 dark:text-indigo-400',
  },
  {
    value: 'other',
    label: 'Other',
    Icon: Users,
    color: 'bg-gray-500/20 text-gray-600 dark:text-gray-400',
  },
];

interface OrganizationCardProps {
  organization: CampaignOrganization;
  npcs: CampaignNPC[];
  locations: CampaignLocation[];
  quests: CampaignQuest[];
  otherOrganizations: CampaignOrganization[];
  isExpanded: boolean;
  onToggle: () => void;
  onUpdate: (
    updates: Partial<
      Omit<CampaignOrganization, 'id' | 'createdAt' | 'updatedAt'>
    >
  ) => Promise<void>;
  onDelete: () => void;
  onCreateNPC: (name: string) => Promise<string>;
  onCreateLocation: (
    name: string,
    type: CampaignLocation['type']
  ) => Promise<string>;
  onCreateQuest: (
    title: string,
    type: CampaignQuest['type']
  ) => Promise<string>;
  onCreateOrganization: (
    name: string,
    type: CampaignOrganization['type']
  ) => Promise<string>;
  onSaveStart: () => void;
  onPendingChange: () => void;
}

function normalizeOrganization(
  org: CampaignOrganization
): CampaignOrganization {
  return {
    ...org,
    keyMemberIds: org.keyMemberIds ?? [],
    allyNpcIds: org.allyNpcIds ?? [],
    enemyNpcIds: org.enemyNpcIds ?? [],
    allyOrganizationIds: org.allyOrganizationIds ?? [],
    enemyOrganizationIds: org.enemyOrganizationIds ?? [],
    questIds: org.questIds ?? [],
    locationIds: org.locationIds ?? [],
    sessionIds: org.sessionIds ?? [],
    tags: org.tags ?? [],
  } as CampaignOrganization;
}

export function OrganizationCard({
  organization,
  npcs,
  locations,
  quests,
  otherOrganizations,
  isExpanded,
  onToggle,
  onUpdate,
  onDelete,
  onCreateNPC,
  onCreateLocation,
  onCreateQuest,
  onCreateOrganization,
  onSaveStart,
  onPendingChange,
}: OrganizationCardProps) {
  // Shared state management hook
  const {
    localEntity: localOrg,
    setLocalEntity: setLocalOrg,
    scheduleAutoSave,
    handleTextChange,
    handleBlur,
  } = useEntityCardState({
    entity: organization,
    normalizer: normalizeOrganization,
    onUpdate,
    onSaveStart,
    onPendingChange,
  });

  // Modal state management
  const { modals, openModal, closeModal, setModalOpen } =
    useModalState<OrgModalKey>(ORG_MODAL_KEYS);

  // Tag management hook
  const { tagInput, setTagInput, addTag, removeTag } = useTagManager({
    entity: localOrg,
    setEntity: setLocalOrg,
    scheduleAutoSave,
  });

  // Consolidated handlers hook
  const {
    keyMemberHandlers,
    allyNpcHandlers,
    enemyNpcHandlers,
    allyOrgHandlers,
    enemyOrgHandlers,
    locationHandlers,
    questHandlers,
    handleAddKeyMember,
    handleAddAllyNpc,
    handleAddEnemyNpc,
    handleAddAllyOrg,
    handleAddEnemyOrg,
    handleTypeChange,
    handleSetHQ,
    handleClearHQ,
    getNpcName,
    getLocationName,
    getQuestTitle,
    getOrgName,
  } = useOrganizationCardHandlers({
    localOrg,
    setLocalOrg,
    scheduleAutoSave,
    closeModal,
    npcs,
    locations,
    quests,
    otherOrganizations,
  });

  // Named callbacks for opening modals
  const handleOpenDeleteModal = () => openModal('deleteConfirm');
  const handleOpenKeyMembersPicker = () => openModal('keyMembersPicker');
  const handleOpenHQPicker = () => openModal('hqPicker');
  const handleOpenLocationsPicker = () => openModal('locationsPicker');
  const handleOpenQuestsPicker = () => openModal('questsPicker');
  const handleOpenAllyNpcsPicker = () => openModal('allyNpcsPicker');
  const handleOpenEnemyNpcsPicker = () => openModal('enemyNpcsPicker');
  const handleOpenAllyOrgsPicker = () => openModal('allyOrgsPicker');
  const handleOpenEnemyOrgsPicker = () => openModal('enemyOrgsPicker');

  const typeInfo = ORGANIZATION_TYPE_OPTIONS.find(
    t => t.value === localOrg.type
  );

  return (
    <>
      <Card className="overflow-hidden transition-shadow hover:shadow-md">
        <Collapsible open={isExpanded} onOpenChange={onToggle}>
          <OrganizationCardHeader
            localOrg={localOrg}
            isExpanded={isExpanded}
            typeInfo={typeInfo}
            onOpenDeleteModal={handleOpenDeleteModal}
          />

          <CollapsibleContent>
            <CardContent className="space-y-6 pt-6">
              <OrganizationBasicInfoSection
                localOrg={localOrg}
                typeOptions={ORGANIZATION_TYPE_OPTIONS}
                handleTextChange={handleTextChange}
                handleBlur={handleBlur}
                handleTypeChange={handleTypeChange}
              />

              <Separator />

              <OrganizationMembersSection
                keyMemberIds={localOrg.keyMemberIds}
                getNpcName={getNpcName}
                onOpenKeyMembersPicker={handleOpenKeyMembersPicker}
                onRemoveKeyMember={keyMemberHandlers.handleRemove}
              />

              <OrganizationHeadquartersSection
                headquartersId={localOrg.headquartersId}
                getLocationName={getLocationName}
                onOpenHQPicker={handleOpenHQPicker}
                onClearHQ={handleClearHQ}
              />

              <OrganizationLocationsQuestsSection
                locationIds={localOrg.locationIds}
                questIds={localOrg.questIds}
                getLocationName={getLocationName}
                getQuestTitle={getQuestTitle}
                onOpenLocationsPicker={handleOpenLocationsPicker}
                onOpenQuestsPicker={handleOpenQuestsPicker}
                onRemoveLocation={locationHandlers.handleRemove}
                onRemoveQuest={questHandlers.handleRemove}
              />

              <Separator />

              <OrganizationRelationshipsSection
                allyNpcIds={localOrg.allyNpcIds}
                enemyNpcIds={localOrg.enemyNpcIds}
                allyOrganizationIds={localOrg.allyOrganizationIds}
                enemyOrganizationIds={localOrg.enemyOrganizationIds}
                getNpcName={getNpcName}
                getOrgName={getOrgName}
                onOpenAllyNpcsPicker={handleOpenAllyNpcsPicker}
                onOpenEnemyNpcsPicker={handleOpenEnemyNpcsPicker}
                onOpenAllyOrgsPicker={handleOpenAllyOrgsPicker}
                onOpenEnemyOrgsPicker={handleOpenEnemyOrgsPicker}
                onRemoveAllyNpc={allyNpcHandlers.handleRemove}
                onRemoveEnemyNpc={enemyNpcHandlers.handleRemove}
                onRemoveAllyOrg={allyOrgHandlers.handleRemove}
                onRemoveEnemyOrg={enemyOrgHandlers.handleRemove}
              />

              <OrganizationSessionAppearancesSection
                sessionIds={localOrg.sessionIds ?? []}
              />

              <Separator />

              <OrganizationNotesSection
                localOrg={localOrg}
                tags={localOrg.tags}
                tagInput={tagInput}
                onTagInputChange={setTagInput}
                onAddTag={addTag}
                onRemoveTag={removeTag}
                handleTextChange={handleTextChange}
                handleBlur={handleBlur}
              />
            </CardContent>
          </CollapsibleContent>
        </Collapsible>
      </Card>

      <OrganizationCardModals
        modals={modals}
        setModalOpen={setModalOpen}
        localOrg={localOrg}
        npcs={npcs}
        locations={locations}
        quests={quests}
        otherOrganizations={otherOrganizations}
        onDelete={onDelete}
        onCreateNPC={onCreateNPC}
        onCreateLocation={onCreateLocation}
        onCreateQuest={onCreateQuest}
        onCreateOrganization={onCreateOrganization}
        handleAddKeyMember={handleAddKeyMember}
        handleAddAllyNpc={handleAddAllyNpc}
        handleAddEnemyNpc={handleAddEnemyNpc}
        handleAddAllyOrg={handleAddAllyOrg}
        handleAddEnemyOrg={handleAddEnemyOrg}
        handleSetHQ={handleSetHQ}
        handleAddLocation={locationHandlers.handleAdd}
        handleAddQuest={questHandlers.handleAdd}
      />
    </>
  );
}
