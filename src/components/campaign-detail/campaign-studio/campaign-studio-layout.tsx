import { useEffect, useState } from 'react';

import { CampaignContentImportDialog } from '@/components/campaign-detail/campaign-studio/campaign-content-import-dialog';
import { CampaignStudioFocusChrome } from '@/components/campaign-detail/campaign-studio/campaign-studio-focus-chrome';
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
  onPhaseChange?: (phase: CampaignPhase) => void;
  onStatusChange?: (status: Campaign['status']) => void;
  onNotesChange?: (notes: string) => void;
  onBeastFeastToggle?: (enabled: boolean) => void;
  onCalendarToggle?: (enabled: boolean) => void;
  onShopToggle?: (enabled: boolean) => void;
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
  onCampaignReload?: () => void | Promise<void>;
  setCampaign: React.Dispatch<React.SetStateAction<Campaign | null>>;
  markChanged: () => void;
};

const studioContentPadding = 'px-3 py-4 sm:px-5 lg:px-8 xl:px-10';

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
  onStatusChange,
  onNotesChange,
  onBeastFeastToggle,
  onCalendarToggle,
  onShopToggle,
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
  onCampaignReload,
  setCampaign,
  markChanged,
}: CampaignStudioLayoutProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [importOpen, setImportOpen] = useState(false);

  const sidebarHidden = focusMode || sidebarCollapsed;

  const handleFrameImport = (nextFrame: CampaignFrame) => {
    setCampaign(current =>
      current ? { ...current, frame: nextFrame } : current
    );
    markChanged();
  };

  useEffect(() => {
    if (!focusMode) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setFocusMode(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [focusMode]);

  return (
    <div
      className={cn(
        'campaign-studio has-bottom-nav flex min-h-0 w-full flex-1 flex-col overflow-hidden',
        focusMode && 'campaign-studio--focus'
      )}
    >
      {focusMode ? (
        <CampaignStudioFocusChrome
          campaignName={campaign.name}
          activeTab={tab}
          saveStatus={saveStatus}
          hasChanges={hasChanges}
          saving={saving}
          onExitFocus={() => setFocusMode(false)}
          onSave={onSave}
        />
      ) : (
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
          onCopyInviteLink={onCopyInviteLink}
          onSave={onSave}
          onPhaseChange={onPhaseChange}
          onStatusChange={onStatusChange}
          onBeastFeastToggle={onBeastFeastToggle}
          onCalendarToggle={onCalendarToggle}
          onShopToggle={onShopToggle}
          focusMode={focusMode}
          onFocusModeChange={setFocusMode}
          onOpenImport={() => setImportOpen(true)}
        />
      )}

      <CampaignContentImportDialog
        open={importOpen}
        onOpenChange={setImportOpen}
        campaign={campaign}
        onFrameImport={handleFrameImport}
        onEntitiesImported={async () => {
          if (onCampaignReload) await onCampaignReload();
        }}
      />

      <div
        className={cn(
          'campaign-studio-split min-h-0 flex-1 overflow-hidden',
          sidebarHidden && !focusMode && 'campaign-studio-split--collapsed',
          focusMode && 'campaign-studio-split--focus'
        )}
      >
        {!focusMode ? (
          <CampaignStudioSidebar
            campaign={campaign}
            activeTab={tab}
            onTabChange={setActiveTab}
            collapsed={sidebarCollapsed}
            onCollapse={() => setSidebarCollapsed(true)}
            onExpand={() => setSidebarCollapsed(false)}
          />
        ) : null}

        <main
          className={cn(
            'campaign-studio-content bg-muted/10 relative min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain',
            focusMode
              ? 'campaign-studio-content--focus px-4 py-5 sm:px-6 lg:px-10 xl:px-12'
              : studioContentPadding,
            !focusMode && 'pb-24 lg:pb-6'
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
            onSaveEnd={onSaveEnd}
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
            onNavigateTab={setActiveTab}
            onPhaseChange={onPhaseChange}
            onStatusChange={onStatusChange}
            onNotesChange={onNotesChange}
            focusMode={focusMode}
          />
        </main>
      </div>

      {!focusMode ? (
        <CampaignStudioMobileNav
          campaign={campaign}
          activeTab={tab}
          onTabChange={setActiveTab}
        />
      ) : null}
    </div>
  );
}
