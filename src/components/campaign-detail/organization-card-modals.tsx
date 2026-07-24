import type {
  CampaignLocation,
  CampaignNPC,
  CampaignOrganization,
  CampaignQuest,
} from '@/lib/schemas/campaign';
import { DeleteConfirmDialog, type NPCPickerResult } from './entity-card-utils';
import {
  LocationPickerModal,
  NPCPickerModal,
  OrganizationPickerModal,
  QuestPickerModal,
} from './entity-modals';

// Modal keys for OrganizationCard
export const ORG_MODAL_KEYS = [
  'deleteConfirm',
  'keyMembersPicker',
  'allyNpcsPicker',
  'enemyNpcsPicker',
  'allyOrgsPicker',
  'enemyOrgsPicker',
  'locationsPicker',
  'questsPicker',
  'hqPicker',
] as const;
export type OrgModalKey = (typeof ORG_MODAL_KEYS)[number];

interface OrganizationCardModalsProps {
  modals: Record<OrgModalKey, boolean>;
  setModalOpen: (key: OrgModalKey, open: boolean) => void;
  localOrg: CampaignOrganization;
  npcs: CampaignNPC[];
  locations: CampaignLocation[];
  quests: CampaignQuest[];
  otherOrganizations: CampaignOrganization[];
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
  handleAddKeyMember: (result: NPCPickerResult) => void;
  handleAddAllyNpc: (result: NPCPickerResult) => void;
  handleAddEnemyNpc: (result: NPCPickerResult) => void;
  handleAddAllyOrg: (id: string) => void;
  handleAddEnemyOrg: (id: string) => void;
  handleSetHQ: (id: string) => void;
  handleAddLocation: (id: string) => void;
  handleAddQuest: (id: string) => void;
}

export function OrganizationCardModals({
  modals,
  setModalOpen,
  localOrg,
  npcs,
  locations,
  quests,
  otherOrganizations,
  onDelete,
  onCreateNPC,
  onCreateLocation,
  onCreateQuest,
  onCreateOrganization,
  handleAddKeyMember,
  handleAddAllyNpc,
  handleAddEnemyNpc,
  handleAddAllyOrg,
  handleAddEnemyOrg,
  handleSetHQ,
  handleAddLocation,
  handleAddQuest,
}: OrganizationCardModalsProps) {
  return (
    <>
      <DeleteConfirmDialog
        open={modals.deleteConfirm}
        onOpenChange={open => setModalOpen('deleteConfirm', open)}
        entityType="Organization"
        entityName={localOrg.name}
        onDelete={onDelete}
      />

      <NPCPickerModal
        open={modals.keyMembersPicker}
        onOpenChange={open => setModalOpen('keyMembersPicker', open)}
        npcs={npcs}
        locations={[]}
        quests={[]}
        selectedNpcIds={localOrg.keyMemberIds}
        onSelectNPC={handleAddKeyMember}
        onCreateNPC={onCreateNPC}
        title="Add Key Member"
        description="Select an NPC who is a key member of this organization"
        showInvolvementFields={false}
      />

      <NPCPickerModal
        open={modals.allyNpcsPicker}
        onOpenChange={open => setModalOpen('allyNpcsPicker', open)}
        npcs={npcs}
        locations={[]}
        quests={[]}
        selectedNpcIds={localOrg.allyNpcIds}
        onSelectNPC={handleAddAllyNpc}
        onCreateNPC={onCreateNPC}
        title="Add Allied NPC"
        description="Select an NPC who is an ally of this organization"
        showInvolvementFields={false}
      />

      <NPCPickerModal
        open={modals.enemyNpcsPicker}
        onOpenChange={open => setModalOpen('enemyNpcsPicker', open)}
        npcs={npcs}
        locations={[]}
        quests={[]}
        selectedNpcIds={localOrg.enemyNpcIds}
        onSelectNPC={handleAddEnemyNpc}
        onCreateNPC={onCreateNPC}
        title="Add Enemy NPC"
        description="Select an NPC who is an enemy of this organization"
        showInvolvementFields={false}
      />

      <OrganizationPickerModal
        open={modals.allyOrgsPicker}
        onOpenChange={open => setModalOpen('allyOrgsPicker', open)}
        organizations={otherOrganizations}
        selectedOrganizationIds={localOrg.allyOrganizationIds}
        onSelectOrganization={handleAddAllyOrg}
        onCreateOrganization={onCreateOrganization}
        title="Add Allied Organization"
        description="Select an organization that is allied with this one"
      />

      <OrganizationPickerModal
        open={modals.enemyOrgsPicker}
        onOpenChange={open => setModalOpen('enemyOrgsPicker', open)}
        organizations={otherOrganizations}
        selectedOrganizationIds={localOrg.enemyOrganizationIds}
        onSelectOrganization={handleAddEnemyOrg}
        onCreateOrganization={onCreateOrganization}
        title="Add Enemy Organization"
        description="Select an organization that is an enemy of this one"
      />

      <LocationPickerModal
        open={modals.locationsPicker}
        onOpenChange={open => setModalOpen('locationsPicker', open)}
        locations={locations}
        selectedLocationIds={localOrg.locationIds}
        onSelectLocation={handleAddLocation}
        onCreateLocation={onCreateLocation}
        title="Link Location"
        description="Select a location associated with this organization"
      />

      <LocationPickerModal
        open={modals.hqPicker}
        onOpenChange={open => setModalOpen('hqPicker', open)}
        locations={locations}
        selectedLocationIds={
          localOrg.headquartersId ? [localOrg.headquartersId] : []
        }
        onSelectLocation={handleSetHQ}
        onCreateLocation={onCreateLocation}
        title="Set Headquarters"
        description="Select the headquarters location for this organization"
      />

      <QuestPickerModal
        open={modals.questsPicker}
        onOpenChange={open => setModalOpen('questsPicker', open)}
        quests={quests}
        selectedQuestIds={localOrg.questIds}
        onSelectQuest={handleAddQuest}
        onCreateQuest={onCreateQuest}
        title="Link Quest"
        description="Select a quest related to this organization"
      />
    </>
  );
}
