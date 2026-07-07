/**
 * Campaign battle route — dialog/roster action handlers.
 *
 * Bridges `useBattleDialogState` + `useBattleRosterState` + `useCampaignBattle`
 * into the concrete callbacks the header/dialogs render.
 */
import { useCallback } from 'react';

import type {
  AdversaryTracker,
  CharacterTracker,
  EnvironmentTracker,
} from '@/components/battle-tracker/types';
import type { useBattleDialogState } from '@/components/battle-tracker/use-battle-tracker-state';
import type { useBattleRosterState } from '@/components/battle-tracker/use-battle-tracker-state';
import type { useCampaignBattle } from '@/components/battle-tracker/use-campaign-battle';
import { DEFAULT_CHARACTER_DRAFT } from '@/components/battle-tracker/utils';
import type { Adversary } from '@/lib/schemas/adversaries';
import type { BattleState } from '@/lib/schemas/battle';

export function useBattleDialogHandlers({
  rosterActions,
  rosterState,
  dialogState,
  dialogActions,
  campaignBattle,
  handleStateChange,
  editingAdversary,
  editingEnvironment,
}: {
  rosterActions: ReturnType<typeof useBattleRosterState>['rosterActions'];
  rosterState: ReturnType<typeof useBattleRosterState>['rosterState'];
  dialogState: ReturnType<typeof useBattleDialogState>['dialogState'];
  dialogActions: ReturnType<typeof useBattleDialogState>['dialogActions'];
  campaignBattle: ReturnType<typeof useCampaignBattle>;
  handleStateChange: (state: BattleState) => Promise<void>;
  editingAdversary: AdversaryTracker | null;
  editingEnvironment: EnvironmentTracker | null;
}) {
  const handleAddCharacter = useCallback(() => {
    const newId = rosterActions.addCharacter(dialogState.characterDraft);
    if (!newId) return;
    dialogActions.setCharacterDraft(DEFAULT_CHARACTER_DRAFT);
    dialogActions.setIsAddCharacterOpen(false);
  }, [rosterActions, dialogState.characterDraft, dialogActions]);

  const handleAddCampaignCharacter = useCallback(
    (tracker: CharacterTracker) => {
      rosterActions.setCharacters(prev => [...prev, tracker]);
      rosterActions.handleSelect(tracker);
      dialogActions.setIsAddCharacterOpen(false);
    },
    [rosterActions, dialogActions]
  );

  const handleAddAdversary = useCallback(
    (adversary: Parameters<typeof rosterActions.addAdversary>[0]) => {
      rosterActions.addAdversary(adversary);
      dialogActions.setIsAddAdversaryOpen(false);
    },
    [rosterActions, dialogActions]
  );

  const handleAddEnvironment = useCallback(
    (environment: Parameters<typeof rosterActions.addEnvironment>[0]) => {
      rosterActions.addEnvironment(environment);
      dialogActions.setIsAddEnvironmentOpen(false);
    },
    [rosterActions, dialogActions]
  );

  const handleSaveAdversary = useCallback(
    (updates: Partial<AdversaryTracker>) => {
      if (!editingAdversary) return;
      rosterActions.updateAdversary(editingAdversary.id, prev => ({
        ...prev,
        ...updates,
      }));
    },
    [editingAdversary, rosterActions]
  );

  const handleSaveEnvironment = useCallback(
    (updates: Partial<EnvironmentTracker>) => {
      if (!editingEnvironment) return;
      rosterActions.updateEnvironment(editingEnvironment.id, prev => ({
        ...prev,
        ...updates,
      }));
    },
    [editingEnvironment, rosterActions]
  );

  const handleManualSave = useCallback(async () => {
    const state = campaignBattle.toBattleState();
    await handleStateChange(state);
  }, [campaignBattle, handleStateChange]);

  const handleReduceAllCountdowns = useCallback(() => {
    rosterState.environments.forEach(env => {
      if (env.countdownEnabled && (env.countdown ?? 0) > 0) {
        rosterActions.updateEnvironment(env.id, e => ({
          ...e,
          countdown: Math.max(0, (e.countdown ?? 0) - 1),
        }));
      }
    });
    rosterState.adversaries.forEach(adv => {
      if (adv.countdownEnabled && (adv.countdown ?? 0) > 0) {
        rosterActions.updateAdversary(adv.id, a => ({
          ...a,
          countdown: Math.max(0, (a.countdown ?? 0) - 1),
        }));
      }
    });
  }, [rosterState.environments, rosterState.adversaries, rosterActions]);

  const handleAddFromWizard = useCallback(
    (adversaries: Array<{ adversary: Adversary; count: number }>) => {
      for (const { adversary, count } of adversaries) {
        for (let i = 0; i < count; i++) {
          rosterActions.addAdversary(adversary);
          dialogActions.setIsAddAdversaryOpen(false);
        }
      }
    },
    [rosterActions, dialogActions]
  );

  return {
    handleAddCharacter,
    handleAddCampaignCharacter,
    handleAddAdversary,
    handleAddEnvironment,
    handleSaveAdversary,
    handleSaveEnvironment,
    handleManualSave,
    handleReduceAllCountdowns,
    handleAddFromWizard,
  };
}
