import { useCallback, useMemo } from 'react';

import type { DemoHandlers, DemoState } from '@/components/demo/demo-types';
import { patchCardUsageMap } from '@/lib/character-sheet/card-usage';
import type { CardUsageState } from '@/lib/schemas/card-state';
import { getLoadoutRulesForTier } from '@/lib/schemas/loadout';

import {
  createQuickSwapToActiveHandler,
  createQuickSwapToVaultHandler,
} from './loadout-handlers';

export function usePlayLoadoutHandlers(
  state: Pick<DemoState, 'loadout' | 'cardUsage' | 'progression'>,
  handlers: Pick<DemoHandlers, 'setLoadout' | 'setCardUsage'>
) {
  const rules = useMemo(
    () => getLoadoutRulesForTier(state.progression.currentTier),
    [state.progression.currentTier]
  );

  const handleCardUsageChange = useCallback(
    (cardName: string, patch: Partial<CardUsageState>) => {
      handlers.setCardUsage(
        patchCardUsageMap(state.cardUsage, cardName, patch)
      );
    },
    [handlers, state.cardUsage]
  );

  const handleSwapToVault = useMemo(
    () =>
      createQuickSwapToVaultHandler(state.loadout, rules, handlers.setLoadout),
    [state.loadout, rules, handlers.setLoadout]
  );

  const handleSwapToActive = useMemo(
    () =>
      createQuickSwapToActiveHandler(state.loadout, rules, handlers.setLoadout),
    [state.loadout, rules, handlers.setLoadout]
  );

  const canSwapToActive =
    state.loadout.activeCards.length < rules.maxActiveCards;

  return {
    rules,
    handleCardUsageChange,
    handleSwapToVault,
    handleSwapToActive,
    canSwapToActive,
  };
}
