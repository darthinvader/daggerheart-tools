import { describe, expect, it } from 'vitest';

import {
  formatWealthHeroDisplay,
  resolveGoldDisplayPrefs,
  resolveGoldShowCoins,
  totalCoinsRespectingShowCoins,
} from '@/features/shop/gold-math';
import type { Gold } from '@/lib/schemas/character-state';

const baseGold: Gold = {
  handfuls: 3,
  bags: 1,
  chests: 0,
  coins: 4,
  displayDenomination: 'handfuls',
};

describe('gold display prefs', () => {
  it('merges campaign showCoins when character has no override', () => {
    expect(
      resolveGoldShowCoins({ ...baseGold, showCoins: undefined }, true)
    ).toBe(true);
    expect(resolveGoldShowCoins({ ...baseGold, showCoins: false }, true)).toBe(
      false
    );
  });

  it('omits coins from totals when showCoins is off', () => {
    expect(totalCoinsRespectingShowCoins(baseGold, false)).toBe(130);
    expect(totalCoinsRespectingShowCoins(baseGold, true)).toBe(134);
  });

  it('falls back display denomination when coins hidden', () => {
    const prefs = resolveGoldDisplayPrefs(
      { ...baseGold, displayDenomination: 'coins', showCoins: false },
      false
    );
    expect(prefs.displayDenomination).toBe('handfuls');
  });

  it('formats vault hero from resolved prefs', () => {
    const prefs = resolveGoldDisplayPrefs(baseGold, true);
    const hero = formatWealthHeroDisplay(baseGold, prefs);
    expect(hero.totalHandfuls).toBe(13.4);
    expect(hero.value).toBe('13.4');
    expect(hero.handfulSummary).toContain('handful');
  });
});
