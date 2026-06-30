// Campaign detail page tab content components

import { useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import {
  BookOpen,
  Building2,
  Cog,
  Copy,
  FileText,
  Globe,
  HelpCircle,
  Map,
  MessageSquare,
  Music,
  Palette,
  Scroll,
  Sparkles,
  Target,
  Users,
  Zap,
} from 'lucide-react';
import { lazy, Suspense } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { TabsContent } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { fetchCharacter } from '@/lib/api/characters';
import {
  CAMPAIGN_THEME_OPTIONS,
  CAMPAIGN_TONE_OPTIONS,
} from '@/lib/data/campaign-frames';
import type { BattleState } from '@/lib/schemas/battle';
import type {
  Campaign,
  CampaignFrame,
  CampaignGuidance,
  CampaignLocation,
  CampaignNPC,
  CampaignOrganization,
  CampaignPlayer,
  CampaignQuest,
  SessionNote,
  StoryThread,
} from '@/lib/schemas/campaign';
import type { SessionZero } from '@/lib/schemas/session-zero';

import { EditableDistinctions } from './editable-distinctions';
import { EditableMechanics } from './editable-mechanics';
import { EditablePrinciples } from './editable-principles';
import { EditableQuestions } from './editable-questions';
import type { ChecklistItem } from './gm-tools/types';
import { EditableLocations } from './location-components';
import { EditableNPCs } from './npc-components';
import { EditableOrganizations } from './organization-components';
import { PartyInventory } from './party-inventory';
import { EditableQuests } from './quest-components';
import { EditableSessions } from './session-components';
import { EditableStoryThreads } from './story-thread-components';
import { TagInput } from './tag-input';

const GMToolsPanel = lazy(() =>
  import('./gm-tools/gm-tools-panel').then(m => ({ default: m.GMToolsPanel }))
);
const SessionZeroPanel = lazy(() =>
  import('./session-zero-panel').then(m => ({ default: m.SessionZeroPanel }))
);

function CampaignPanelSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-10 w-full max-w-md rounded-lg" />
      <Skeleton className="h-48 w-full rounded-lg" />
    </div>
  );
}

interface OverviewTabProps {
  frame: CampaignFrame;
  updateFrame: (updates: Partial<CampaignFrame>) => void;
  onBlur: () => void;
}

export function OverviewTabContent({
  frame,
  updateFrame,
  onBlur,
}: OverviewTabProps) {
  return (
    <TabsContent value="overview" className="space-y-6">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-4 w-4 text-blue-500" />
          <h3 className="text-sm font-semibold">Campaign Pitch</h3>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <HelpCircle className="text-muted-foreground h-3.5 w-3.5 cursor-help" />
              </TooltipTrigger>
              <TooltipContent side="right" className="max-w-xs">
                <p>
                  A compelling 2-3 sentence hook to present to players. Think
                  movie trailer pitch!
                </p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        <Textarea
          value={frame.pitch}
          onChange={e => updateFrame({ pitch: e.target.value })}
          onBlur={onBlur}
          rows={3}
          placeholder="Describe your campaign in a few sentences..."
        />
      </div>

      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <Palette className="h-4 w-4 text-purple-500" />
          <h3 className="text-sm font-semibold">Tone & Feel</h3>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <HelpCircle className="text-muted-foreground h-3.5 w-3.5 cursor-help" />
              </TooltipTrigger>
              <TooltipContent side="right" className="max-w-xs">
                <p>
                  Keywords like "gritty", "heroic", "mysterious", or "whimsical"
                  that set the mood.
                </p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        <TagInput
          tags={frame.toneAndFeel}
          onChange={tags => updateFrame({ toneAndFeel: tags })}
          onBlur={onBlur}
          suggestions={CAMPAIGN_TONE_OPTIONS}
          placeholder="Add tone words..."
        />
      </div>

      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <Target className="h-4 w-4 text-red-500" />
          <h3 className="text-sm font-semibold">Themes</h3>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <HelpCircle className="text-muted-foreground h-3.5 w-3.5 cursor-help" />
              </TooltipTrigger>
              <TooltipContent side="right" className="max-w-xs">
                <p>
                  Core ideas explored: redemption, sacrifice, found family,
                  corruption, etc.
                </p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        <TagInput
          tags={frame.themes}
          onChange={tags => updateFrame({ themes: tags })}
          onBlur={onBlur}
          suggestions={CAMPAIGN_THEME_OPTIONS}
          placeholder="Add themes..."
        />
      </div>

      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <Music className="h-4 w-4 text-amber-500" />
          <h3 className="text-sm font-semibold">Touchstones</h3>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <HelpCircle className="text-muted-foreground h-3.5 w-3.5 cursor-help" />
              </TooltipTrigger>
              <TooltipContent side="right" className="max-w-xs">
                <p>
                  Movies, books, games, or shows that inspired this campaign.
                  Helps players understand the vibe!
                </p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        <TagInput
          tags={frame.touchstones}
          onChange={tags => updateFrame({ touchstones: tags })}
          onBlur={onBlur}
          placeholder="Add movies, books, games..."
        />
      </div>

      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <Globe className="h-4 w-4 text-emerald-500" />
          <h3 className="text-sm font-semibold">Overview</h3>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <HelpCircle className="text-muted-foreground h-3.5 w-3.5 cursor-help" />
              </TooltipTrigger>
              <TooltipContent side="right" className="max-w-xs">
                <p>
                  The world state, recent history, and current events that
                  players should know.
                </p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        <Textarea
          value={frame.overview}
          onChange={e => updateFrame({ overview: e.target.value })}
          onBlur={onBlur}
          rows={5}
          placeholder="Describe the setting, history, and current situation..."
        />
      </div>
    </TabsContent>
  );
}

interface WorldTabProps {
  frame: CampaignFrame;
  updateFrame: (updates: Partial<CampaignFrame>) => void;
  onBlur: () => void;
}

function GuidanceSection({
  title,
  items,
}: {
  title: string;
  items: CampaignGuidance[];
}) {
  if (items.length === 0) return null;
  return (
    <div className="space-y-3">
      <h4 className="text-muted-foreground text-sm font-medium">{title}</h4>
      <div className="space-y-3">
        {items.map(item => (
          <div
            key={item.id}
            className="bg-muted/30 space-y-2 rounded-lg border p-3"
          >
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="text-xs">
                {item.type}
              </Badge>
              <span className="text-sm font-medium">{item.name}</span>
            </div>
            <p className="text-muted-foreground text-sm">{item.description}</p>
            {item.questions.length > 0 && (
              <div className="space-y-1 pt-1">
                <span className="text-muted-foreground text-xs font-medium">
                  Character Questions:
                </span>
                <ul className="space-y-1">
                  {item.questions.map((q, i) => (
                    <li
                      key={i}
                      className="text-muted-foreground flex items-start gap-2 text-xs italic"
                    >
                      <span className="text-primary mt-0.5">•</span>
                      <span>{q}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function buildIncidentUpdate(
  current: CampaignFrame['incitingIncident'],
  updates: Partial<{ title: string; description: string; hooks: string[] }>
): NonNullable<CampaignFrame['incitingIncident']> {
  return {
    title: current?.title ?? '',
    description: current?.description ?? '',
    hooks: current?.hooks ?? [],
    ...updates,
  };
}

function IncitingIncidentCard({ frame, updateFrame, onBlur }: WorldTabProps) {
  const incident = frame.incitingIncident;
  const hooks = incident?.hooks ?? [];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Zap className="h-4 w-4 text-yellow-500" />
          Inciting Incident
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <HelpCircle className="text-muted-foreground h-4 w-4 cursor-help" />
              </TooltipTrigger>
              <TooltipContent side="right" className="max-w-xs">
                <p>
                  The catalyst that brings the party together and kicks off the
                  adventure. What disrupts the status quo?
                </p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </CardTitle>
        <CardDescription>The event that kicks off the campaign</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label className="text-xs">Title (optional)</Label>
          <Input
            value={incident?.title ?? ''}
            onChange={e =>
              updateFrame({
                incitingIncident: buildIncidentUpdate(incident, {
                  title: e.target.value,
                }),
              })
            }
            onBlur={onBlur}
            placeholder="The Call to Adventure"
            className="mt-1"
          />
        </div>
        <div>
          <Label className="text-xs">Description</Label>
          <Textarea
            value={incident?.description ?? ''}
            onChange={e =>
              updateFrame({
                incitingIncident: buildIncidentUpdate(incident, {
                  description: e.target.value,
                }),
              })
            }
            onBlur={onBlur}
            rows={4}
            placeholder="Describe the event that brings the party together..."
            className="mt-1"
          />
        </div>
        {hooks.length > 0 && (
          <div>
            <Label className="text-xs">Adventure Hooks</Label>
            <ul className="mt-1 space-y-1">
              {hooks.map((hook, i) => (
                <li
                  key={i}
                  className="text-muted-foreground flex items-start gap-2 text-sm"
                >
                  <span className="text-primary mt-0.5">•</span>
                  <span>{hook}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function CharacterCreationGuidanceCard({ frame }: { frame: CampaignFrame }) {
  const hasGuidance =
    frame.communityGuidance.length > 0 ||
    frame.ancestryGuidance.length > 0 ||
    frame.classGuidance.length > 0;

  if (!hasGuidance) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Users className="h-4 w-4 text-teal-500" />
          Character Creation Guidance
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <HelpCircle className="text-muted-foreground h-4 w-4 cursor-help" />
              </TooltipTrigger>
              <TooltipContent side="right" className="max-w-xs">
                <p>
                  Frame-specific guidance for communities, ancestries, and
                  classes to help players create characters that fit this
                  campaign.
                </p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </CardTitle>
        <CardDescription>
          Suggestions for players building characters in this setting
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <GuidanceSection
          title="Community Guidance"
          items={frame.communityGuidance}
        />
        <GuidanceSection
          title="Ancestry Guidance"
          items={frame.ancestryGuidance}
        />
        <GuidanceSection title="Class Guidance" items={frame.classGuidance} />
      </CardContent>
    </Card>
  );
}

function PrinciplesCards({ frame, updateFrame, onBlur }: WorldTabProps) {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Users className="h-4 w-4 text-blue-500" />
            Player Principles
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <HelpCircle className="text-muted-foreground h-4 w-4 cursor-help" />
                </TooltipTrigger>
                <TooltipContent side="right" className="max-w-xs">
                  <p>
                    Guidelines for players: how to engage with the world,
                    collaborate, and embody the campaign's spirit.
                  </p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </CardTitle>
          <CardDescription>
            Guidance for players during the campaign
          </CardDescription>
        </CardHeader>
        <CardContent>
          <EditablePrinciples
            principles={frame.playerPrinciples}
            onChange={playerPrinciples => updateFrame({ playerPrinciples })}
            onBlur={onBlur}
            target="player"
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <BookOpen className="h-4 w-4 text-orange-500" />
            GM Principles
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <HelpCircle className="text-muted-foreground h-4 w-4 cursor-help" />
                </TooltipTrigger>
                <TooltipContent side="right" className="max-w-xs">
                  <p>
                    Reminders for yourself: pacing, tone, when to be generous or
                    challenging, storytelling goals.
                  </p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </CardTitle>
          <CardDescription>Guidance for running the campaign</CardDescription>
        </CardHeader>
        <CardContent>
          <EditablePrinciples
            principles={frame.gmPrinciples}
            onChange={gmPrinciples => updateFrame({ gmPrinciples })}
            onBlur={onBlur}
            target="gm"
          />
        </CardContent>
      </Card>
    </div>
  );
}

export function WorldTabContent({ frame, updateFrame, onBlur }: WorldTabProps) {
  return (
    <TabsContent value="world" className="space-y-6">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <Scroll className="h-4 w-4 text-amber-500" />
          <h3 className="text-sm font-semibold">World Lore</h3>
        </div>
        <p className="text-muted-foreground text-xs">
          Ongoing world-building notes — history, factions, evolving lore
        </p>
        <Textarea
          value={frame.worldNotes ?? ''}
          onChange={e => updateFrame({ worldNotes: e.target.value })}
          onBlur={onBlur}
          rows={5}
          placeholder="Record evolving world lore, history, faction developments, and other details that emerge during play..."
        />
      </div>

      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-violet-500" />
          <h3 className="text-sm font-semibold">Setting Distinctions</h3>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <HelpCircle className="text-muted-foreground h-3.5 w-3.5 cursor-help" />
              </TooltipTrigger>
              <TooltipContent side="right" className="max-w-xs">
                <p>
                  What makes your world unique? Magic systems, technology,
                  cultures, or cosmic forces that set it apart.
                </p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        <EditableDistinctions
          distinctions={frame.distinctions}
          onChange={distinctions => updateFrame({ distinctions })}
          onBlur={onBlur}
        />
      </div>

      <IncitingIncidentCard
        frame={frame}
        updateFrame={updateFrame}
        onBlur={onBlur}
      />
      <CharacterCreationGuidanceCard frame={frame} />
      <PrinciplesCards
        frame={frame}
        updateFrame={updateFrame}
        onBlur={onBlur}
      />
    </TabsContent>
  );
}

interface MechanicsTabProps {
  frame: CampaignFrame;
  updateFrame: (updates: Partial<CampaignFrame>) => void;
  onBlur: () => void;
}

export function MechanicsTabContent({
  frame,
  updateFrame,
  onBlur,
}: MechanicsTabProps) {
  return (
    <TabsContent value="mechanics" className="space-y-6">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <Cog className="h-4 w-4 text-slate-500" />
          <h3 className="text-sm font-semibold">Custom Mechanics</h3>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <HelpCircle className="text-muted-foreground h-3.5 w-3.5 cursor-help" />
              </TooltipTrigger>
              <TooltipContent side="right" className="max-w-xs">
                <p>
                  House rules, custom moves, or unique systems for this
                  campaign. Keep players informed!
                </p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        <p className="text-muted-foreground text-xs">
          Special rules unique to this campaign
        </p>
        <EditableMechanics
          mechanics={frame.mechanics}
          onChange={mechanics => updateFrame({ mechanics })}
          onBlur={onBlur}
        />
      </div>
    </TabsContent>
  );
}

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
    <TabsContent value="sessions" className="space-y-4">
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
    </TabsContent>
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
    <TabsContent value="characters" className="space-y-4">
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
    </TabsContent>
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
    <TabsContent value="locations" className="space-y-4">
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
    </TabsContent>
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
    <TabsContent value="quests" className="space-y-6">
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
    </TabsContent>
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
    <TabsContent value="organizations" className="space-y-4">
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
    </TabsContent>
  );
}

const DEFAULT_CHECKLIST_ITEMS: ChecklistItem[] = [
  { id: 'default-1', text: 'Review last session notes', checked: false },
  { id: 'default-2', text: 'Check active quests & objectives', checked: false },
  {
    id: 'default-3',
    text: 'Prepare 2-3 NPC voices/mannerisms',
    checked: false,
  },
  { id: 'default-4', text: 'Have a "yes, and" backup plan', checked: false },
  { id: 'default-5', text: 'Note player character goals', checked: false },
  {
    id: 'default-6',
    text: 'Prepare one memorable description',
    checked: false,
  },
  { id: 'default-7', text: 'Check the Fear track', checked: false },
];

interface GMToolsTabProps {
  campaignId: string;
  battles: BattleState[];
  playerNames?: string[];
  sessionPrepChecklist: ChecklistItem[] | undefined;
  onAddNPC: (
    name: string,
    extra?: { personality?: string; motivation?: string }
  ) => void | Promise<void>;
  onAddLocation: (name: string) => void | Promise<void>;
  onAddQuest: (title: string) => void | Promise<void>;
  onChecklistChange: (items: ChecklistItem[]) => void;
  onDeleteBattle: (battleId: string) => void | Promise<void>;
}

export function GMToolsTabContent({
  campaignId,
  battles,
  playerNames,
  sessionPrepChecklist,
  onAddNPC,
  onAddLocation,
  onAddQuest,
  onChecklistChange,
  onDeleteBattle,
}: GMToolsTabProps) {
  return (
    <TabsContent value="gm-tools" className="space-y-6">
      <Suspense fallback={<CampaignPanelSkeleton />}>
        <GMToolsPanel
          campaignId={campaignId}
          battles={battles}
          playerNames={playerNames}
          onAddNPC={onAddNPC}
          onAddLocation={onAddLocation}
          onAddQuest={onAddQuest}
          checklistItems={
            sessionPrepChecklist?.length
              ? sessionPrepChecklist
              : DEFAULT_CHECKLIST_ITEMS
          }
          onChecklistChange={onChecklistChange}
          onDeleteBattle={onDeleteBattle}
        />
      </Suspense>
    </TabsContent>
  );
}

interface SessionZeroTabProps {
  frame: CampaignFrame;
  updateFrame: (updates: Partial<CampaignFrame>) => void;
  sessionZero: Campaign['sessionZero'];
  onSessionZeroChange: (sessionZero: SessionZero) => void;
  onBlur: () => void;
}

export function SessionZeroTabContent({
  frame,
  updateFrame,
  sessionZero,
  onSessionZeroChange,
  onBlur,
}: SessionZeroTabProps) {
  return (
    <TabsContent value="session-zero" className="space-y-6">
      <Suspense fallback={<CampaignPanelSkeleton />}>
        <SessionZeroPanel
          sessionZero={sessionZero}
          onChange={onSessionZeroChange}
          onBlur={onBlur}
        />
      </Suspense>

      {/* Legacy Session Zero Questions (from Campaign Frame) */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <MessageSquare className="h-4 w-4 text-teal-500" />
            Additional Session Zero Questions
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <HelpCircle className="text-muted-foreground h-4 w-4 cursor-help" />
                </TooltipTrigger>
                <TooltipContent side="right" className="max-w-xs">
                  <p>
                    Custom discussion prompts from your campaign frame template.
                  </p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </CardTitle>
          <CardDescription>
            Custom questions from your campaign frame
          </CardDescription>
        </CardHeader>
        <CardContent>
          <EditableQuestions
            questions={frame.sessionZeroQuestions}
            onChange={sessionZeroQuestions =>
              updateFrame({ sessionZeroQuestions })
            }
            onBlur={onBlur}
          />
        </CardContent>
      </Card>
    </TabsContent>
  );
}

interface PlayersTabProps {
  campaign: Campaign;
  inviteLink: string;
  onCopyInviteCode: () => void;
  onCopyInviteLink: () => void;
  onUpdatePartyInventory: (items: Campaign['partyInventory']) => void;
  onUpdatePlayers: (players: Campaign['players']) => void;
}

export function PlayersTabContent({
  campaign,
  inviteLink,
  onCopyInviteCode,
  onCopyInviteLink,
  onUpdatePartyInventory,
  onUpdatePlayers,
}: PlayersTabProps) {
  const players = campaign.players ?? [];

  return (
    <TabsContent value="players" className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <FileText className="h-4 w-4 text-blue-500" />
            Invite Players
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <HelpCircle className="text-muted-foreground h-4 w-4 cursor-help" />
                </TooltipTrigger>
                <TooltipContent side="right" className="max-w-xs">
                  <p>
                    Share the invite link or code with players. They can then
                    select or create their character.
                  </p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </CardTitle>
          <CardDescription>
            Share this link or invite code with your players so they can join
            and select a character.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label className="text-xs">Invite Link</Label>
            <div className="flex gap-2">
              <Input value={inviteLink} readOnly />
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={onCopyInviteLink}
                disabled={!inviteLink}
                aria-label="Copy invite link"
              >
                <Copy className="h-4 w-4" />
              </Button>
            </div>
          </div>
          <div className="space-y-2">
            <Label className="text-xs">Invite Code</Label>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="font-mono">
                {campaign.inviteCode ?? 'Unavailable'}
              </Badge>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={onCopyInviteCode}
                disabled={!campaign.inviteCode}
                aria-label="Copy invite code"
              >
                <Copy className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Users className="h-4 w-4 text-green-500" />
            Players
          </CardTitle>
          <CardDescription>
            Track who has joined and which character they selected.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {players.length === 0 ? (
            <div className="py-12 text-center">
              <div className="bg-muted mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full">
                <Users className="text-muted-foreground h-6 w-6" />
              </div>
              <h3 className="mb-2 font-medium">No players have joined yet</h3>
              <p className="text-muted-foreground mx-auto max-w-sm text-sm">
                Share the invite link or code above with your players. Once they
                join, they can select or create a character for this campaign.
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Player</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Character</TableHead>
                  <TableHead>Notes</TableHead>
                  <TableHead className="text-right">View</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {players.map(player => (
                  <TableRow key={player.id}>
                    <TableCell className="font-medium">
                      {player.name || 'Unnamed Player'}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="capitalize">
                        {player.role}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <CharacterNameCell player={player} />
                    </TableCell>
                    <TableCell>
                      <Textarea
                        value={player.notes ?? ''}
                        onChange={e => {
                          const updated = players.map(p =>
                            p.id === player.id
                              ? { ...p, notes: e.target.value }
                              : p
                          );
                          onUpdatePlayers(updated);
                        }}
                        rows={2}
                        placeholder="GM notes..."
                        className="min-w-[160px] text-xs"
                      />
                    </TableCell>
                    <TableCell className="text-right">
                      {player.characterId ? (
                        <Button variant="outline" size="sm" asChild>
                          <Link
                            to="/character/view/$characterId"
                            params={{ characterId: player.characterId }}
                            search={{ tab: 'combat' }}
                          >
                            View
                          </Link>
                        </Button>
                      ) : (
                        <span className="text-muted-foreground text-xs">—</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <PartyInventory
        items={campaign.partyInventory ?? []}
        onUpdate={onUpdatePartyInventory}
      />
    </TabsContent>
  );
}

/**
 * Component to fetch and display fresh character name
 * Falls back to cached characterName if fetch fails
 */
function CharacterNameCell({ player }: { player: CampaignPlayer }) {
  const { data: character, isLoading } = useQuery({
    queryKey: ['character-name', player.characterId],
    queryFn: () => fetchCharacter(player.characterId!),
    enabled: Boolean(player.characterId),
    staleTime: 30_000, // Cache for 30s — names change rarely
    select: data => data.identity?.name,
  });

  if (!player.characterId) {
    return <span className="text-muted-foreground">Not selected</span>;
  }

  if (isLoading) {
    return <span className="text-muted-foreground">Loading...</span>;
  }

  // Use fresh name from query, fall back to cached name
  const displayName = character || player.characterName;

  if (!displayName) {
    return (
      <span className="text-muted-foreground font-mono text-xs">
        {player.characterId.slice(0, 8)}...
      </span>
    );
  }

  return <span>{displayName}</span>;
}
