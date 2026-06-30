import { useCallback, useMemo } from 'react';

import type {
  CharacterSheetHandlers,
  CharacterSheetState,
} from '@/components/character-sheet/types';
import { patchCardUsageMap } from '@/lib/character-sheet/card-usage';
import { applyStressWithOverflow } from '@/lib/mechanics/stress-hp-utils';
import type { CardUsageState } from '@/lib/schemas/card-state';
import { getLoadoutRulesForLevel } from '@/lib/schemas/loadout';

import { quickSwapToActive } from './loadout-card-operations';
import { createQuickSwapToVaultHandler } from './loadout-handlers';

export function usePlayLoadoutHandlers(
  state: Pick<
    CharacterSheetState,
    'loadout' | 'cardUsage' | 'progression' | 'resources'
  >,
  handlers: Pick<
    CharacterSheetHandlers,
    'setLoadout' | 'setCardUsage' | 'setResources'
  >
) {
  const rules = useMemo(
    () => getLoadoutRulesForLevel(state.progression.currentLevel),
    [state.progression.currentLevel]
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

  const handleSwapToActive = useCallback(
    (cardName: string) => {
      const vaultCard = state.loadout.vaultCards.find(c => c.name === cardName);
      if (!vaultCard) return;

      const result = quickSwapToActive(
        cardName,
        state.loadout.activeCards,
        state.loadout.vaultCards,
        rules
      );
      if (!result) return;

      handlers.setLoadout({ ...state.loadout, ...result });

      const recallCost = vaultCard.recallCost ?? vaultCard.hopeCost ?? 0;
      if (recallCost > 0) {
        const targetStress = state.resources.stress.current + recallCost;
        const { newStress, newHp } = applyStressWithOverflow(
          state.resources.stress.current,
          state.resources.stress.max,
          state.resources.hp.current,
          targetStress
        );
        handlers.setResources({
          ...state.resources,
          stress: { ...state.resources.stress, current: newStress },
          hp: { ...state.resources.hp, current: newHp },
        });
      }
    },
    [handlers, rules, state.loadout, state.resources]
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
