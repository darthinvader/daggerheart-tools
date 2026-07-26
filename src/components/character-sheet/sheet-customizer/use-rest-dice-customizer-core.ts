import { useState } from 'react';

import { useWarmRestDice } from '@/hooks/use-warm-rest-dice';
import { restDiceEngine } from '@/lib/character-sheet/rest-dice-engine';
import type { RestDicePreferences } from '@/lib/character-sheet/rest-dice-prefs';
import { matchRestDiceStudioPreset } from '@/lib/character-sheet/rest-dice-themes';
import {
  normalizeQuickViewPreferences,
  type QuickViewPreferences,
} from '@/lib/schemas/quick-view';

export function useRestDiceCustomizerCore({
  quickView,
  onQuickViewChange,
  readOnly,
}: {
  quickView: QuickViewPreferences;
  onQuickViewChange: (next: QuickViewPreferences) => void;
  readOnly?: boolean;
}) {
  const prefs = normalizeQuickViewPreferences(quickView);
  const dice = prefs.restDice;
  const [advancedOpen, setAdvancedOpen] = useState(false);
  useWarmRestDice(dice);

  const patch = (patchPrefs: Partial<RestDicePreferences>) => {
    const nextDice = { ...dice, ...patchPrefs };
    onQuickViewChange({ ...quickView, restDice: nextDice });
    restDiceEngine.refreshStageLook(nextDice);
  };

  return {
    dice,
    patch,
    disabled: readOnly || !dice.enabled,
    advancedOpen,
    setAdvancedOpen,
    activePreset: matchRestDiceStudioPreset(dice),
  };
}
