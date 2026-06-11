import { describe, expect, it } from 'vitest';

import {
  fearLine,
  recoveryLine,
} from '@/lib/character-sheet/rest-dice-presentation';

describe('rest dice presentation', () => {
  it('recoveryLine includes tier modifier and total', () => {
    const line = recoveryLine(
      { diceRoll: 3, tierBonus: 2, total: 5 },
      'Tend wounds'
    );
    expect(line.diceRoll).toBe(3);
    expect(line.total).toBe(5);
    expect(line.modifiers).toEqual([{ label: 'Tier', amount: 2 }]);
    expect(line.sublabel).toBe('Tend wounds');
  });

  it('fearLine includes party modifier on long rest', () => {
    const line = fearLine({ diceRoll: 2, partyBonus: 4, total: 6 }, 'long');
    expect(line.modifiers).toEqual([{ label: 'Party', amount: 4 }]);
    expect(line.total).toBe(6);
  });

  it('fearLine omits party modifier on short rest', () => {
    const line = fearLine({ diceRoll: 3, partyBonus: 0, total: 3 }, 'short');
    expect(line.modifiers).toEqual([]);
    expect(line.total).toBe(3);
  });
});
