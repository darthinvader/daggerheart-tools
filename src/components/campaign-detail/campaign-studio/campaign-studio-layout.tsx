import { useState } from 'react';

import type {
  Campaign,
  CampaignFrame,
  CampaignPhase,
} from '@/lib/schemas/campaign';
import { cn } from '@/lib/utils';
import type { TabValue } from '@/routes/gm/campaigns/-campaign-detail/tab-config';

import { CampaignStudioContent } from './campaign-studio-content';
import {
  CampaignStudioMobileNav,
  CampaignStudioSidebar,
} from './campaign-studio-sidebar';
import { CampaignStudioToolbar } from './campaign-studio-toolbar';

type SaveStatus = 'saved' | 'unsaved' | 'saving';

export type CampaignStudioLayoutProps = {
  tab: TabValue;
  setActiveTab: (value: TabValue) => void;
  frame: CampaignFrame;
  updateFrame: (updates: Partial<CampaignFrame>) => void;
  onFrameBlur: () => void;
  campaign: Campaign;
  inviteLink: string;
  onCopyInviteCode: () => void;
  onCopyInviteLink: () => void;
  onBack: () => void;
  saving: boolean;
  hasChanges: boolean;
  saveStatus: SaveStatus;
  onSave: () => void;
  onNameChange: (value: string) => void;
  onNameBlur: () => void;
  onPhaseChange?: (
    phase: import('@/lib/schemas/campaign').CampaignPhase
  ) => void;
  onBeastFeastToggle?: (enabled: boolean) => void;
  onCalendarToggle?: (enabled: boolean) => void;
  onShopToggle?: (enabled: boolean) => void;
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

const studioContentPadding = 'px-4 py-5 lg:px-6 xl:px-8';

export function CampaignStudioLayout({
  tab,
  setActiveTab,
  frame,
  updateFrame,
  onFrameBlur,
  campaign,
  inviteLink,
  onCopyInviteCode,
  onCopyInviteLink,
  onBack,
  saving,
  hasChanges,
  saveStatus,
  onSave,
  onNameChange,
  onNameBlur,
  onPhaseChange,
  onBeastFeastToggle,
  onCalendarToggle,
  onShopToggle,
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
}: CampaignStudioLayoutProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <div className="campaign-studio has-bottom-nav flex min-h-0 w-full flex-1 flex-col overflow-hidden">
      <CampaignStudioToolbar
        campaign={campaign}
        activeTab={tab}
        saving={saving}
        hasChanges={hasChanges}
        saveStatus={saveStatus}
        onBack={onBack}
        onNameChange={onNameChange}
        onNameBlur={onNameBlur}
        onCopyInviteCode={onCopyInviteCode}
        onSave={onSave}
        onPhaseChange={onPhaseChange}
        onBeastFeastToggle={onBeastFeastToggle}
        onCalendarToggle={onCalendarToggle}
        onShopToggle={onShopToggle}
      />

      <div
        className={cn(
          'campaign-studio-split min-h-0 flex-1 overflow-hidden',
          sidebarCollapsed && 'campaign-studio-split--collapsed'
        )}
      >
        <CampaignStudioSidebar
          campaign={campaign}
          activeTab={tab}
          onTabChange={setActiveTab}
          collapsed={sidebarCollapsed}
          onCollapse={() => setSidebarCollapsed(true)}
          onExpand={() => setSidebarCollapsed(false)}
        />

        <main
          className={cn(
            'campaign-studio-content bg-background lg:bg-muted/10 min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain pb-24 lg:pb-5',
            studioContentPadding
          )}
        >
          <CampaignStudioContent
            tab={tab}
            frame={frame}
            updateFrame={updateFrame}
            onFrameBlur={onFrameBlur}
            campaign={campaign}
            inviteLink={inviteLink}
            onCopyInviteCode={onCopyInviteCode}
            onCopyInviteLink={onCopyInviteLink}
            onSaveStart={onSaveStart}
            onPendingChange={onPendingChange}
            onSessionsChange={onSessionsChange}
            onNPCsChange={onNPCsChange}
            onLocationsChange={onLocationsChange}
            onQuestsChange={onQuestsChange}
            onStoryThreadsChange={onStoryThreadsChange}
            onOrganizationsChange={onOrganizationsChange}
            onAddNPC={onAddNPC}
            onAddLocation={onAddLocation}
            onAddQuest={onAddQuest}
            onChecklistChange={onChecklistChange}
            onSessionZeroChange={onSessionZeroChange}
            onDeleteBattle={onDeleteBattle}
            onPartyInventoryChange={onPartyInventoryChange}
            onPlayersChange={onPlayersChange}
            setCampaign={setCampaign}
            markChanged={markChanged}
          />
        </main>
      </div>

      <CampaignStudioMobileNav
        campaign={campaign}
        activeTab={tab}
        onTabChange={setActiveTab}
      />
    </div>
  );
}
