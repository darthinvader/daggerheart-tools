import { describe, expect, it } from 'vitest';

import {
  formatDamageDice,
  formatDamageDiceLabel,
} from '@/lib/utils/format-damage';

describe('formatDamageDice', () => {
  it('formats compact dice without type', () => {
    expect(
      formatDamageDice({ count: 2, diceType: 6, modifier: 1, type: 'phy' })
    ).toBe('2d6+1');
  });

  it('formats abbrev and full type labels', () => {
    const damage = { count: 1, diceType: 8, modifier: 0, type: 'phy' as const };
    expect(formatDamageDice(damage, 'abbrev')).toBe('1d8 phys');
    expect(formatDamageDice(damage, 'full')).toBe('1d8 physical');
    expect(formatDamageDice({ ...damage, type: 'mag' }, 'label')).toBe(
      '1d8 Magic'
    );
  });

  it('returns null when damage is missing', () => {
    expect(formatDamageDice(undefined)).toBeNull();
  });
});

describe('formatDamageDiceLabel', () => {
  it('uses dash when dice type is missing', () => {
    expect(formatDamageDiceLabel({ count: 1 })).toBe('-');
  });

  it('defaults count and modifier for partial input', () => {
    expect(
      formatDamageDiceLabel({ diceType: 10, modifier: 2 }, 'compact')
    ).toBe('1d10+2');
  });
});
