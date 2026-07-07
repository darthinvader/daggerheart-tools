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
import { getCampaignSectionGuide } from '@/lib/campaign-studio/section-guides';
import { getCampaignStudioSection } from '@/lib/campaign-studio/sections';
import type { Campaign, CampaignFrame } from '@/lib/schemas/campaign';
import { cn } from '@/lib/utils';
import type { TabValue } from '@/routes/gm/campaigns/-campaign-detail/tab-config';

import { CampaignStudioSectionGuide } from './campaign-studio-section-guide';
import { CampaignStudioSectionNav } from './campaign-studio-section-nav';
import { CampaignStudioTabHeader } from './campaign-studio-tab-header';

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
  focusMode = false,
}: CampaignStudioContentProps) {
  const section = getCampaignStudioSection(tab);
  const isFrameTab = FRAME_TABS.has(tab);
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
  const entityCount = section?.getCount?.(campaign);

  const content =
    tab === 'overview' ? (
      <OverviewTabContent {...frameTabProps} />
    ) : tab === 'world' ? (
      <WorldTabContent {...frameTabProps} />
    ) : tab === 'mechanics' ? (
      <MechanicsTabContent {...frameTabProps} />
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
        onSaveEnd={onSaveEnd}
        onSessionsChange={onSessionsChange}
        onNPCsChange={onNPCsChange}
        onLocationsChange={onLocationsChange}
        onQuestsChange={onQuestsChange}
        onOrganizationsChange={onOrganizationsChange}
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
        onSaveEnd={onSaveEnd}
        onNPCsChange={onNPCsChange}
        onLocationsChange={onLocationsChange}
        onQuestsChange={onQuestsChange}
        onOrganizationsChange={onOrganizationsChange}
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
        onSaveEnd={onSaveEnd}
        onLocationsChange={onLocationsChange}
        onNPCsChange={onNPCsChange}
        onQuestsChange={onQuestsChange}
        onOrganizationsChange={onOrganizationsChange}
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
        onSaveEnd={onSaveEnd}
        onQuestsChange={onQuestsChange}
        onStoryThreadsChange={onStoryThreadsChange}
        onNPCsChange={onNPCsChange}
        onLocationsChange={onLocationsChange}
        onOrganizationsChange={onOrganizationsChange}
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
        onSaveEnd={onSaveEnd}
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
        campaignId={campaign.id}
        frame={frame}
        updateFrame={updateFrame}
        onBlur={onFrameBlur}
        sessionZero={campaign.sessionZero}
        onSessionZeroChange={onSessionZeroChange}
      />
    ) : tab === 'homebrew' ? (
      <HomebrewTabContent campaignId={campaign.id} />
    ) : tab === 'beast-feast' ? (
      campaign.beastFeastEnabled ? (
        <BeastFeastTabContent campaignId={campaign.id} />
      ) : (
        <BeastFeastModuleGate />
      )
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
        'campaign-studio-pane w-full min-w-0',
        section && `campaign-studio-pane--${section.group}`
      )}
    >
      {section && !focusMode ? (
        <>
          <CampaignStudioTabHeader
            section={section}
            count={entityCount}
            nav={
              <CampaignStudioSectionNav
                campaign={campaign}
                activeTab={tab}
                onNavigate={onNavigateTab}
              />
            }
            className={isFrameTab ? undefined : 'mb-5'}
          />
          {(() => {
            const guide = getCampaignSectionGuide(tab);
            return guide ? (
              <CampaignStudioSectionGuide
                campaignId={campaign.id}
                tab={tab}
                guide={guide}
                className="mb-5"
              />
            ) : null;
          })()}
        </>
      ) : null}
      {content}
    </div>
  );
}
