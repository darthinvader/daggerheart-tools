// Campaign battle tracker route - auto-saves battles to campaign
//
// Route definition + page orchestration live here; sub-views and handlers
// are in the `-campaign-battle/` subfolder (roster layout, dialogs, header,
// initial-load effect, dialog handler bridge).

import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { Swords } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

import { GMResourcesBar } from '@/components/battle-tracker/gm-resources-bar';
import type {
  AdversaryTracker,
  EnvironmentTracker,
} from '@/components/battle-tracker/types';
import { useBattleDialogState } from '@/components/battle-tracker/use-battle-tracker-state';
import { useCampaignBattle } from '@/components/battle-tracker/use-campaign-battle';
import { useCharacterRealtimeSync } from '@/components/battle-tracker/use-character-realtime';
import { useUndoableRosterState } from '@/components/battle-tracker/use-undoable-roster-state';
import { GmWorkspacePage } from '@/components/gm/gm-workspace-page';
import { Button } from '@/components/ui/button';
import { RouteErrorFallback } from '@/components/ui/route-error-fallback';
import { getCampaign } from '@/features/campaigns/campaign-storage';
import { useUndoShortcuts } from '@/lib/undo';

import { BattleDialogs } from './-campaign-battle/battle-dialogs';
import { CampaignBattleHeader } from './-campaign-battle/battle-header';
import { BattleRosterLayout } from './-campaign-battle/battle-roster-layout';
import { useBattleDialogHandlers } from './-campaign-battle/use-battle-dialog-handlers';
import { useInitialBattleLoad } from './-campaign-battle/use-initial-battle-load';
import { useCampaignBattleState } from './-use-campaign-battle-state';
import { useLinkedCharacterRefresh } from './-use-linked-character-refresh';

export const Route = createFileRoute('/gm/campaigns/$id/battle')({
  component: CampaignBattlePage,
  errorComponent: ({ error }) => <RouteErrorFallback error={error} />,
  validateSearch: (
    search: Record<string, unknown>
  ): { battleId?: string; new?: boolean } => {
    return {
      battleId: search.battleId as string | undefined,
      new: search.new === true || search.new === 'true',
    };
  },
  loader: async ({ params }) => {
    const campaign = await getCampaign(params.id);
    return { campaign };
  },
});

function CampaignBattlePage() {
  const { campaign: initialCampaign } = Route.useLoaderData();
  const { id: campaignId } = Route.useParams();
  const { battleId: initialBattleId, new: isNewBattle } = Route.useSearch();
  const navigate = useNavigate();

  const campaignBattleRef = useRef<ReturnType<typeof useCampaignBattle> | null>(
    null
  );

  const {
    campaign,
    isSaving,
    hasLoadedInitialBattle,
    setHasLoadedInitialBattle,
    handleStateChange,
  } = useCampaignBattleState({
    initialCampaign,
    campaignId,
    initialBattleId,
    navigate,
    campaignBattleRef,
  });

  const { rosterState, rosterActions, undoActions } = useUndoableRosterState();
  const { dialogState, dialogActions } = useBattleDialogState(campaignId);

  useUndoShortcuts({
    onUndo: undoActions.undo,
    onRedo: undoActions.redo,
  });

  useCharacterRealtimeSync(
    rosterState.characters,
    rosterActions.updateCharacter
  );

  useLinkedCharacterRefresh({
    characters: rosterState.characters,
    updateCharacter: rosterActions.updateCharacter,
    hasLoadedInitialBattle,
  });

  const [editingAdversary, setEditingAdversary] =
    useState<AdversaryTracker | null>(null);
  const [editingEnvironment, setEditingEnvironment] =
    useState<EnvironmentTracker | null>(null);
  const [isFightBuilderOpen, setIsFightBuilderOpen] = useState(false);

  const campaignBattle = useCampaignBattle(rosterState, rosterActions, {
    campaignId,
    battleId: initialBattleId,
    autoSaveDebounceMs: 3000,
    onStateChange: handleStateChange,
  });

  useEffect(() => {
    campaignBattleRef.current = campaignBattle;
  }, [campaignBattle]);

  useInitialBattleLoad({
    campaign,
    initialBattleId,
    isNewBattle,
    campaignId,
    hasLoadedInitialBattle,
    setHasLoadedInitialBattle,
    rosterActions,
    loadBattleState: campaignBattle.loadBattleState,
    resetBattle: campaignBattle.resetBattle,
    navigate,
  });

  const existingCharacterIds = useMemo(
    () =>
      rosterState.characters
        .map(c => c.sourceCharacterId)
        .filter((id): id is string => Boolean(id)),
    [rosterState.characters]
  );

  const {
    handleAddCharacter,
    handleAddCampaignCharacter,
    handleAddAdversary,
    handleAddEnvironment,
    handleSaveAdversary,
    handleSaveEnvironment,
    handleManualSave,
    handleReduceAllCountdowns,
    handleAddFromWizard,
  } = useBattleDialogHandlers({
    rosterActions,
    rosterState,
    dialogState,
    dialogActions,
    campaignBattle,
    handleStateChange,
    editingAdversary,
    editingEnvironment,
  });

  if (!campaign) {
    return (
      <div className="container mx-auto px-4 py-8">
        <p className="text-muted-foreground">Campaign not found.</p>
        <Button asChild className="mt-4">
          <Link to="/gm/campaigns">Back to Campaigns</Link>
        </Button>
      </div>
    );
  }

  return (
    <GmWorkspacePage
      immersive
      icon={Swords}
      tone="rose"
      title={campaign.name}
      bodyClassName="flex min-h-0 flex-col"
    >
      <div className="battle-workspace flex min-h-0 flex-1 flex-col px-3 py-3 sm:px-5 lg:px-6">
        <CampaignBattleHeader
          campaign={campaign}
          battleName={campaignBattle.name}
          status={campaignBattle.status}
          isDirty={campaignBattle.isDirty}
          isSaving={isSaving}
          onNameChange={campaignBattle.setBattleName}
          onStart={campaignBattle.startBattle}
          onPause={campaignBattle.pauseBattle}
          onEnd={campaignBattle.endBattle}
          onSave={handleManualSave}
          onAddCharacter={() => dialogActions.setIsAddCharacterOpen(true)}
          onAddAdversary={() => dialogActions.setIsAddAdversaryOpen(true)}
          onOpenFightBuilder={() => setIsFightBuilderOpen(true)}
          stats={{
            round: rosterState.currentRound,
            pcCount: rosterState.characters.length,
            adversaryCount: rosterState.adversaries.length,
            environmentCount: rosterState.environments.length,
          }}
        />

        <GMResourcesBar
          characterCount={rosterState.characters.length}
          environments={rosterState.environments}
          adversaries={rosterState.adversaries}
          fearPool={rosterState.fearPool}
          maxFear={rosterState.maxFear}
          selection={rosterState.selection}
          spotlight={rosterState.spotlight}
          useMassiveThreshold={rosterState.useMassiveThreshold}
          undoActions={undoActions}
          onFearChange={rosterActions.setFearPool}
          onUseMassiveThresholdChange={rosterActions.setUseMassiveThreshold}
          onAddEnvironment={() => dialogActions.setIsAddEnvironmentOpen(true)}
          onSelectEnvironment={rosterActions.handleSelect}
          onRemoveEnvironment={rosterActions.handleRemove}
          onSpotlightEnvironment={rosterActions.handleSpotlight}
          onEditEnvironment={setEditingEnvironment}
          onEnvironmentChange={rosterActions.updateEnvironment}
          onAdversaryChange={rosterActions.updateAdversary}
          onReduceAllCountdowns={handleReduceAllCountdowns}
        />

        <BattleRosterLayout
          rosterState={rosterState}
          rosterActions={rosterActions}
          setEditingAdversary={setEditingAdversary}
          onAddCharacterClick={() => dialogActions.setIsAddCharacterOpen(true)}
          onAddAdversaryClick={() => dialogActions.setIsAddAdversaryOpen(true)}
        />

        <BattleDialogs
          dialogState={dialogState}
          dialogActions={dialogActions}
          campaignPlayers={campaign.players ?? []}
          existingCharacterIds={existingCharacterIds}
          selectedAdversary={editingAdversary}
          selectedEnvironment={editingEnvironment}
          isFightBuilderOpen={isFightBuilderOpen}
          currentCharacterCount={rosterState.characters.length}
          onAddCampaignCharacter={handleAddCampaignCharacter}
          onAddManualCharacter={handleAddCharacter}
          onAddAdversary={handleAddAdversary}
          onAddEnvironment={handleAddEnvironment}
          onSaveAdversary={handleSaveAdversary}
          onSaveEnvironment={handleSaveEnvironment}
          onCloseAdversaryEdit={() => setEditingAdversary(null)}
          onCloseEnvironmentEdit={() => setEditingEnvironment(null)}
          onCloseFightBuilder={() => setIsFightBuilderOpen(false)}
          onAddFromWizard={handleAddFromWizard}
        />
      </div>
    </GmWorkspacePage>
  );
}
