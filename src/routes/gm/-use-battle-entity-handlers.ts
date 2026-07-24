/**
 * Battle entity handlers hook
 * Extracted handlers for adding/updating characters, adversaries, and environments
 */
import { useCallback } from 'react';
import { toast } from 'sonner';

import type {
  AdversaryTracker,
  EnvironmentTracker,
} from '@/components/battle-tracker/types';
import {
  useBattleDialogState,
  useBattleRosterState,
} from '@/components/battle-tracker/use-battle-tracker-state';
import { DEFAULT_CHARACTER_DRAFT } from '@/components/battle-tracker/utils';

// =====================================================================================
// Hook Types
// =====================================================================================

interface UseBattleEntityHandlersProps {
  rosterActions: ReturnType<typeof useBattleRosterState>['rosterActions'];
  rosterState: ReturnType<typeof useBattleRosterState>['rosterState'];
  dialogState: ReturnType<typeof useBattleDialogState>['dialogState'];
  dialogActions: ReturnType<typeof useBattleDialogState>['dialogActions'];
  editingAdversary: AdversaryTracker | null;
  editingEnvironment: EnvironmentTracker | null;
}

// =====================================================================================
// Main Hook
// =====================================================================================

export function useBattleEntityHandlers({
  rosterActions,
  rosterState,
  dialogState,
  dialogActions,
  editingAdversary,
  editingEnvironment,
}: UseBattleEntityHandlersProps) {
  // Add character handler
  const handleAddCharacter = useCallback(() => {
    const newId = rosterActions.addCharacter(dialogState.characterDraft);
    if (!newId) return;
    dialogActions.setCharacterDraft(DEFAULT_CHARACTER_DRAFT);
    dialogActions.setIsAddCharacterOpen(false);
  }, [rosterActions, dialogState.characterDraft, dialogActions]);

  // Add adversary handler
  const handleAddAdversary = useCallback(
    (adversary: Parameters<typeof rosterActions.addAdversary>[0]) => {
      rosterActions.addAdversary(adversary);
      dialogActions.setIsAddAdversaryOpen(false);
    },
    [rosterActions, dialogActions]
  );

  // Add environment handler
  const handleAddEnvironment = useCallback(
    (environment: Parameters<typeof rosterActions.addEnvironment>[0]) => {
      rosterActions.addEnvironment(environment);
      dialogActions.setIsAddEnvironmentOpen(false);
    },
    [rosterActions, dialogActions]
  );

  // Add from wizard handler
  const handleAddFromWizard = useCallback(
    (
      adversaries: {
        adversary: Parameters<typeof rosterActions.addAdversary>[0];
        count: number;
      }[]
    ) => {
      adversaries.forEach(({ adversary, count }) => {
        Array.from({ length: count }).forEach(() =>
          rosterActions.addAdversary(adversary)
        );
      });
    },
    [rosterActions]
  );

  // Save adversary handler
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

  // Save environment handler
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

  // Reduce all countdowns handler — alerts when any countdown triggers (SRD:
  // standard countdowns tick on every PC action roll and trigger at 0).
  const handleReduceAllCountdowns = useCallback(() => {
    const triggered: string[] = [];
    const tickOne = (unit: {
      countdown?: number;
      countdownEnabled?: boolean;
      countdownLabel?: string;
      source: { name: string };
    }): number | null => {
      if (!unit.countdownEnabled || (unit.countdown ?? 0) <= 0) return null;
      const next = (unit.countdown ?? 0) - 1;
      if (next === 0) {
        triggered.push(
          unit.countdownLabel
            ? `${unit.source.name} — ${unit.countdownLabel}`
            : unit.source.name
        );
      }
      return next;
    };
    rosterState.environments.forEach(env => {
      const next = tickOne(env);
      if (next !== null) {
        rosterActions.updateEnvironment(env.id, e => ({
          ...e,
          countdown: next,
        }));
      }
    });
    rosterState.adversaries.forEach(adv => {
      const next = tickOne(adv);
      if (next !== null) {
        rosterActions.updateAdversary(adv.id, a => ({
          ...a,
          countdown: next,
        }));
      }
    });
    if (triggered.length > 0) {
      toast.warning(
        triggered.length === 1
          ? `Countdown triggered: ${triggered[0]}`
          : `${triggered.length} countdowns triggered!`,
        {
          description: triggered.length > 1 ? triggered.join(' · ') : undefined,
          duration: 8000,
        }
      );
    }
  }, [rosterState.environments, rosterState.adversaries, rosterActions]);

  return {
    handleAddCharacter,
    handleAddAdversary,
    handleAddEnvironment,
    handleAddFromWizard,
    handleSaveAdversary,
    handleSaveEnvironment,
    handleReduceAllCountdowns,
  };
}
