import { useEffect, useMemo } from 'react';

import { ensureRestDiceAssetCache } from '@/lib/character-sheet/rest-dice-asset-cache';
import {
  restDiceEngine,
  restDiceWarmKey,
} from '@/lib/character-sheet/rest-dice-engine';
import {
  normalizeRestDicePreferences,
  type RestDicePreferences,
} from '@/lib/character-sheet/rest-dice-prefs';

/**
 * Background-load dice assets for the current sheet settings.
 * Re-runs when dice prefs change (new look, surface, sounds, etc.).
 */
export function useWarmRestDice(
  prefs?: Partial<RestDicePreferences> | null
): void {
  const normalized = useMemo(
    () => normalizeRestDicePreferences(prefs),
    [prefs]
  );
  const warmKey = useMemo(() => restDiceWarmKey(normalized), [normalized]);

  useEffect(() => {
    if (!warmKey) return;

    const run = () => {
      void ensureRestDiceAssetCache().finally(() => {
        restDiceEngine.warm(normalized);
      });
    };

    if (typeof requestIdleCallback === 'function') {
      const id = requestIdleCallback(run, { timeout: 2500 });
      return () => cancelIdleCallback(id);
    }

    const timer = window.setTimeout(run, 150);
    return () => window.clearTimeout(timer);
  }, [warmKey, normalized]);
}
