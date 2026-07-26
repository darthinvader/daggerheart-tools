/**
 * Campaign detail — entity-collection tabs.
 *
 * Sessions, Characters (NPCs), Locations, Quests (+ story threads),
 * Organizations. Tab-level titles live in CampaignStudioTabHeader.
 */
import { Sparkles, Target } from 'lucide-react';

import { EditableLocations } from '@/components/campaign-detail/location-components';
import { EditableNPCs } from '@/components/campaign-detail/npc-components';
import { EditableOrganizations } from '@/components/campaign-detail/organization-components';
import { EditableQuests } from '@/components/campaign-detail/quest-components';
import { EditableSessions } from '@/components/campaign-detail/session-components';
import { EditableStoryThreads } from '@/components/campaign-detail/story-thread-components';
import type {
  Campaign,
  CampaignLocation,
  CampaignNPC,
  CampaignOrganization,
  CampaignQuest,
  SessionNote,
  StoryThread,
} from '@/lib/schemas/campaign';

import { CampaignStudioSection } from './campaign-studio/campaign-studio-section';
import { EntitySubSection } from './campaign-studio/entity-sub-section';

type EntityTabSaveProps = {
  onSaveStart: () => void;
  onPendingChange: () => void;
  onSaveEnd: () => void;
};

interface SessionsTabProps extends EntityTabSaveProps {
  sessions: SessionNote[];
  npcs: CampaignNPC[];
  locations: CampaignLocation[];
  quests: CampaignQuest[];
  organizations: CampaignOrganization[];
  campaignId: string;
  onSessionsChange: () => void | Promise<void>;
  onNPCsChange?: () => void | Promise<void>;
  onLocationsChange?: () => void | Promise<void>;
  onQuestsChange?: () => void | Promise<void>;
  onOrganizationsChange?: () => void | Promise<void>;
}

export function SessionsTabContent({
  sessions,
  npcs,
  locations,
  quests,
  organizations,
  campaignId,
  onSaveStart,
  onPendingChange,
  onSaveEnd,
  onSessionsChange,
  onNPCsChange,
  onLocationsChange,
  onQuestsChange,
  onOrganizationsChange,
}: SessionsTabProps) {
  return (
    <CampaignStudioSection>
      <EditableSessions
        sessions={sessions}
        npcs={npcs}
        locations={locations}
        quests={quests}
        organizations={organizations}
        campaignId={campaignId}
        onSaveStart={onSaveStart}
        onPendingChange={onPendingChange}
        onSaveEnd={onSaveEnd}
        onSessionsChange={onSessionsChange}
        onNPCsChange={onNPCsChange}
        onLocationsChange={onLocationsChange}
        onQuestsChange={onQuestsChange}
        onOrganizationsChange={onOrganizationsChange}
      />
    </CampaignStudioSection>
  );
}

interface CharactersTabProps extends EntityTabSaveProps {
  npcs: CampaignNPC[];
  locations: CampaignLocation[];
  quests: CampaignQuest[];
  sessions: SessionNote[];
  organizations: CampaignOrganization[];
  campaignId: string;
  onNPCsChange: () => void | Promise<void>;
  onLocationsChange?: () => void | Promise<void>;
  onQuestsChange?: () => void | Promise<void>;
  onOrganizationsChange?: () => void | Promise<void>;
  onSessionsChange?: () => void | Promise<void>;
}

export function CharactersTabContent({
  npcs,
  locations,
  quests,
  sessions,
  organizations,
  campaignId,
  onSaveStart,
  onPendingChange,
  onSaveEnd,
  onNPCsChange,
  onLocationsChange,
  onQuestsChange: _onQuestsChange,
  onOrganizationsChange,
}: CharactersTabProps) {
  return (
    <CampaignStudioSection>
      <EditableNPCs
        npcs={npcs}
        locations={locations}
        quests={quests}
        sessions={sessions}
        organizations={organizations}
        campaignId={campaignId}
        onSaveStart={onSaveStart}
        onPendingChange={onPendingChange}
        onSaveEnd={onSaveEnd}
        onNPCsChange={onNPCsChange}
        onLocationsChange={onLocationsChange}
        onOrganizationsChange={onOrganizationsChange}
      />
    </CampaignStudioSection>
  );
}

interface LocationsTabProps extends EntityTabSaveProps {
  locations: Campaign['locations'];
  npcs: CampaignNPC[];
  quests: CampaignQuest[];
  sessions: SessionNote[];
  organizations: CampaignOrganization[];
  campaignId: string;
  onLocationsChange: () => void | Promise<void>;
  onNPCsChange?: () => void | Promise<void>;
  onQuestsChange?: () => void | Promise<void>;
  onOrganizationsChange?: () => void | Promise<void>;
  onSessionsChange?: () => void | Promise<void>;
}

export function LocationsTabContent({
  locations,
  npcs,
  quests,
  sessions,
  organizations,
  campaignId,
  onSaveStart,
  onPendingChange,
  onSaveEnd,
  onLocationsChange,
  onNPCsChange,
  onQuestsChange,
  onOrganizationsChange,
}: LocationsTabProps) {
  return (
    <CampaignStudioSection>
      <EditableLocations
        locations={locations ?? []}
        npcs={npcs}
        quests={quests}
        sessions={sessions}
        organizations={organizations}
        campaignId={campaignId}
        onSaveStart={onSaveStart}
        onPendingChange={onPendingChange}
        onSaveEnd={onSaveEnd}
        onLocationsChange={onLocationsChange}
        onNPCsChange={onNPCsChange}
        onQuestsChange={onQuestsChange}
        onOrganizationsChange={onOrganizationsChange}
      />
    </CampaignStudioSection>
  );
}

interface QuestsTabProps extends EntityTabSaveProps {
  quests: Campaign['quests'];
  storyThreads: StoryThread[];
  npcs: CampaignNPC[];
  locations: CampaignLocation[];
  sessions: SessionNote[];
  organizations: CampaignOrganization[];
  campaignId: string;
  onQuestsChange: () => void | Promise<void>;
  onStoryThreadsChange: () => void | Promise<void>;
  onNPCsChange?: () => void | Promise<void>;
  onLocationsChange?: () => void | Promise<void>;
  onOrganizationsChange?: () => void | Promise<void>;
  onSessionsChange?: () => void | Promise<void>;
}

export function QuestsTabContent({
  quests,
  storyThreads,
  npcs,
  locations,
  sessions,
  organizations,
  campaignId,
  onSaveStart,
  onPendingChange,
  onSaveEnd,
  onQuestsChange,
  onStoryThreadsChange,
  onNPCsChange,
  onLocationsChange,
  onOrganizationsChange,
}: QuestsTabProps) {
  const questList = quests ?? [];
  const threadList = storyThreads ?? [];

  return (
    <CampaignStudioSection className="space-y-8">
      <EntitySubSection
        title="Quests & plot hooks"
        description="Main storylines, side quests, rumors, and objectives. Link NPCs and locations involved."
        icon={Target}
        iconClassName="text-red-500"
        count={questList.length}
      >
        <EditableQuests
          quests={questList}
          npcs={npcs}
          locations={locations}
          sessions={sessions}
          organizations={organizations}
          campaignId={campaignId}
          onSaveStart={onSaveStart}
          onPendingChange={onPendingChange}
          onSaveEnd={onSaveEnd}
          onQuestsChange={onQuestsChange}
          onNPCsChange={onNPCsChange}
          onLocationsChange={onLocationsChange}
          onOrganizationsChange={onOrganizationsChange}
        />
      </EntitySubSection>

      <EntitySubSection
        title="Story threads"
        description="Narrative arcs, foreshadowing, and long-running plot beats from seeding through resolution."
        icon={Sparkles}
        iconClassName="text-purple-500"
        count={threadList.length}
      >
        <EditableStoryThreads
          storyThreads={threadList}
          campaignId={campaignId}
          onSaveStart={onSaveStart}
          onPendingChange={onPendingChange}
          onSaveEnd={onSaveEnd}
          onStoryThreadsChange={onStoryThreadsChange}
        />
      </EntitySubSection>
    </CampaignStudioSection>
  );
}

interface OrganizationsTabProps extends EntityTabSaveProps {
  organizations: CampaignOrganization[];
  npcs: CampaignNPC[];
  locations: CampaignLocation[];
  quests: CampaignQuest[];
  campaignId: string;
  onOrganizationsChange: () => void | Promise<void>;
  onNPCsChange?: () => void | Promise<void>;
  onLocationsChange?: () => void | Promise<void>;
  onQuestsChange?: () => void | Promise<void>;
  onSessionsChange?: () => void | Promise<void>;
}

export function OrganizationsTabContent({
  organizations,
  npcs,
  locations,
  quests,
  campaignId,
  onSaveStart,
  onPendingChange,
  onSaveEnd,
  onOrganizationsChange,
  onNPCsChange,
  onLocationsChange,
  onQuestsChange,
}: OrganizationsTabProps) {
  return (
    <CampaignStudioSection>
      <EditableOrganizations
        organizations={organizations ?? []}
        npcs={npcs}
        locations={locations}
        quests={quests}
        campaignId={campaignId}
        onSaveStart={onSaveStart}
        onPendingChange={onPendingChange}
        onSaveEnd={onSaveEnd}
        onOrganizationsChange={onOrganizationsChange}
        onNPCsChange={onNPCsChange}
        onLocationsChange={onLocationsChange}
        onQuestsChange={onQuestsChange}
      />
    </CampaignStudioSection>
  );
}
