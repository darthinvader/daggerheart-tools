import type { Gold } from '@/lib/schemas/character-state';

export const baseGold: Gold = {
  handfuls: 0,
  bags: 0,
  chests: 0,
  coins: 0,
  showCoins: false,
  displayDenomination: 'handfuls',
};

/** Character wealth used in display-prefs tests (3 handfuls, 1 bag, 4 coins). */
export const displayPrefsGold: Gold = {
  handfuls: 3,
  bags: 1,
  chests: 0,
  coins: 4,
  displayDenomination: 'handfuls',
};
