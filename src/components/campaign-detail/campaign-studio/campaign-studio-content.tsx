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
import { getCampaignStudioSection } from '@/lib/campaign-studio/sections';
import type { Campaign, CampaignFrame } from '@/lib/schemas/campaign';
import { cn } from '@/lib/utils';
import type { TabValue } from '@/routes/gm/campaigns/-campaign-detail/tab-config';

const FRAME_TABS = new Set<TabValue>([
  'overview',
  'world',
  'mechanics',
  'session-zero',
]);

type CampaignStudioContentProps = {
  tab: TabValue;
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

export function CampaignStudioContent({
  tab,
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
}: CampaignStudioContentProps) {
  const section = getCampaignStudioSection(tab);
  const isFrameTab = FRAME_TABS.has(tab);

  const content =
    tab === 'overview' ? (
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
    ) : null;

  return (
    <div
      key={tab}
      className={cn(
        'campaign-studio-pane',
        isFrameTab && 'campaign-studio-pane--frame mx-auto max-w-4xl'
      )}
    >
      {section && isFrameTab ? (
        <div className="mb-5 space-y-1">
          <h2 className="text-lg font-semibold tracking-tight">
            {section.label}
          </h2>
          <p className="text-muted-foreground text-sm">{section.summary}</p>
        </div>
      ) : null}
      {content}
    </div>
  );
}
