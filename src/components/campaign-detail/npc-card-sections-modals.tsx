/**
 * NPC card sections — modals.
 *
 * Renders the delete-confirm dialog and the location / organization / ally /
 * enemy picker modals, wiring each to the NPC card's handlers.
 */
import type {
  CampaignLocation,
  CampaignNPC,
  CampaignOrganization,
  CampaignQuest,
} from '@/lib/schemas/campaign';

import { DeleteConfirmDialog } from './entity-card-utils';
import {
  LocationPickerModal,
  NPCPickerModal,
  type NPCPickerResult,
  OrganizationPickerModal,
} from './entity-modals';

interface NPCModalsSectionProps {
  modals: {
    deleteConfirm: boolean;
    locationPicker: boolean;
    orgPicker: boolean;
    allyNPCPicker: boolean;
    enemyNPCPicker: boolean;
    allyOrgPicker: boolean;
    enemyOrgPicker: boolean;
  };
  setModalOpen: (
    modal:
      | 'deleteConfirm'
      | 'locationPicker'
      | 'orgPicker'
      | 'allyNPCPicker'
      | 'enemyNPCPicker'
      | 'allyOrgPicker'
      | 'enemyOrgPicker',
    open: boolean
  ) => void;
  localNPC: CampaignNPC;
  locations: CampaignLocation[];
  organizations: CampaignOrganization[];
  otherNPCs: CampaignNPC[];
  quests: CampaignQuest[];
  onDelete: () => void;
  locationHandlers: { handleAdd: (id: string) => void };
  orgHandlers: { handleAdd: (id: string) => void };
  handleAddAllyNPC: (result: NPCPickerResult) => void;
  handleAddEnemyNPC: (result: NPCPickerResult) => void;
  handleAddAllyOrg: (orgId: string) => void;
  handleAddEnemyOrg: (orgId: string) => void;
  onCreateLocation: (
    name: string,
    type: CampaignLocation['type']
  ) => Promise<string>;
  onCreateOrganization: (
    name: string,
    type: CampaignOrganization['type']
  ) => Promise<string>;
  onCreateNPC: (name: string) => Promise<string>;
}

export function NPCModalsSection({
  modals,
  setModalOpen,
  localNPC,
  locations,
  organizations,
  otherNPCs,
  quests,
  onDelete,
  locationHandlers,
  orgHandlers,
  handleAddAllyNPC,
  handleAddEnemyNPC,
  handleAddAllyOrg,
  handleAddEnemyOrg,
  onCreateLocation,
  onCreateOrganization,
  onCreateNPC,
}: NPCModalsSectionProps) {
  return (
    <>
      {/* Delete Confirmation Dialog */}
      <DeleteConfirmDialog
        open={modals.deleteConfirm}
        onOpenChange={(open: boolean) => setModalOpen('deleteConfirm', open)}
        entityType="Character"
        entityName={localNPC.name}
        onDelete={onDelete}
      />

      {/* Location Picker Modal */}
      <LocationPickerModal
        open={modals.locationPicker}
        onOpenChange={open => setModalOpen('locationPicker', open)}
        locations={locations}
        selectedLocationIds={localNPC.locationIds ?? []}
        onSelectLocation={locationHandlers.handleAdd}
        onCreateLocation={onCreateLocation}
        title="Add Known Location"
        description="Select a location this NPC is associated with"
      />

      {/* Organization Picker Modal */}
      <OrganizationPickerModal
        open={modals.orgPicker}
        onOpenChange={open => setModalOpen('orgPicker', open)}
        organizations={organizations}
        selectedOrganizationIds={localNPC.organizationIds ?? []}
        onSelectOrganization={orgHandlers.handleAdd}
        onCreateOrganization={onCreateOrganization}
        title="Add Organization"
        description="Select an organization this NPC belongs to"
      />

      {/* Ally NPC Picker Modal */}
      <NPCPickerModal
        open={modals.allyNPCPicker}
        onOpenChange={open => setModalOpen('allyNPCPicker', open)}
        npcs={otherNPCs}
        locations={locations}
        quests={quests}
        selectedNpcIds={localNPC.allyNpcIds ?? []}
        onSelectNPC={handleAddAllyNPC}
        onCreateNPC={onCreateNPC}
        title="Add Allied NPC"
        description="Select an existing NPC or create a new one to add as an ally"
        showInvolvementFields={false}
      />

      {/* Enemy NPC Picker Modal */}
      <NPCPickerModal
        open={modals.enemyNPCPicker}
        onOpenChange={open => setModalOpen('enemyNPCPicker', open)}
        npcs={otherNPCs}
        locations={locations}
        quests={quests}
        selectedNpcIds={localNPC.enemyNpcIds ?? []}
        onSelectNPC={handleAddEnemyNPC}
        onCreateNPC={onCreateNPC}
        title="Add Enemy NPC"
        description="Select an existing NPC or create a new one to add as an enemy"
        showInvolvementFields={false}
      />

      {/* Ally Organization Picker Modal */}
      <OrganizationPickerModal
        open={modals.allyOrgPicker}
        onOpenChange={open => setModalOpen('allyOrgPicker', open)}
        organizations={organizations}
        selectedOrganizationIds={localNPC.allyOrganizationIds ?? []}
        onSelectOrganization={handleAddAllyOrg}
        onCreateOrganization={onCreateOrganization}
        title="Add Allied Organization"
        description="Select an organization to add as an ally"
      />

      {/* Enemy Organization Picker Modal */}
      <OrganizationPickerModal
        open={modals.enemyOrgPicker}
        onOpenChange={open => setModalOpen('enemyOrgPicker', open)}
        organizations={organizations}
        selectedOrganizationIds={localNPC.enemyOrganizationIds ?? []}
        onSelectOrganization={handleAddEnemyOrg}
        onCreateOrganization={onCreateOrganization}
        title="Add Enemy Organization"
        description="Select an organization to add as an enemy"
      />
    </>
  );
}
