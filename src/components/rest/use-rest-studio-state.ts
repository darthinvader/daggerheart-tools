import { useCallback, useMemo, useState } from 'react';
import { toast } from 'sonner';

import type { TabProps } from '@/components/demo/demo-types';
import { normalizeRestDicePreferences } from '@/lib/character-sheet/rest-dice-prefs';
import { getTierFromLevel } from '@/lib/character-stats-engine';
import { clearEffectsOnRest } from '@/lib/schemas/equipment';

import { getMovesForRestType, MAX_SHORT_RESTS } from './constants';
import { buildRestResultFromSelection } from './rest-apply';
import { restResourcesFromState } from './rest-character-resources';
import { previewRestSelection } from './rest-preview';
import {
  clearRestMoveSlot,
  toggleRestMoveSelection,
} from './rest-selection-utils';
import type {
  RestManualRolls,
  RestMoveSelection,
  RestResult,
  RestType,
} from './types';

export { MAX_SHORT_RESTS };

const initialSelection: RestMoveSelection = {
  move1: null,
  move2: null,
  target1: 'Self',
  target2: 'Self',
};

export function useRestStudioState({
  restType,
  state,
  handlers,
  onRest,
}: {
  restType: RestType;
  state: TabProps['state'];
  handlers: TabProps['handlers'];
  onRest: (result: RestResult) => void;
}) {
  const tier = getTierFromLevel(state.progression.currentLevel);
  const dicePrefs = useMemo(
    () => normalizeRestDicePreferences(state.quickView?.restDice),
    [state.quickView?.restDice]
  );
  const resources = useMemo(() => restResourcesFromState(state), [state]);
  const shortRestsToday = state.restState?.shortRestsToday ?? 0;
  const shortRestBlocked =
    restType === 'short' && shortRestsToday >= MAX_SHORT_RESTS;

  const [selection, setSelection] =
    useState<RestMoveSelection>(initialSelection);
  const [preparingWithParty, setPreparingWithParty] = useState(false);
  const [manualRolls, setManualRolls] = useState<RestManualRolls>({});

  const availableMoves = getMovesForRestType(restType);
  const previewLines = useMemo(
    () =>
      previewRestSelection(
        restType,
        selection,
        tier,
        resources,
        preparingWithParty
      ),
    [restType, selection, tier, resources, preparingWithParty]
  );

  const picksComplete = selection.move1 !== null && selection.move2 !== null;
  const canApply = !shortRestBlocked && picksComplete;

  const hasPrepareSelected =
    selection.move1?.id === 'prepare' || selection.move2?.id === 'prepare';

  const hasRecoveryRolls =
    restType === 'short' &&
    [selection.move1, selection.move2].some(
      m =>
        m && m.id !== 'prepare' && m.id !== 'work-on-project' && !m.isFullClear
    );

  const step: 'pick' | 'roll' | 'confirm' = !picksComplete
    ? 'pick'
    : hasRecoveryRolls
      ? 'roll'
      : 'confirm';

  const handleToggleMove = useCallback(
    (moveId: string) => {
      const move = availableMoves.find(entry => entry.id === moveId);
      if (!move) return;
      setSelection(current => toggleRestMoveSelection(move, current));
      setManualRolls({});
    },
    [availableMoves]
  );

  const handleClearSlot = useCallback((slot: 1 | 2) => {
    setSelection(current => clearRestMoveSlot(current, slot));
    setManualRolls(current => {
      const key = slot === 1 ? 'move1' : 'move2';
      const next = { ...current };
      delete next[key];
      return next;
    });
  }, []);

  const handleApply = useCallback(() => {
    const result = buildRestResultFromSelection({
      restType,
      selection,
      resources,
      tier,
      preparingWithParty,
      manualRolls,
    });
    if (!result) return;

    if (state.activeEffects?.length) {
      handlers.setActiveEffects(
        clearEffectsOnRest(state.activeEffects, restType)
      );
    }

    onRest(result);
    setSelection(initialSelection);
    setPreparingWithParty(false);
    setManualRolls({});
    toast.success(
      restType === 'short' ? 'Short rest applied' : 'Long rest applied'
    );
  }, [
    handlers,
    manualRolls,
    onRest,
    preparingWithParty,
    resources,
    restType,
    selection,
    state.activeEffects,
    tier,
  ]);

  return {
    tier,
    resources,
    shortRestsToday,
    shortRestBlocked,
    selection,
    preparingWithParty,
    setPreparingWithParty,
    manualRolls,
    setManualRolls,
    availableMoves,
    previewLines,
    picksComplete,
    canApply,
    hasPrepareSelected,
    step,
    handleToggleMove,
    handleClearSlot,
    handleApply,
    dicePrefs,
  };
}

export type RestStudioState = ReturnType<typeof useRestStudioState>;
