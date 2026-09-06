import { Link, useNavigate } from '@tanstack/react-router';
import { useCallback, useEffect } from 'react';

import { loadCreationDismissed } from '@/components/character-creation/creation-mode';
import { Button } from '@/components/ui/button';
import { useUndoShortcuts } from '@/lib/undo';

import { CharacterSheetLayout } from './character-sheet-layout';
import { CharacterSyncConflictBanner } from './character-sync-conflict-banner';
import { useCampaignManagement } from './use-campaign-management';
import { useCharacterCloudRealtime } from './use-character-cloud-realtime';
import { useCharacterSheetWithApi } from './use-character-sheet-api';
import { useUndoableCharacterState } from './use-undoable-character-state';

interface CharacterSheetProps {
  characterId: string;
  activeTab: string;
  activeZone?: string;
  onTabChange: (tab: string, zone?: string) => void;
  readOnly?: boolean;
}

function LoadingSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="skeleton-wave h-8 w-48 rounded-lg" />
        <div className="skeleton-wave h-8 w-24 rounded-lg" />
      </div>
      <div className="skeleton-wave h-12 w-full rounded-lg" />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="skeleton-wave h-64 w-full rounded-xl" />
        <div className="skeleton-wave h-64 w-full rounded-xl" />
      </div>
      <div className="skeleton-wave h-48 w-full rounded-xl" />
    </div>
  );
}

function ErrorDisplay({
  error,
  characterId,
}: {
  error: Error;
  characterId: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="rounded-lg border border-red-200 bg-red-50 p-6 dark:border-red-900 dark:bg-red-950">
        <h2 className="mb-2 text-xl font-semibold text-red-800 dark:text-red-200">
          Failed to load character
        </h2>
        <p className="mb-4 text-red-600 dark:text-red-300">{error.message}</p>
        <p className="mb-4 text-sm text-red-500 dark:text-red-400">
          Character ID: {characterId}
        </p>
        <div className="flex justify-center gap-2">
          <Button variant="outline" asChild>
            <Link to="/character">← Back to Characters</Link>
          </Button>
          <Button onClick={() => window.location.reload()}>Retry</Button>
        </div>
      </div>
    </div>
  );
}

export function CharacterSheet({
  characterId,
  activeTab,
  activeZone,
  onTabChange,
  readOnly = false,
}: CharacterSheetProps) {
  const navigate = useNavigate();
  const {
    state,
    handlers,
    isLoading,
    error,
    isNewCharacter,
    isLevelUpOpen,
    setIsLevelUpOpen,
    handleLevelUpConfirm,
    currentTraitsForModal,
    currentExperiencesForModal,
    ownedCardNames,
    isSaving,
    lastSaved,
    isHydrated,
  } = useCharacterSheetWithApi(characterId, { readOnly });

  // Wrap handlers with undo/redo capability
  const { undoHandlers, undoActions, pushUndo } = useUndoableCharacterState(
    state,
    handlers,
    { enabled: !readOnly }
  );

  // Wrap level-up with a single undo entry
  const undoableLevelUpConfirm = useCallback(
    (result: import('@/components/level-up').LevelUpResult) => {
      pushUndo(`Level up to ${result.newLevel}`);
      handleLevelUpConfirm(result);
    },
    [pushUndo, handleLevelUpConfirm]
  );

  // Register keyboard shortcuts (Ctrl+Z / Ctrl+Shift+Z)
  useUndoShortcuts({
    onUndo: undoActions.undo,
    onRedo: undoActions.redo,
    enabled: !readOnly,
  });

  // Campaign management (queries, mutations, derived state)
  const campaignMgmt = useCampaignManagement({
    characterId,
    characterName: state.identity.name,
  });

  useCharacterCloudRealtime(characterId, { readOnly });

  // Named callbacks for stable references
  const handleLevelUpClose = useCallback(() => {
    setIsLevelUpOpen(false);
  }, [setIsLevelUpOpen]);

  // New characters build on the dedicated creation page — bounce there
  // instead of opening the sheet. 'Finish later' sets a dismissal so the
  // sheet stays open with a resume banner instead of the redirect.
  const creationDismissed = loadCreationDismissed(characterId);
  const shouldRedirectToCreation =
    isHydrated && isNewCharacter && !readOnly && !creationDismissed;
  const showResumeSetupBanner =
    isHydrated && isNewCharacter && !readOnly && creationDismissed;

  useEffect(() => {
    if (shouldRedirectToCreation) {
      void navigate({
        to: '/character/$characterId/create',
        params: { characterId },
        replace: true,
      });
    }
  }, [shouldRedirectToCreation, navigate, characterId]);

  if (isLoading || shouldRedirectToCreation) {
    return (
      <div className="container mx-auto py-8">
        <LoadingSkeleton />
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto py-8">
        <ErrorDisplay error={error as Error} characterId={characterId} />
      </div>
    );
  }

  return (
    <>
      {showResumeSetupBanner && (
        <div className="bg-muted/50 shrink-0 border-b">
          <div className="flex items-center justify-between gap-2 px-4 py-1.5 text-xs sm:text-sm lg:px-5 xl:px-6">
            <span className="text-muted-foreground">
              Character setup isn't complete.
            </span>
            <Button variant="outline" size="sm" asChild className="h-7 text-xs">
              <Link
                to="/character/$characterId/create"
                params={{ characterId }}
              >
                Resume setup
              </Link>
            </Button>
          </div>
        </div>
      )}
      <div className="shrink-0 px-4 pt-2 lg:px-5 xl:px-6">
        <CharacterSyncConflictBanner
          characterId={characterId}
          readOnly={readOnly}
        />
      </div>
      <CharacterSheetLayout
        activeTab={activeTab}
        activeZone={activeZone}
        handlers={undoHandlers}
        isHydrated={isHydrated}
        isLevelUpOpen={isLevelUpOpen}
        isSaving={isSaving}
        lastSaved={lastSaved}
        onLevelUp={undoHandlers.onLevelUp}
        onLevelUpClose={handleLevelUpClose}
        onTabChange={onTabChange}
        readOnly={readOnly}
        state={state}
        undoActions={undoActions}
        handleLevelUpConfirm={undoableLevelUpConfirm}
        currentExperiencesForModal={currentExperiencesForModal}
        currentTraitsForModal={currentTraitsForModal}
        ownedCardNames={ownedCardNames}
        campaignId={campaignMgmt.campaignId}
        campaignSummary={campaignMgmt.characterCampaigns}
        inviteCode={campaignMgmt.inviteCode}
        onInviteCodeChange={campaignMgmt.handleInviteCodeChange}
        onJoinCampaign={campaignMgmt.handleJoinCampaign}
        canJoinCampaign={campaignMgmt.canJoin}
        isJoiningCampaign={campaignMgmt.isJoiningCampaign}
        joinCampaignError={campaignMgmt.joinCampaignError}
        joinCampaignSuccess={campaignMgmt.joinCampaignSuccess}
        onUnlinkCampaign={campaignMgmt.handleUnlinkCampaign}
        isUnlinkingCampaign={campaignMgmt.isUnlinkingCampaign}
        campaign={campaignMgmt.activeCampaign}
        pushUndo={pushUndo}
        selectedCampaignId={campaignMgmt.selectedCampaignId}
        onSelectCampaign={campaignMgmt.onSelectCampaign}
      />
    </>
  );
}
