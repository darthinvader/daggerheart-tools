import { describe, expect, it } from 'vitest';

import {
  formatGoldInDisplayDenom,
  resolveGoldDisplayDenom,
} from '@/features/shop/gold-math';
import { estimateWornGearPriceHandfuls } from '@/lib/equipment/worn-gear-pricing';

describe('estimateWornGearPriceHandfuls', () => {
  it('returns tier midpoints in handfuls', () => {
    expect(estimateWornGearPriceHandfuls('1')).toBe(3);
    expect(estimateWornGearPriceHandfuls(2)).toBe(7);
    expect(estimateWornGearPriceHandfuls('3')).toBe(30);
    expect(estimateWornGearPriceHandfuls(4)).toBe(50);
  });
});

describe('formatGoldInDisplayDenom', () => {
  it('formats in the selected display denomination', () => {
    expect(
      formatGoldInDisplayDenom(3, {
        displayDenomination: 'handfuls',
        showCoins: false,
      })
    ).toBe('3 H');
    expect(
      formatGoldInDisplayDenom(30, {
        displayDenomination: 'bags',
        showCoins: false,
      })
    ).toBe('3 B');
    expect(
      formatGoldInDisplayDenom(50, {
        displayDenomination: 'chests',
        showCoins: false,
      })
    ).toBe('0.5 Ch');
  });

  it('falls back from coins when coins are hidden', () => {
    expect(
      resolveGoldDisplayDenom({
        displayDenomination: 'coins',
        showCoins: false,
      })
    ).toBe('handfuls');
    expect(
      formatGoldInDisplayDenom(3, {
        displayDenomination: 'coins',
        showCoins: false,
      })
    ).toBe('3 H');
  });
});
