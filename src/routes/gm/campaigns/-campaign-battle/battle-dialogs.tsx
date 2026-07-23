/**
 * Campaign battle route — all modal dialogs (character, adversary,
 * environment, fight builder) in one fragment.
 */
import { CampaignCharacterDialog } from '@/components/battle-tracker/campaign-character-dialog';
import {
  EditAdversaryDialog,
  EditEnvironmentDialog,
} from '@/components/battle-tracker/edit-dialogs';
import { AddEnvironmentDialogEnhanced } from '@/components/battle-tracker/environment-dialog-enhanced';
import { FightBuilderWizard } from '@/components/battle-tracker/fight-builder-wizard';
import type {
  AdversaryTracker,
  CharacterTracker,
  EnvironmentTracker,
} from '@/components/battle-tracker/types';
import type { useBattleDialogState } from '@/components/battle-tracker/use-battle-tracker-state';
import type { useBattleRosterState } from '@/components/battle-tracker/use-battle-tracker-state';
import type { Adversary } from '@/lib/schemas/adversaries';
import type { Campaign } from '@/lib/schemas/campaign';

export function BattleDialogs({
  dialogState,
  dialogActions,
  campaignPlayers,
  existingCharacterIds,
  selectedAdversary,
  selectedEnvironment,
  isFightBuilderOpen,
  currentCharacterCount,
  onAddCampaignCharacter,
  onAddManualCharacter,
  onAddAdversary,
  onAddEnvironment,
  onSaveAdversary,
  onSaveEnvironment,
  onCloseAdversaryEdit,
  onCloseEnvironmentEdit,
  onCloseFightBuilder,
  onAddFromWizard,
}: {
  dialogState: ReturnType<typeof useBattleDialogState>['dialogState'];
  dialogActions: ReturnType<typeof useBattleDialogState>['dialogActions'];
  campaignPlayers: Campaign['players'];
  existingCharacterIds: string[];
  selectedAdversary: AdversaryTracker | null;
  selectedEnvironment: EnvironmentTracker | null;
  isFightBuilderOpen: boolean;
  currentCharacterCount: number;
  onAddCampaignCharacter: (tracker: CharacterTracker) => void;
  onAddManualCharacter: () => void;
  onAddAdversary: (
    adversary: Parameters<
      ReturnType<typeof useBattleRosterState>['rosterActions']['addAdversary']
    >[0]
  ) => void;
  onAddEnvironment: (
    environment: Parameters<
      ReturnType<typeof useBattleRosterState>['rosterActions']['addEnvironment']
    >[0]
  ) => void;
  onSaveAdversary: (updates: Partial<AdversaryTracker>) => void;
  onSaveEnvironment: (updates: Partial<EnvironmentTracker>) => void;
  onCloseAdversaryEdit: () => void;
  onCloseEnvironmentEdit: () => void;
  onCloseFightBuilder: () => void;
  onAddFromWizard: (
    adversaries: { adversary: Adversary; count: number }[]
  ) => void;
}) {
  return (
    <>
      <CampaignCharacterDialog
        isOpen={dialogState.isAddCharacterOpen}
        onOpenChange={dialogActions.setIsAddCharacterOpen}
        campaignPlayers={campaignPlayers ?? []}
        existingCharacterIds={existingCharacterIds}
        onAddCampaignCharacter={onAddCampaignCharacter}
        onAddManualCharacter={onAddManualCharacter}
        characterDraft={dialogState.characterDraft}
        onDraftChange={dialogActions.setCharacterDraft}
      />

      <FightBuilderWizard
        mode="quick"
        isOpen={dialogState.isAddAdversaryOpen}
        onOpenChange={dialogActions.setIsAddAdversaryOpen}
        adversariesPool={dialogState.filteredAdversaries}
        onAddAdversaries={items => {
          for (const { adversary, count } of items) {
            for (let i = 0; i < count; i++) onAddAdversary(adversary);
          }
        }}
      />

      <AddEnvironmentDialogEnhanced
        isOpen={dialogState.isAddEnvironmentOpen}
        environments={dialogState.filteredEnvironments}
        onOpenChange={dialogActions.setIsAddEnvironmentOpen}
        onAdd={onAddEnvironment}
      />

      <EditAdversaryDialog
        adversary={selectedAdversary}
        isOpen={selectedAdversary !== null}
        onOpenChange={open => !open && onCloseAdversaryEdit()}
        onSave={onSaveAdversary}
      />

      <EditEnvironmentDialog
        environment={selectedEnvironment}
        isOpen={selectedEnvironment !== null}
        onOpenChange={open => !open && onCloseEnvironmentEdit()}
        onSave={onSaveEnvironment}
      />

      <FightBuilderWizard
        isOpen={isFightBuilderOpen}
        onOpenChange={open => !open && onCloseFightBuilder()}
        onAddAdversaries={onAddFromWizard}
        currentCharacterCount={currentCharacterCount}
      />
    </>
  );
}
