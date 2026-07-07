/**
 * Campaign detail — entity-collection tabs.
 *
 * Sessions, Characters (NPCs), Locations, Quests (+ story threads),
 * Organizations. Each is a header + a single editable entity list.
 */
import {
  Building2,
  HelpCircle,
  Map,
  Scroll,
  Sparkles,
  Target,
  Users,
} from 'lucide-react';

import { EditableLocations } from '@/components/campaign-detail/location-components';
import { EditableNPCs } from '@/components/campaign-detail/npc-components';
import { EditableOrganizations } from '@/components/campaign-detail/organization-components';
import { EditableQuests } from '@/components/campaign-detail/quest-components';
import { EditableSessions } from '@/components/campaign-detail/session-components';
import { EditableStoryThreads } from '@/components/campaign-detail/story-thread-components';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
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

interface SessionsTabProps {
  sessions: SessionNote[];
  npcs: CampaignNPC[];
  locations: CampaignLocation[];
  quests: CampaignQuest[];
  organizations: CampaignOrganization[];
  campaignId: string;
  onSaveStart: () => void;
  onPendingChange: () => void;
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
  onSessionsChange,
  onNPCsChange,
  onLocationsChange,
  onQuestsChange,
  onOrganizationsChange,
}: SessionsTabProps) {
  return (
    <CampaignStudioSection className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-semibold">
            <Scroll className="h-4 w-4 text-amber-500" />
            Session Notes
          </h3>
          <p className="text-muted-foreground text-xs">
            Track what happens each session, key moments, and story progress
          </p>
        </div>
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <HelpCircle className="text-muted-foreground h-4 w-4 cursor-help" />
            </TooltipTrigger>
            <TooltipContent side="left" className="max-w-xs">
              <p>
                Record what happened each session: highlights, NPC interactions,
                quest progress, and memorable moments.
              </p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
      <EditableSessions
        sessions={sessions}
        npcs={npcs}
        locations={locations}
        quests={quests}
        organizations={organizations}
        campaignId={campaignId}
        onSaveStart={onSaveStart}
        onPendingChange={onPendingChange}
        onSessionsChange={onSessionsChange}
        onNPCsChange={onNPCsChange}
        onLocationsChange={onLocationsChange}
        onQuestsChange={onQuestsChange}
        onOrganizationsChange={onOrganizationsChange}
      />
    </CampaignStudioSection>
  );
}

interface CharactersTabProps {
  npcs: CampaignNPC[];
  locations: CampaignLocation[];
  quests: CampaignQuest[];
  sessions: SessionNote[];
  organizations: CampaignOrganization[];
  campaignId: string;
  onSaveStart: () => void;
  onPendingChange: () => void;
  onNPCsChange: () => void | Promise<void>;
  onLocationsChange?: () => void | Promise<void>;
  onOrganizationsChange?: () => void | Promise<void>;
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
  onNPCsChange,
  onLocationsChange,
  onOrganizationsChange,
}: CharactersTabProps) {
  return (
    <CampaignStudioSection className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-semibold">
            <Users className="h-4 w-4 text-indigo-500" />
            Campaign Characters
          </h3>
          <p className="text-muted-foreground text-xs">
            NPCs, villains, allies, and other characters in your story
          </p>
        </div>
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <HelpCircle className="text-muted-foreground h-4 w-4 cursor-help" />
            </TooltipTrigger>
            <TooltipContent side="left" className="max-w-xs">
              <p>
                All NPCs in your world: allies, villains, shopkeepers, rulers.
                Track their motivations and secrets!
              </p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
      <EditableNPCs
        npcs={npcs}
        locations={locations}
        quests={quests}
        sessions={sessions}
        organizations={organizations}
        campaignId={campaignId}
        onSaveStart={onSaveStart}
        onPendingChange={onPendingChange}
        onNPCsChange={onNPCsChange}
        onLocationsChange={onLocationsChange}
        onOrganizationsChange={onOrganizationsChange}
      />
    </CampaignStudioSection>
  );
}

interface LocationsTabProps {
  locations: Campaign['locations'];
  npcs: CampaignNPC[];
  quests: CampaignQuest[];
  sessions: SessionNote[];
  organizations: CampaignOrganization[];
  campaignId: string;
  onSaveStart: () => void;
  onPendingChange: () => void;
  onLocationsChange: () => void | Promise<void>;
  onNPCsChange?: () => void | Promise<void>;
  onQuestsChange?: () => void | Promise<void>;
  onOrganizationsChange?: () => void | Promise<void>;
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
  onLocationsChange,
  onNPCsChange,
  onQuestsChange,
  onOrganizationsChange,
}: LocationsTabProps) {
  return (
    <CampaignStudioSection className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-semibold">
            <Map className="h-4 w-4 text-emerald-500" />
            Campaign Locations
          </h3>
          <p className="text-muted-foreground text-xs">
            Cities, dungeons, and points of interest in your world
          </p>
        </div>
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <HelpCircle className="text-muted-foreground h-4 w-4 cursor-help" />
            </TooltipTrigger>
            <TooltipContent side="left" className="max-w-xs">
              <p>
                Cities, dungeons, taverns, and landmarks. Add points of interest
                to make locations come alive!
              </p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
      <EditableLocations
        locations={locations ?? []}
        npcs={npcs}
        quests={quests}
        sessions={sessions}
        organizations={organizations}
        campaignId={campaignId}
        onSaveStart={onSaveStart}
        onPendingChange={onPendingChange}
        onLocationsChange={onLocationsChange}
        onNPCsChange={onNPCsChange}
        onQuestsChange={onQuestsChange}
        onOrganizationsChange={onOrganizationsChange}
      />
    </CampaignStudioSection>
  );
}

interface QuestsTabProps {
  quests: Campaign['quests'];
  storyThreads: StoryThread[];
  npcs: CampaignNPC[];
  locations: CampaignLocation[];
  sessions: SessionNote[];
  organizations: CampaignOrganization[];
  campaignId: string;
  onSaveStart: () => void;
  onPendingChange: () => void;
  onQuestsChange: () => void | Promise<void>;
  onStoryThreadsChange: () => void | Promise<void>;
  onNPCsChange?: () => void | Promise<void>;
  onLocationsChange?: () => void | Promise<void>;
  onOrganizationsChange?: () => void | Promise<void>;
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
  onQuestsChange,
  onStoryThreadsChange,
  onNPCsChange,
  onLocationsChange,
  onOrganizationsChange,
}: QuestsTabProps) {
  return (
    <CampaignStudioSection className="space-y-6">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="flex items-center gap-2 text-sm font-semibold">
              <Target className="h-4 w-4 text-red-500" />
              Quests & Plot Hooks
            </h3>
            <p className="text-muted-foreground text-xs">
              Main quests, side quests, and story threads
            </p>
          </div>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <HelpCircle className="text-muted-foreground h-4 w-4 cursor-help" />
              </TooltipTrigger>
              <TooltipContent side="left" className="max-w-xs">
                <p>
                  Track main storylines, side quests, rumors, and plot hooks.
                  Link NPCs and locations involved!
                </p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        <EditableQuests
          quests={quests ?? []}
          npcs={npcs}
          locations={locations}
          sessions={sessions}
          organizations={organizations}
          campaignId={campaignId}
          onSaveStart={onSaveStart}
          onPendingChange={onPendingChange}
          onQuestsChange={onQuestsChange}
          onNPCsChange={onNPCsChange}
          onLocationsChange={onLocationsChange}
          onOrganizationsChange={onOrganizationsChange}
        />
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="flex items-center gap-2 text-sm font-semibold">
              <Sparkles className="h-4 w-4 text-purple-500" />
              Story Threads
            </h3>
            <p className="text-muted-foreground text-xs">
              Foreshadowing, plot arcs, and narrative threads
            </p>
          </div>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <HelpCircle className="text-muted-foreground h-4 w-4 cursor-help" />
              </TooltipTrigger>
              <TooltipContent side="left" className="max-w-xs">
                <p>
                  Narrative arcs that weave through your campaign. Track
                  foreshadowing from seeding through to resolution.
                </p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        <EditableStoryThreads
          storyThreads={storyThreads ?? []}
          campaignId={campaignId}
          onSaveStart={onSaveStart}
          onPendingChange={onPendingChange}
          onStoryThreadsChange={onStoryThreadsChange}
        />
      </div>
    </CampaignStudioSection>
  );
}

interface OrganizationsTabProps {
  organizations: CampaignOrganization[];
  npcs: CampaignNPC[];
  locations: CampaignLocation[];
  quests: CampaignQuest[];
  campaignId: string;
  onSaveStart: () => void;
  onPendingChange: () => void;
  onOrganizationsChange: () => void | Promise<void>;
  onNPCsChange?: () => void | Promise<void>;
  onLocationsChange?: () => void | Promise<void>;
  onQuestsChange?: () => void | Promise<void>;
}

export function OrganizationsTabContent({
  organizations,
  npcs,
  locations,
  quests,
  campaignId,
  onSaveStart,
  onPendingChange,
  onOrganizationsChange,
  onNPCsChange,
  onLocationsChange,
  onQuestsChange,
}: OrganizationsTabProps) {
  return (
    <CampaignStudioSection className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-semibold">
            <Building2 className="h-4 w-4 text-purple-500" />
            Organizations & Factions
          </h3>
          <p className="text-muted-foreground text-xs">
            Guilds, factions, governments, and other groups in your world
          </p>
        </div>
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <HelpCircle className="text-muted-foreground h-4 w-4 cursor-help" />
            </TooltipTrigger>
            <TooltipContent side="left" className="max-w-xs">
              <p>
                Guilds, governments, cults, and factions. Track their goals,
                resources, and relationships!
              </p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
      <EditableOrganizations
        organizations={organizations ?? []}
        npcs={npcs}
        locations={locations}
        quests={quests}
        campaignId={campaignId}
        onSaveStart={onSaveStart}
        onPendingChange={onPendingChange}
        onOrganizationsChange={onOrganizationsChange}
        onNPCsChange={onNPCsChange}
        onLocationsChange={onLocationsChange}
        onQuestsChange={onQuestsChange}
      />
    </CampaignStudioSection>
  );
}
