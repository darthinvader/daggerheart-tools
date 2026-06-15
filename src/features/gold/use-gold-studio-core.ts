import { useCallback, useMemo } from 'react';

import type { RestStudioLayout } from '@/components/rest/rest-studio-context';
import { useStudioDensity } from '@/components/rest/rest-studio-panel-shell';
import {
  getActiveGoldDenoms,
  type GoldDenomination,
} from '@/features/gold/gold-denominations';
import {
  formatWealthHeroDisplay,
  resolveGoldDisplayPrefs,
} from '@/features/shop/gold-math';
import type { Gold } from '@/lib/schemas/character-state';

export type { GoldDenomination };

export interface GoldStudioCoreInput {
  gold: Gold;
  onChange: (gold: Gold) => void;
  campaignShowCoins?: boolean;
  layoutTier: RestStudioLayout;
}

export function useGoldStudioCore({
  gold,
  onChange,
  campaignShowCoins,
  layoutTier,
}: GoldStudioCoreInput) {
  const displayPrefs = useMemo(
    () => resolveGoldDisplayPrefs(gold, campaignShowCoins),
    [gold, campaignShowCoins]
  );
  const showCoins = displayPrefs.showCoins ?? false;
  const displayDenom = displayPrefs.displayDenomination ?? 'handfuls';
  const { compact, sliver } = useStudioDensity(layoutTier);

  const patch = useCallback(
    (partial: Partial<Gold>) => onChange({ ...gold, ...partial }),
    [gold, onChange]
  );

  const activeDenoms = useMemo(
    () => getActiveGoldDenoms(showCoins),
    [showCoins]
  );

  const hero = useMemo(
    () => formatWealthHeroDisplay(gold, displayPrefs),
    [gold, displayPrefs]
  );

  const toggleCoins = useCallback(() => {
    if (showCoins) {
      patch({
        showCoins: false,
        coins: 0,
        displayDenomination:
          displayDenom === 'coins' ? 'handfuls' : displayDenom,
      });
      return;
    }
    patch({ showCoins: true });
  }, [showCoins, displayDenom, patch]);

  const setDisplayDenomination = useCallback(
    (denom: GoldDenomination) => patch({ displayDenomination: denom }),
    [patch]
  );

  const setDenomValue = useCallback(
    (denom: GoldDenomination, value: number) => {
      patch({ [denom]: value });
    },
    [patch]
  );

  const getDenomValue = useCallback(
    (denom: GoldDenomination) =>
      denom === 'coins' ? (gold.coins ?? 0) : gold[denom],
    [gold]
  );

  return {
    showCoins,
    displayDenom,
    compact,
    sliver,
    layoutTier,
    activeDenoms,
    displayOptions: activeDenoms,
    hero,
    toggleCoins,
    setDisplayDenomination,
    setDenomValue,
    getDenomValue,
  };
}

export type GoldStudioCore = ReturnType<typeof useGoldStudioCore>;
