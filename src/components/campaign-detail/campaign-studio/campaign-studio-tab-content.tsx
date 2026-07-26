import type { ReactNode } from 'react';

import {
  BeastFeastModuleGate,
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
import type { Campaign, CampaignFrame } from '@/lib/schemas/campaign';
import type { TabValue } from '@/routes/gm/campaigns/-campaign-detail/tab-config';

export type CampaignStudioContentProps = {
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
  onSaveEnd: () => void;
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
  onNavigateTab: (tab: TabValue) => void;
  onPhaseChange?: (phase: Campaign['phase']) => void;
  onStatusChange?: (status: Campaign['status']) => void;
  onNotesChange?: (notes: string) => void;
  focusMode?: boolean;
};

export function CampaignStudioTabContent(
  props: CampaignStudioContentProps
): ReactNode {
  const {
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
    onSaveEnd,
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
    onNavigateTab,
    onPhaseChange,
    onStatusChange,
    onNotesChange,
  } = props;

  const meta =
    onPhaseChange && onStatusChange && onNotesChange
      ? {
          phase: campaign.phase,
          status: campaign.status,
          notes: campaign.notes ?? '',
          onPhaseChange,
          onStatusChange,
          onNotesChange,
        }
      : undefined;
  const frameTabProps = {
    frame,
    updateFrame,
    onBlur: onFrameBlur,
    campaign,
    onNavigateTab,
    meta,
  };
  const changeHandlers = {
    onSaveStart,
    onPendingChange,
    onSaveEnd,
    onNPCsChange,
    onLocationsChange,
    onQuestsChange,
    onOrganizationsChange,
  };
  const entityRoster = {
    npcs: campaign.npcs ?? [],
    locations: campaign.locations,
    quests: campaign.quests,
    organizations: campaign.organizations ?? [],
  };

  const renderers: Record<TabValue, () => ReactNode> = {
    overview: () => <OverviewTabContent {...frameTabProps} />,
    world: () => <WorldTabContent {...frameTabProps} />,
    mechanics: () => <MechanicsTabContent {...frameTabProps} />,
    sessions: () => (
      <SessionsTabContent
        sessions={campaign.sessions ?? []}
        {...entityRoster}
        campaignId={campaign.id}
        {...changeHandlers}
        onSessionsChange={onSessionsChange}
      />
    ),
    characters: () => (
      <CharactersTabContent
        {...entityRoster}
        sessions={campaign.sessions}
        campaignId={campaign.id}
        {...changeHandlers}
      />
    ),
    locations: () => (
      <LocationsTabContent
        {...entityRoster}
        sessions={campaign.sessions}
        campaignId={campaign.id}
        {...changeHandlers}
      />
    ),
    quests: () => (
      <QuestsTabContent
        {...entityRoster}
        storyThreads={campaign.storyThreads ?? []}
        sessions={campaign.sessions}
        campaignId={campaign.id}
        {...changeHandlers}
        onStoryThreadsChange={onStoryThreadsChange}
      />
    ),
    organizations: () => (
      <OrganizationsTabContent
        {...entityRoster}
        campaignId={campaign.id}
        {...changeHandlers}
      />
    ),
    'gm-tools': () => (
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
    ),
    'session-zero': () => (
      <SessionZeroTabContent
        campaignId={campaign.id}
        frame={frame}
        updateFrame={updateFrame}
        onBlur={onFrameBlur}
        sessionZero={campaign.sessionZero}
        onSessionZeroChange={onSessionZeroChange}
      />
    ),
    homebrew: () => <HomebrewTabContent campaignId={campaign.id} />,
    'beast-feast': () =>
      campaign.beastFeastEnabled ? (
        <BeastFeastTabContent campaignId={campaign.id} />
      ) : (
        <BeastFeastModuleGate />
      ),
    calendar: () =>
      campaign.calendarEnabled ? (
        <CalendarTabContent
          campaign={campaign}
          setCampaign={setCampaign}
          markChanged={markChanged}
        />
      ) : null,
    shop: () =>
      campaign.shopEnabled ? (
        <ShopSettingsPanel
          shopEnabled={campaign.shopEnabled ?? false}
          shopSettings={campaign.shopSettings}
          onUpdate={updates => {
            setCampaign(prev => (prev ? { ...prev, ...updates } : prev));
            markChanged();
          }}
        />
      ) : null,
    players: () => (
      <PlayersTabContent
        campaign={campaign}
        inviteLink={inviteLink}
        onCopyInviteCode={onCopyInviteCode}
        onCopyInviteLink={onCopyInviteLink}
        onUpdatePartyInventory={onPartyInventoryChange}
        onUpdatePlayers={onPlayersChange}
      />
    ),
  };

  return renderers[tab]();
}
