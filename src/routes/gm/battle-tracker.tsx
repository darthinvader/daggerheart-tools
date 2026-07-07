import {
  createFileRoute,
  type ErrorComponentProps,
  useSearch,
} from '@tanstack/react-router';
import { Swords } from 'lucide-react';
import { useCallback } from 'react';
import { z } from 'zod';

import { BattleRosterGrid } from '@/components/battle-tracker/battle-roster-grid';
import { BattleWorkspaceHeader } from '@/components/battle-tracker/battle-workspace-header';
import { GMResourcesBar } from '@/components/battle-tracker/gm-resources-bar';
import { GmWorkspacePage } from '@/components/gm/gm-workspace-page';
import { RouteErrorFallback } from '@/components/ui/route-error-fallback';
import { useUndoShortcuts } from '@/lib/undo';

import { BattleDialogs, LinkCampaignDialog } from './-battle-tracker-sections';
import { useBattleTrackerPageState } from './-use-battle-tracker-page-state';

const searchSchema = z.object({
  battleId: z.string().optional(),
});

export const Route = createFileRoute('/gm/battle-tracker')({
  component: BattleTrackerPage,
  errorComponent: ({ error }: ErrorComponentProps) => (
    <RouteErrorFallback error={error} />
  ),
  validateSearch: search => searchSchema.parse(search),
});

function BattleTrackerPage() {
  const { battleId: initialBattleId } = useSearch({
    from: '/gm/battle-tracker',
  });

  const {
    rosterState,
    rosterActions,
    undoActions,
    dialogState,
    dialogActions,
    battleName,
    setBattleName,
    battleStatus,
    setBattleStatus,
    activeBattleId,
    campaigns,
    editingAdversary,
    setEditingAdversary,
    editingEnvironment,
    setEditingEnvironment,
    isFightBuilderOpen,
    setIsFightBuilderOpen,
    isLinkDialogOpen,
    setIsLinkDialogOpen,
    selectedCampaignId,
    setSelectedCampaignId,
    saveBattleMutation,
    linkToCampaignMutation,
    handleAddCharacter,
    handleAddAdversary,
    handleAddEnvironment,
    handleAddFromWizard,
    handleSaveAdversary,
    handleSaveEnvironment,
    handleNewBattle,
    handleReduceAllCountdowns,
    handleLinkToCampaign,
  } = useBattleTrackerPageState(initialBattleId);

  useUndoShortcuts({
    onUndo: undoActions.undo,
    onRedo: undoActions.redo,
  });

  const handleStartBattle = () => setBattleStatus('active');
  const handlePauseBattle = () => setBattleStatus('paused');
  const handleEndBattle = () => setBattleStatus('completed');

  const handleSave = useCallback(
    () => saveBattleMutation.mutate(),
    [saveBattleMutation]
  );
  const handleOpenLinkDialog = useCallback(
    () => setIsLinkDialogOpen(true),
    [setIsLinkDialogOpen]
  );
  const handleOpenAddCharacter = useCallback(
    () => dialogActions.setIsAddCharacterOpen(true),
    [dialogActions]
  );
  const handleOpenAddAdversary = useCallback(
    () => dialogActions.setIsAddAdversaryOpen(true),
    [dialogActions]
  );
  const handleOpenFightBuilder = useCallback(
    () => setIsFightBuilderOpen(true),
    [setIsFightBuilderOpen]
  );
  const handleOpenAddEnvironment = useCallback(
    () => dialogActions.setIsAddEnvironmentOpen(true),
    [dialogActions]
  );

  return (
    <GmWorkspacePage
      immersive
      icon={Swords}
      tone="rose"
      title="Quick battle"
      bodyClassName="flex min-h-0 flex-col"
    >
      <div className="battle-workspace flex min-h-0 flex-1 flex-col px-3 py-3 sm:px-5 lg:px-6">
        <BattleWorkspaceHeader
          mode="standalone"
          battleName={battleName}
          status={
            battleStatus as 'planning' | 'active' | 'paused' | 'completed'
          }
          activeBattleId={activeBattleId}
          campaigns={campaigns}
          isSaving={saveBattleMutation.isPending}
          isLinking={linkToCampaignMutation.isPending}
          onNameChange={setBattleName}
          onStart={handleStartBattle}
          onPause={handlePauseBattle}
          onEnd={handleEndBattle}
          onNewBattle={handleNewBattle}
          onSave={handleSave}
          onLinkClick={handleOpenLinkDialog}
          onAddCharacter={handleOpenAddCharacter}
          onAddAdversary={handleOpenAddAdversary}
          onOpenFightBuilder={handleOpenFightBuilder}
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
          onAddEnvironment={handleOpenAddEnvironment}
          onSelectEnvironment={rosterActions.handleSelect}
          onRemoveEnvironment={rosterActions.handleRemove}
          onSpotlightEnvironment={rosterActions.handleSpotlight}
          onEditEnvironment={setEditingEnvironment}
          onEnvironmentChange={rosterActions.updateEnvironment}
          onAdversaryChange={rosterActions.updateAdversary}
          onReduceAllCountdowns={handleReduceAllCountdowns}
        />

        <BattleRosterGrid
          rosterState={rosterState}
          rosterActions={rosterActions}
          onEditAdversary={setEditingAdversary}
          onAddCharacterClick={handleOpenAddCharacter}
          onAddAdversaryClick={handleOpenAddAdversary}
        />

        <BattleDialogs
          dialogState={dialogState}
          dialogActions={dialogActions}
          editingAdversary={editingAdversary}
          editingEnvironment={editingEnvironment}
          isFightBuilderOpen={isFightBuilderOpen}
          characterCount={rosterState.characters.length}
          onAddCharacter={handleAddCharacter}
          onAddAdversary={handleAddAdversary}
          onAddEnvironment={handleAddEnvironment}
          onAddFromWizard={handleAddFromWizard}
          onSaveAdversary={handleSaveAdversary}
          onSaveEnvironment={handleSaveEnvironment}
          setEditingAdversary={setEditingAdversary}
          setEditingEnvironment={setEditingEnvironment}
          setIsFightBuilderOpen={setIsFightBuilderOpen}
        />

        <LinkCampaignDialog
          isOpen={isLinkDialogOpen}
          campaigns={campaigns}
          selectedCampaignId={selectedCampaignId}
          isLinking={linkToCampaignMutation.isPending}
          onOpenChange={setIsLinkDialogOpen}
          onCampaignSelect={setSelectedCampaignId}
          onLink={handleLinkToCampaign}
        />
      </div>
    </GmWorkspacePage>
  );
}
