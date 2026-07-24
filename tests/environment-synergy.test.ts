import { describe, expect, it } from 'vitest';

import {
  BASE_MAX_FEAR,
  getEnvironmentMaxFearOverride,
  getRelativeStrengthDifficulty,
  matchPotentialAdversaries,
  potentialEntryMatches,
} from '@/components/battle-tracker/environment-synergy';
import type { Environment } from '@/lib/schemas/environments';

function makeEnv(overrides: Partial<Environment>): Environment {
  return {
    name: 'Test Env',
    tier: '1',
    type: 'Event',
    description: '',
    impulses: [],
    difficulty: 11,
    potentialAdversaries: [],
    features: [],
    ...overrides,
  };
}

describe('getEnvironmentMaxFearOverride', () => {
  it('returns null without an environment or matching feature', () => {
    expect(getEnvironmentMaxFearOverride(null)).toBeNull();
    expect(getEnvironmentMaxFearOverride(makeEnv({}))).toBeNull();
  });

  it('parses "hold up to N Fear" from object and string features', () => {
    const env = makeEnv({
      features: [
        {
          name: 'Final Preparations',
          description:
            'While this environment remains in play, you can hold up to 15 Fear.',
        },
        'Some other feature - Passive: hold up to 13 Fear for fun.',
      ],
    });
    expect(getEnvironmentMaxFearOverride(env)).toBe(15);
  });

  it('BASE_MAX_FEAR is the SRD cap of 12', () => {
    expect(BASE_MAX_FEAR).toBe(12);
  });
});

describe('getRelativeStrengthDifficulty', () => {
  it('returns null for numeric difficulties', () => {
    expect(
      getRelativeStrengthDifficulty(makeEnv({ difficulty: 11 }), [14])
    ).toBeNull();
  });

  it('computes max adversary difficulty for Relative Strength envs', () => {
    const env = makeEnv({ difficulty: 'Special (see Relative Strength)' });
    expect(getRelativeStrengthDifficulty(env, [12, 15, 10])).toBe(15);
    expect(getRelativeStrengthDifficulty(env, [])).toBeNull();
  });
});

describe('potentialEntryMatches', () => {
  const names = ['Acid Burrower', 'Jagged Knife Hexer', 'Glass Snake'];

  it('matches exact names case-insensitively', () => {
    expect(potentialEntryMatches('Glass Snake', names)).toBe(true);
    expect(potentialEntryMatches('glass snake', names)).toBe(true);
    expect(potentialEntryMatches('Dire Wolf', names)).toBe(false);
  });

  it('matches group entries by their leading words', () => {
    expect(
      potentialEntryMatches('Jagged Knife Bandits (Hexer, Kneebreaker)', names)
    ).toBe(true);
    expect(
      potentialEntryMatches('Outer Realms Monstrosities (Abomination)', names)
    ).toBe(false);
  });

  it('matches category groups by exact inner names', () => {
    expect(potentialEntryMatches('Beasts (Bear, Glass Snake)', names)).toBe(
      true
    );
    expect(potentialEntryMatches('Beasts (Bear, Dire Wolf)', names)).toBe(
      false
    );
  });
});

describe('matchPotentialAdversaries', () => {
  it('flags which suggested adversaries are in play', () => {
    const env = makeEnv({
      potentialAdversaries: ['Glass Snake', 'Dire Wolf'],
    });
    expect(matchPotentialAdversaries(env, ['Glass Snake'])).toEqual([
      { entry: 'Glass Snake', inBattle: true },
      { entry: 'Dire Wolf', inBattle: false },
    ]);
  });
});
