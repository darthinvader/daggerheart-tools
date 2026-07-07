/**
 * Quest card sections — modals.
 *
 * Delete-confirm dialog and the NPC / location / organization picker modals,
 * wired to the quest card's handlers.
 */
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
} from './entity-modals';

interface QuestModalsSectionProps {
  modals: {
    deleteConfirm: boolean;
    npcPicker: boolean;
    locationPicker: boolean;
    orgPicker: boolean;
  };
  setModalOpen: (
    key: 'deleteConfirm' | 'npcPicker' | 'locationPicker' | 'orgPicker',
    open: boolean
  ) => void;
  quest: CampaignQuest;
  npcs: CampaignNPC[];
  locations: CampaignLocation[];
  organizations: CampaignOrganization[];
  onDelete: () => void;
  onAddNPC: (result: NPCPickerResult) => void;
  onAddLocation: (id: string) => void;
  onAddOrganization: (id: string) => void;
  onCreateNPC: (name: string) => Promise<string>;
  onCreateLocation: (
    name: string,
    type: CampaignLocation['type']
  ) => Promise<string>;
  onCreateOrganization: (
    name: string,
    type: CampaignOrganization['type']
  ) => Promise<string>;
}

export function QuestModalsSection({
  modals,
  setModalOpen,
  quest,
  npcs,
  locations,
  organizations,
  onDelete,
  onAddNPC,
  onAddLocation,
  onAddOrganization,
  onCreateNPC,
  onCreateLocation,
  onCreateOrganization,
}: QuestModalsSectionProps) {
  return (
    <>
      <DeleteConfirmDialog
        open={modals.deleteConfirm}
        onOpenChange={open => setModalOpen('deleteConfirm', open)}
        entityType="Quest"
        entityName={quest.title}
        onDelete={onDelete}
      />

      <NPCPickerModal
        open={modals.npcPicker}
        onOpenChange={open => setModalOpen('npcPicker', open)}
        npcs={npcs}
        locations={locations}
        quests={[]}
        selectedNpcIds={quest.npcsInvolved.map(inv => inv.npcId)}
        onSelectNPC={onAddNPC}
        onCreateNPC={onCreateNPC}
        title="Add NPC to Quest"
        description="Select an NPC involved in this quest"
        showInvolvementFields={true}
      />

      <LocationPickerModal
        open={modals.locationPicker}
        onOpenChange={open => setModalOpen('locationPicker', open)}
        locations={locations}
        selectedLocationIds={quest.locationIds ?? []}
        onSelectLocation={onAddLocation}
        onCreateLocation={onCreateLocation}
        title="Link Location to Quest"
        description="Select a location related to this quest"
      />

      <OrganizationPickerModal
        open={modals.orgPicker}
        onOpenChange={open => setModalOpen('orgPicker', open)}
        organizations={organizations}
        selectedOrganizationIds={quest.organizationIds ?? []}
        onSelectOrganization={onAddOrganization}
        onCreateOrganization={onCreateOrganization}
        title="Link Organization to Quest"
        description="Select an organization involved in this quest"
      />
    </>
  );
}
