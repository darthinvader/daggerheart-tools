// Campaign detail route — thin shell.
//
// Route config + the CampaignDetailPage component live here; state hooks,
// tab bar, payload builders, and loading/not-found states live in the
// `-campaign-detail/` subfolder.

import {
  createFileRoute,
  type ErrorComponentProps,
  Outlet,
  useMatches,
  useNavigate,
} from '@tanstack/react-router';
import { useCallback, useEffect, useMemo } from 'react';
import { z } from 'zod';

import { CampaignHeader } from '@/components/campaign-detail';
import { RouteErrorFallback } from '@/components/ui/route-error-fallback';
import { copyToClipboard } from '@/lib/utils';

import {
  CampaignLoadingState,
  CampaignNotFoundState,
} from './-campaign-detail/campaign-detail-states';
import { CampaignTabs } from './-campaign-detail/campaign-tabs';
import { type TabValue, validTabs } from './-campaign-detail/tab-config';
import { useCampaignDetailState } from './-campaign-detail/use-campaign-detail-state';

export const Route = createFileRoute('/gm/campaigns/$id')({
  component: CampaignDetailPage,
  errorComponent: ({ error }: ErrorComponentProps) => (
    <RouteErrorFallback error={error} />
  ),
  validateSearch: z.object({
    tab: z.enum(validTabs).catch('overview'),
  }),
});

function CampaignDetailPage() {
  const { id } = Route.useParams();
  const { tab } = Route.useSearch();
  const navigate = useNavigate();
  const matches = useMatches();

  // Check if there's a child route (e.g., /battle) that should be rendered
  const hasChildRoute = matches.some(
    match =>
      match.routeId !== '/gm/campaigns/$id' &&
      match.routeId.startsWith('/gm/campaigns/$id/')
  );

  // All hooks must be called before any conditional returns
  const {
    campaign,
    loading,
    saving,
    hasChanges,
    saveStatus,
    updateFrame,
    handleSave,
    handleNameChange,
    handlePhaseChange,
    handleBeastFeastToggle,
    handleCalendarToggle,
    handleShopToggle,
    setCampaign,
    markChanged,
    handleChecklistChange,
    handleSessionZeroChange,
    handleDeleteBattle,
    handlePartyInventoryChange,
    handlePlayersChange,
    handleAddNPCFromGenerator,
    handleAddLocationFromGenerator,
    handleAddQuestFromGenerator,
    handleDirectSaveChange,
    markSaving,
    markPendingChange,
  } = useCampaignDetailState(id, tab, hasChildRoute);

  const setActiveTab = useCallback(
    (newTab: string) => {
      navigate({
        to: '/gm/campaigns/$id',
        params: { id },
        search: { tab: newTab as TabValue },
        replace: true,
      });
    },
    [id, navigate]
  );

  const handleBack = useCallback(() => {
    navigate({ to: '/gm/campaigns' });
  }, [navigate]);

  const copyInviteCode = useCallback(async () => {
    if (campaign?.inviteCode) {
      await copyToClipboard(campaign.inviteCode, 'Invite code copied');
    }
  }, [campaign]);

  const inviteLink = useMemo(() => {
    if (!campaign?.inviteCode) return '';
    if (typeof window === 'undefined') return '';
    return `${window.location.origin}/campaigns/join?code=${encodeURIComponent(
      campaign.inviteCode
    )}`;
  }, [campaign?.inviteCode]);

  const copyInviteLink = useCallback(async () => {
    if (inviteLink) {
      await copyToClipboard(inviteLink, 'Invite link copied');
    }
  }, [inviteLink]);

  // Ctrl+S / Cmd+S keyboard shortcut to force-save
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        handleSave();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [handleSave]);

  // Now we can have conditional returns after all hooks are called

  // If there's a child route, render the Outlet to display it
  if (hasChildRoute) {
    return <Outlet />;
  }

  if (loading) {
    return <CampaignLoadingState />;
  }

  if (!campaign) {
    return <CampaignNotFoundState onBack={handleBack} />;
  }

  const frame = campaign.frame;

  return (
    <div className="container mx-auto px-4 py-4">
      {/* Header */}
      <CampaignHeader
        campaign={campaign}
        saving={saving}
        hasChanges={hasChanges}
        saveStatus={saveStatus}
        onBack={handleBack}
        onNameChange={handleNameChange}
        onNameBlur={handleSave}
        onCopyInviteCode={copyInviteCode}
        onSave={handleSave}
        onPhaseChange={handlePhaseChange}
        onBeastFeastToggle={handleBeastFeastToggle}
        onCalendarToggle={handleCalendarToggle}
        onShopToggle={handleShopToggle}
      />

      <CampaignTabs
        tab={tab}
        setActiveTab={setActiveTab}
        frame={frame}
        updateFrame={updateFrame}
        onFrameBlur={handleSave}
        campaign={campaign}
        inviteLink={inviteLink}
        onCopyInviteCode={copyInviteCode}
        onCopyInviteLink={copyInviteLink}
        onSaveStart={markSaving}
        onPendingChange={markPendingChange}
        onSessionsChange={handleDirectSaveChange}
        onNPCsChange={handleDirectSaveChange}
        onLocationsChange={handleDirectSaveChange}
        onQuestsChange={handleDirectSaveChange}
        onStoryThreadsChange={handleDirectSaveChange}
        onOrganizationsChange={handleDirectSaveChange}
        onAddNPC={handleAddNPCFromGenerator}
        onAddLocation={handleAddLocationFromGenerator}
        onAddQuest={handleAddQuestFromGenerator}
        onChecklistChange={handleChecklistChange}
        onSessionZeroChange={handleSessionZeroChange}
        onDeleteBattle={handleDeleteBattle}
        onPartyInventoryChange={handlePartyInventoryChange}
        onPlayersChange={handlePlayersChange}
        setCampaign={setCampaign}
        markChanged={markChanged}
      />
    </div>
  );
}
