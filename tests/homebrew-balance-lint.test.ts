import { describe, expect, it } from 'vitest';

import {
  averageDiceValue,
  lintAdversaryBalance,
  lintAncestryStructure,
  lintClassBalance,
  lintCommunityStructure,
  lintDomainCardBalance,
  lintEnvironmentBalance,
} from '@/lib/homebrew/balance-lint';
import {
  ADVERSARY_STATS_BY_TIER,
  BATTLE_POINTS,
  ENVIRONMENT_STATS_BY_TIER,
  getHomebrewGuidance,
  parseTierNumber,
} from '@/lib/homebrew/guidance';

describe('averageDiceValue', () => {
  it('computes averages for dice expressions', () => {
    expect(averageDiceValue('1d6')).toBe(3.5);
    expect(averageDiceValue('2d8+3')).toBe(12);
    expect(averageDiceValue('3d12+5')).toBe(24.5);
    expect(averageDiceValue('4d8+10')).toBe(28);
  });

  it('returns null for non-dice strings', () => {
    expect(averageDiceValue('fireball')).toBeNull();
    expect(averageDiceValue('')).toBeNull();
  });
});

describe('guidance data', () => {
  it('matches the SRD Improvised Statistics by Tier table', () => {
    expect(ADVERSARY_STATS_BY_TIER[1]).toMatchObject({
      attackModifier: 1,
      difficulty: 11,
      majorThreshold: 7,
      severeThreshold: 12,
    });
    expect(ADVERSARY_STATS_BY_TIER[2].difficulty).toBe(14);
    expect(ADVERSARY_STATS_BY_TIER[3].difficulty).toBe(17);
    expect(ADVERSARY_STATS_BY_TIER[4]).toMatchObject({
      attackModifier: 4,
      difficulty: 20,
      majorThreshold: 25,
      severeThreshold: 45,
    });
  });

  it('matches the SRD Environment Statistics by Tier table', () => {
    expect(ENVIRONMENT_STATS_BY_TIER[1].difficulty).toBe(11);
    expect(ENVIRONMENT_STATS_BY_TIER[4].difficulty).toBe(20);
  });

  it('prices Battle Point costs per the SRD', () => {
    const solo = BATTLE_POINTS.costs.find(c => c.label === 'Solo');
    expect(solo?.cost).toBe(5);
    const bruiser = BATTLE_POINTS.costs.find(c => c.label === 'Bruiser');
    expect(bruiser?.cost).toBe(4);
  });

  it('returns guidance per content type', () => {
    expect(getHomebrewGuidance('adversary')?.sections.length).toBeGreaterThan(
      0
    );
    expect(getHomebrewGuidance('ancestry')?.summary).toContain('two features');
    expect(getHomebrewGuidance('nonexistent')).toBeNull();
  });

  it('parses tier spellings', () => {
    expect(parseTierNumber(2)).toBe(2);
    expect(parseTierNumber('Tier 3')).toBe(3);
    expect(parseTierNumber('tier_1')).toBe(1);
    expect(parseTierNumber('custom')).toBeNull();
    expect(parseTierNumber(9)).toBeNull();
  });
});

describe('lintAdversaryBalance', () => {
  it('accepts a textbook Tier 1 Standard', () => {
    const issues = lintAdversaryBalance({
      tier: 1,
      role: 'Standard',
      difficulty: 11,
      majorThreshold: 7,
      severeThreshold: 12,
      attackModifier: 1,
      damageDice: '1d8+3',
      hitPoints: 5,
      features: [],
    });
    expect(issues.filter(i => i.severity === 'warning')).toEqual([]);
  });

  it('warns when Difficulty is far off the tier baseline', () => {
    const issues = lintAdversaryBalance({ tier: 2, difficulty: 22 });
    expect(
      issues.some(i => i.field === 'difficulty' && i.severity === 'warning')
    ).toBe(true);
  });

  it('warns on inverted thresholds', () => {
    const issues = lintAdversaryBalance({
      tier: 1,
      majorThreshold: 12,
      severeThreshold: 7,
    });
    expect(issues.some(i => i.field === 'severeThreshold')).toBe(true);
  });

  it('warns on extreme damage for the tier', () => {
    const issues = lintAdversaryBalance({ tier: 1, damageDice: '8d12+20' });
    expect(
      issues.some(i => i.field === 'damageDice' && i.severity === 'warning')
    ).toBe(true);
  });

  it('reminds Hordes about the Horde feature', () => {
    const issues = lintAdversaryBalance({ tier: 2, role: 'Horde' });
    expect(issues.some(i => i.message.includes('Horde (XdY)'))).toBe(true);
  });

  it('reminds Minions about the Minion (X) feature', () => {
    const issues = lintAdversaryBalance({ tier: 1, role: 'Minion' });
    expect(issues.some(i => i.message.includes('Minion (X)'))).toBe(true);
  });

  it('flags features that make PCs gain Fear', () => {
    const issues = lintAdversaryBalance({
      tier: 1,
      features: [
        {
          name: 'Terrify',
          text: 'The target gains 1 Fear when this hits.',
        },
      ],
    });
    expect(
      issues.some(i => i.field === 'features' && i.severity === 'warning')
    ).toBe(true);
  });

  it('skips checks gracefully for custom tiers', () => {
    expect(lintAdversaryBalance({ tier: 'Mythic' })).toHaveLength(1);
    expect(lintAdversaryBalance({})).toEqual([]);
  });
});

describe('lintEnvironmentBalance', () => {
  it('nudges for impulses and feature questions', () => {
    const issues = lintEnvironmentBalance({ tier: 1, difficulty: 10 });
    expect(issues.some(i => i.field === 'impulses')).toBe(true);
    expect(issues.some(i => i.field === 'features')).toBe(true);
  });

  it('warns when difficulty is far off the tier baseline', () => {
    const issues = lintEnvironmentBalance({
      tier: 1,
      difficulty: 20,
      impulses: ['drown the unwary'],
      features: [{ name: 'Undertow', questions: ['What lies below?'] }],
    });
    expect(
      issues.some(i => i.field === 'difficulty' && i.severity === 'warning')
    ).toBe(true);
  });
});

describe('lintDomainCardBalance', () => {
  it('flags high recall on a low-level card', () => {
    const issues = lintDomainCardBalance({ level: 2, recallCost: 3 });
    expect(issues.some(i => i.field === 'recallCost')).toBe(true);
  });

  it('accepts a typical level 1 card', () => {
    expect(
      lintDomainCardBalance({ level: 1, recallCost: 1, type: 'ability' })
    ).toEqual([]);
  });

  it('warns on out-of-range levels', () => {
    expect(
      lintDomainCardBalance({ level: 12 }).some(
        i => i.field === 'level' && i.severity === 'warning'
      )
    ).toBe(true);
  });
});

describe('lintClassBalance', () => {
  it('accepts an official-style class', () => {
    const issues = lintClassBalance({
      startingEvasion: 9,
      startingHitPoints: 7,
      domains: ['Valor', 'Blade'],
      hopeFeature: { name: 'Frontline Tank', hopeCost: 3 },
      classFeatures: [{ name: 'Unstoppable' }],
    });
    expect(issues).toEqual([]);
  });

  it('warns on out-of-range evasion and HP', () => {
    const issues = lintClassBalance({
      startingEvasion: 14,
      startingHitPoints: 10,
      domains: ['Arcana'],
    });
    expect(issues.some(i => i.field === 'startingEvasion')).toBe(true);
    expect(issues.some(i => i.field === 'startingHitPoints')).toBe(true);
    expect(issues.some(i => i.field === 'domains')).toBe(true);
  });

  it('flags the Evasion 12 + 7 HP combo', () => {
    const issues = lintClassBalance({
      startingEvasion: 12,
      startingHitPoints: 7,
      domains: ['A', 'B'],
      hopeFeature: { name: 'x', hopeCost: 3 },
      classFeatures: [{ name: 'y' }],
    });
    expect(
      issues.some(
        i => i.field === 'startingEvasion' && i.severity === 'warning'
      )
    ).toBe(true);
  });
});

describe('ancestry / community structure', () => {
  it('requires exactly two ancestry features', () => {
    expect(lintAncestryStructure(2)).toEqual([]);
    expect(lintAncestryStructure(1)[0].message).toContain('two features');
  });

  it('prefers a single community feature', () => {
    expect(lintCommunityStructure(1)).toEqual([]);
    expect(lintCommunityStructure(3)[0].message).toContain('passive');
  });
});
