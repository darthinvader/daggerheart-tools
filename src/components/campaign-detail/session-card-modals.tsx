import type {
  CampaignLocation,
  CampaignNPC,
  CampaignOrganization,
  CampaignQuest,
  SessionNote,
  SessionNPCInvolvement,
} from '@/lib/schemas/campaign';

import {
  LocationPickerModal,
  NPCInvolvementEditorModal,
  NPCPickerModal,
  OrganizationPickerModal,
  QuestPickerModal,
} from './entity-modals';

interface SessionModalsSectionProps {
  modals: {
    npcPicker: boolean;
    locationPicker: boolean;
    questPicker: boolean;
    orgPicker: boolean;
  };
  setModalOpen: (
    key: 'npcPicker' | 'locationPicker' | 'questPicker' | 'orgPicker',
    open: boolean
  ) => void;
  npcs: CampaignNPC[];
  locations: CampaignLocation[];
  quests: CampaignQuest[];
  organizations: CampaignOrganization[];
  session: SessionNote;
  onAddNPC: (result: {
    npcId: string;
    npcName: string;
    role: string;
    actionsTaken: string;
    notes: string;
    locationIds: string[];
  }) => void;
  onCreateNPC: (name: string) => Promise<string>;
  onAddLocation: (id: string) => void;
  onCreateLocation: (
    name: string,
    type: CampaignLocation['type']
  ) => Promise<string>;
  onAddQuest: (id: string) => void;
  onCreateQuest: (
    title: string,
    type: CampaignQuest['type']
  ) => Promise<string>;
  onAddOrganization: (id: string) => void;
  onCreateOrganization: (
    name: string,
    type: CampaignOrganization['type']
  ) => Promise<string>;
  editingNpcInvolvement: SessionNPCInvolvement | null;
  onCloseNpcEditor: () => void;
  onUpdateNPCInvolvement: (
    id: string,
    data: {
      role: string;
      actionsTaken: string;
      notes: string;
      locationIds: string[];
      questIds: string[];
    }
  ) => void;
}

export function SessionModalsSection({
  modals,
  setModalOpen,
  npcs,
  locations,
  quests,
  organizations,
  session,
  onAddNPC,
  onCreateNPC,
  onAddLocation,
  onCreateLocation,
  onAddQuest,
  onCreateQuest,
  onAddOrganization,
  onCreateOrganization,
  editingNpcInvolvement,
  onCloseNpcEditor,
  onUpdateNPCInvolvement,
}: SessionModalsSectionProps) {
  const getNpcInvolvementIds = () =>
    (session.npcsInvolved ?? []).map(n => n.npcId);

  return (
    <>
      <NPCPickerModal
        open={modals.npcPicker}
        onOpenChange={open => setModalOpen('npcPicker', open)}
        npcs={npcs}
        locations={locations}
        quests={quests}
        selectedNpcIds={getNpcInvolvementIds()}
        onSelectNPC={onAddNPC}
        onCreateNPC={onCreateNPC}
        title="Add NPC to Session"
        description="Select an existing NPC or create a new one to add to this session"
        showInvolvementFields
      />

      <LocationPickerModal
        open={modals.locationPicker}
        onOpenChange={open => setModalOpen('locationPicker', open)}
        locations={locations}
        selectedLocationIds={session.locationIds ?? []}
        onSelectLocation={onAddLocation}
        onCreateLocation={onCreateLocation}
        title="Add Location to Session"
        description="Select a location that was visited during this session"
      />

      <QuestPickerModal
        open={modals.questPicker}
        onOpenChange={open => setModalOpen('questPicker', open)}
        quests={quests}
        selectedQuestIds={session.questIds ?? []}
        onSelectQuest={onAddQuest}
        onCreateQuest={onCreateQuest}
        title="Link Quest to Session"
        description="Select a quest that was involved in this session"
      />

      <OrganizationPickerModal
        open={modals.orgPicker}
        onOpenChange={open => setModalOpen('orgPicker', open)}
        organizations={organizations}
        selectedOrganizationIds={session.organizationIds ?? []}
        onSelectOrganization={onAddOrganization}
        onCreateOrganization={onCreateOrganization}
        title="Link Organization to Session"
        description="Select an organization that was referenced in this session"
      />

      {editingNpcInvolvement && (
        <NPCInvolvementEditorModal
          open={true}
          onOpenChange={() => onCloseNpcEditor()}
          npcName={editingNpcInvolvement.npcName ?? 'Unknown NPC'}
          role={editingNpcInvolvement.role}
          actionsTaken={editingNpcInvolvement.actionsTaken}
          notes={editingNpcInvolvement.notes}
          locationIds={editingNpcInvolvement.locationIds ?? []}
          questIds={editingNpcInvolvement.questIds ?? []}
          locations={locations}
          quests={quests}
          onSave={data =>
            onUpdateNPCInvolvement(editingNpcInvolvement.id, data)
          }
        />
      )}
    </>
  );
}
