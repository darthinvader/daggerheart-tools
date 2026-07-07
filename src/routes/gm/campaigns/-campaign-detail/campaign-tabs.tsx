/**
 * Campaign detail route — tab bar + tab content router.
 *
 * `CampaignTabs` renders the scrollable tab list (with count badges + tooltips)
 * and routes the active tab to the matching `*TabContent` component from the
 * campaign-detail barrel.
 */
import {
  Beaker,
  BookOpen,
  Building2,
  CalendarDays,
  ChefHat,
  Lightbulb,
  Map,
  MapPin,
  MessageSquare,
  Scroll,
  Sparkles,
  Store,
  Target,
  User,
  Users,
} from 'lucide-react';
import { useMemo } from 'react';

import {
  BeastFeastTabContent,
  CalendarTabContent,
  CharactersTabContent,
  GMToolsTabContent,
  HomebrewTabContent,
  LocationsTabContent,
  MechanicsTabContent,
  OrganizationsTabContent,
  OverviewTabContent,
  PlayersTabContent,
  QuestsTabContent,
  SessionsTabContent,
  SessionZeroTabContent,
  WorldTabContent,
} from '@/components/campaign-detail';
import { ShopSettingsPanel } from '@/components/shop/shop-settings-panel';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import type { Campaign, CampaignFrame } from '@/lib/schemas/campaign';

import type { TabValue } from './tab-config';

type CampaignTabsProps = {
  tab: TabValue;
  setActiveTab: (value: string) => void;
  frame: CampaignFrame;
  updateFrame: (updates: Partial<CampaignFrame>) => void;
  onFrameBlur: () => void;
  campaign: Campaign;
  inviteLink: string;
  onCopyInviteCode: () => void;
  onCopyInviteLink: () => void;
  onSaveStart: () => void;
  onPendingChange: () => void;
  onSessionsChange: () => void;
  onNPCsChange: () => void;
  onLocationsChange: () => void;
  onQuestsChange: () => void;
  onStoryThreadsChange: () => void;
  onOrganizationsChange: () => void;
  onAddNPC: (
    name: string,
    extra?: { personality?: string; motivation?: string }
  ) => void | Promise<void>;
  onAddLocation: (name: string) => void | Promise<void>;
  onAddQuest: (title: string) => void | Promise<void>;
  onChecklistChange: (items: Campaign['sessionPrepChecklist']) => void;
  onSessionZeroChange: (
    sessionZero: NonNullable<Campaign['sessionZero']>
  ) => void;
  onDeleteBattle: (battleId: string) => void | Promise<void>;
  onPartyInventoryChange: (items: Campaign['partyInventory']) => void;
  onPlayersChange: (players: Campaign['players']) => void;
  setCampaign: React.Dispatch<React.SetStateAction<Campaign | null>>;
  markChanged: () => void;
};

const MAX_PREVIEW_NAMES = 3;

function buildNamesTooltip(
  label: string,
  items: { name: string }[]
): string | undefined {
  if (items.length === 0) return undefined;
  const plural = `${label}${items.length === 1 ? '' : 's'}`;
  const names = items.slice(0, MAX_PREVIEW_NAMES).map(i => i.name);
  const suffix =
    items.length > MAX_PREVIEW_NAMES
      ? `, +${String(items.length - MAX_PREVIEW_NAMES)} more`
      : '';
  return `${String(items.length)} ${plural}: ${names.join(', ')}${suffix}`;
}

function buildSessionsTooltip(
  sessions: { date?: string; status: string }[]
): string | undefined {
  if (sessions.length === 0) return undefined;
  const label = sessions.length === 1 ? 'session' : 'sessions';
  const lastPlayed = [...sessions]
    .filter(s => s.date)
    .sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''))
    .at(0);
  if (lastPlayed?.date) {
    const formatted = new Date(lastPlayed.date).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
    });
    return `${String(sessions.length)} ${label}, last played ${formatted}`;
  }
  return `${String(sessions.length)} ${label}`;
}

function buildQuestsTooltip(quests: { status: string }[]): string | undefined {
  if (quests.length === 0) return undefined;
  const active = quests.filter(q => q.status === 'active').length;
  const completed = quests.filter(q => q.status === 'completed').length;
  const parts: string[] = [];
  if (active > 0) parts.push(`${String(active)} active`);
  if (completed > 0) parts.push(`${String(completed)} completed`);
  if (parts.length === 0)
    return `${String(quests.length)} quest${quests.length === 1 ? '' : 's'}`;
  return parts.join(', ');
}

function TabCountBadge({
  count,
  tooltip,
}: {
  count: number;
  tooltip?: string;
}) {
  if (count === 0) return null;
  const badge = (
    <span className="bg-muted-foreground/20 text-muted-foreground ml-1.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] leading-none font-medium">
      {count}
    </span>
  );
  if (!tooltip) return badge;
  return (
    <Tooltip>
      <TooltipTrigger asChild>{badge}</TooltipTrigger>
      <TooltipContent side="bottom" sideOffset={4}>
        {tooltip}
      </TooltipContent>
    </Tooltip>
  );
}

export function CampaignTabs({
  tab,
  setActiveTab,
  frame,
  updateFrame,
  onFrameBlur,
  campaign,
  inviteLink,
  onCopyInviteCode,
  onCopyInviteLink,
  onSaveStart,
  onPendingChange,
  onSessionsChange,
  onNPCsChange,
  onLocationsChange,
  onQuestsChange,
  onStoryThreadsChange,
  onOrganizationsChange,
  onAddNPC,
  onAddLocation,
  onAddQuest,
  onChecklistChange,
  onSessionZeroChange,
  onDeleteBattle,
  onPartyInventoryChange,
  onPlayersChange,
  setCampaign,
  markChanged,
}: CampaignTabsProps) {
  const sessionsTooltip = useMemo(
    () => buildSessionsTooltip(campaign.sessions ?? []),
    [campaign.sessions]
  );
  const questsTooltip = useMemo(
    () => buildQuestsTooltip(campaign.quests ?? []),
    [campaign.quests]
  );

  return (
    <Tabs value={tab} onValueChange={setActiveTab}>
      <TabsList className="mb-4 h-auto w-full scrollbar-thin justify-start gap-0.5 overflow-x-auto overflow-y-hidden scroll-smooth p-1 pr-6">
        <TabsTrigger value="overview">
          <Map className="h-4 w-4 text-sky-500" />
          <span className="ml-2 hidden lg:inline">Overview</span>
        </TabsTrigger>
        <TabsTrigger value="world">
          <BookOpen className="h-4 w-4 text-emerald-500" />
          <span className="ml-2 hidden lg:inline">World</span>
        </TabsTrigger>
        <TabsTrigger value="mechanics">
          <Sparkles className="h-4 w-4 text-violet-500" />
          <span className="ml-2 hidden lg:inline">Mechanics</span>
        </TabsTrigger>
        <TabsTrigger value="sessions">
          <Scroll className="h-4 w-4 text-amber-500" />
          <span className="ml-2 hidden lg:inline">Sessions</span>
          <TabCountBadge
            count={(campaign.sessions ?? []).length}
            tooltip={sessionsTooltip}
          />
        </TabsTrigger>
        <TabsTrigger value="characters">
          <User className="h-4 w-4 text-blue-500" />
          <span className="ml-2 hidden lg:inline">NPCs</span>
          <TabCountBadge
            count={(campaign.npcs ?? []).length}
            tooltip={buildNamesTooltip('NPC', campaign.npcs ?? [])}
          />
        </TabsTrigger>
        <TabsTrigger value="locations">
          <MapPin className="h-4 w-4 text-rose-500" />
          <span className="ml-2 hidden lg:inline">Locations</span>
          <TabCountBadge
            count={(campaign.locations ?? []).length}
            tooltip={buildNamesTooltip('location', campaign.locations ?? [])}
          />
        </TabsTrigger>
        <TabsTrigger value="quests">
          <Target className="h-4 w-4 text-orange-500" />
          <span className="ml-2 hidden lg:inline">Quests</span>
          <TabCountBadge
            count={(campaign.quests ?? []).length}
            tooltip={questsTooltip}
          />
        </TabsTrigger>
        <TabsTrigger value="organizations">
          <Building2 className="h-4 w-4 text-indigo-500" />
          <span className="ml-2 hidden lg:inline">Orgs</span>
          <TabCountBadge
            count={(campaign.organizations ?? []).length}
            tooltip={buildNamesTooltip('org', campaign.organizations ?? [])}
          />
        </TabsTrigger>
        <TabsTrigger value="session-zero">
          <MessageSquare className="h-4 w-4 text-cyan-500" />
          <span className="ml-2 hidden lg:inline">Session 0</span>
        </TabsTrigger>
        <TabsTrigger value="gm-tools">
          <Lightbulb className="h-4 w-4 text-yellow-500" />
          <span className="ml-2 hidden lg:inline">Tools</span>
        </TabsTrigger>
        <TabsTrigger value="homebrew">
          <Beaker className="h-4 w-4 text-purple-500" />
          <span className="ml-2 hidden lg:inline">Homebrew</span>
        </TabsTrigger>
        {campaign.beastFeastEnabled && (
          <TabsTrigger value="beast-feast">
            <ChefHat className="h-4 w-4 text-orange-500" />
            <span className="ml-2 hidden lg:inline">Beast Feast</span>
          </TabsTrigger>
        )}
        {campaign.calendarEnabled && (
          <TabsTrigger value="calendar">
            <CalendarDays className="h-4 w-4 text-teal-500" />
            <span className="ml-2 hidden lg:inline">Calendar</span>
          </TabsTrigger>
        )}
        {campaign.shopEnabled && (
          <TabsTrigger value="shop">
            <Store className="h-4 w-4 text-amber-500" />
            <span className="ml-2 hidden lg:inline">Shop</span>
          </TabsTrigger>
        )}
        <TabsTrigger value="players">
          <Users className="h-4 w-4 text-green-500" />
          <span className="ml-2 hidden lg:inline">Players</span>
          <TabCountBadge
            count={(campaign.players ?? []).length}
            tooltip={buildNamesTooltip('player', campaign.players ?? [])}
          />
        </TabsTrigger>
      </TabsList>

      {tab === 'overview' ? (
        <OverviewTabContent
          frame={frame}
          updateFrame={updateFrame}
          onBlur={onFrameBlur}
        />
      ) : tab === 'world' ? (
        <WorldTabContent
          frame={frame}
          updateFrame={updateFrame}
          onBlur={onFrameBlur}
        />
      ) : tab === 'mechanics' ? (
        <MechanicsTabContent
          frame={frame}
          updateFrame={updateFrame}
          onBlur={onFrameBlur}
        />
      ) : tab === 'sessions' ? (
        <SessionsTabContent
          sessions={campaign.sessions ?? []}
          npcs={campaign.npcs ?? []}
          locations={campaign.locations}
          quests={campaign.quests}
          organizations={campaign.organizations ?? []}
          campaignId={campaign.id}
          onSaveStart={onSaveStart}
          onPendingChange={onPendingChange}
          onSessionsChange={onSessionsChange}
        />
      ) : tab === 'characters' ? (
        <CharactersTabContent
          npcs={campaign.npcs ?? []}
          locations={campaign.locations}
          quests={campaign.quests}
          sessions={campaign.sessions}
          organizations={campaign.organizations ?? []}
          campaignId={campaign.id}
          onSaveStart={onSaveStart}
          onPendingChange={onPendingChange}
          onNPCsChange={onNPCsChange}
        />
      ) : tab === 'locations' ? (
        <LocationsTabContent
          locations={campaign.locations}
          npcs={campaign.npcs ?? []}
          quests={campaign.quests}
          sessions={campaign.sessions}
          organizations={campaign.organizations ?? []}
          campaignId={campaign.id}
          onSaveStart={onSaveStart}
          onPendingChange={onPendingChange}
          onLocationsChange={onLocationsChange}
        />
      ) : tab === 'quests' ? (
        <QuestsTabContent
          quests={campaign.quests}
          storyThreads={campaign.storyThreads ?? []}
          npcs={campaign.npcs ?? []}
          locations={campaign.locations}
          sessions={campaign.sessions}
          organizations={campaign.organizations ?? []}
          campaignId={campaign.id}
          onSaveStart={onSaveStart}
          onPendingChange={onPendingChange}
          onQuestsChange={onQuestsChange}
          onStoryThreadsChange={onStoryThreadsChange}
        />
      ) : tab === 'organizations' ? (
        <OrganizationsTabContent
          organizations={campaign.organizations ?? []}
          npcs={campaign.npcs ?? []}
          locations={campaign.locations}
          quests={campaign.quests}
          campaignId={campaign.id}
          onSaveStart={onSaveStart}
          onPendingChange={onPendingChange}
          onOrganizationsChange={onOrganizationsChange}
          onNPCsChange={onNPCsChange}
          onLocationsChange={onLocationsChange}
          onQuestsChange={onQuestsChange}
        />
      ) : tab === 'gm-tools' ? (
        <GMToolsTabContent
          campaignId={campaign.id}
          battles={campaign.battles ?? []}
          playerNames={(campaign.players ?? []).map(p => p.name)}
          sessionPrepChecklist={campaign.sessionPrepChecklist}
          onAddNPC={onAddNPC}
          onAddLocation={onAddLocation}
          onAddQuest={onAddQuest}
          onChecklistChange={onChecklistChange}
          onDeleteBattle={onDeleteBattle}
        />
      ) : tab === 'session-zero' ? (
        <SessionZeroTabContent
          frame={frame}
          updateFrame={updateFrame}
          sessionZero={campaign.sessionZero}
          onSessionZeroChange={onSessionZeroChange}
          onBlur={onFrameBlur}
        />
      ) : tab === 'homebrew' ? (
        <HomebrewTabContent campaignId={campaign.id} />
      ) : tab === 'beast-feast' && campaign.beastFeastEnabled ? (
        <BeastFeastTabContent campaignId={campaign.id} />
      ) : tab === 'calendar' && campaign.calendarEnabled ? (
        <CalendarTabContent
          campaign={campaign}
          setCampaign={setCampaign}
          markChanged={markChanged}
        />
      ) : tab === 'shop' && campaign.shopEnabled ? (
        <ShopSettingsPanel
          shopEnabled={campaign.shopEnabled ?? false}
          shopSettings={campaign.shopSettings}
          onUpdate={updates => {
            setCampaign(prev => (prev ? { ...prev, ...updates } : prev));
            markChanged();
          }}
        />
      ) : tab === 'players' ? (
        <PlayersTabContent
          campaign={campaign}
          inviteLink={inviteLink}
          onCopyInviteCode={onCopyInviteCode}
          onCopyInviteLink={onCopyInviteLink}
          onUpdatePartyInventory={onPartyInventoryChange}
          onUpdatePlayers={onPlayersChange}
        />
      ) : null}
    </Tabs>
  );
}
