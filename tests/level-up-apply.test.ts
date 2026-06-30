import { describe, expect, it } from 'vitest';

import {
  applyLevelUpStructuralSelections,
  applySubclassUpgradeUnlock,
  buildLevelUpSchedulePatch,
} from '@/components/character-sheet/level-up-apply';
import { DEFAULT_CORE_SCORES } from '@/components/core-scores';
import type { LevelUpResult } from '@/components/level-up';
import { DEFAULT_RESOURCES_STATE } from '@/components/resources';
import { VALOR_DOMAIN_CARDS } from '@/lib/data/domains/valor-domain-cards';

const baseSnapshot = {
  traits: {
    Agility: { value: 0, bonus: 0, marked: false },
    Strength: { value: 0, bonus: 0, marked: false },
    Finesse: { value: 0, bonus: 0, marked: false },
    Instinct: { value: 0, bonus: 0, marked: false },
    Presence: { value: 0, bonus: 0, marked: false },
    Knowledge: { value: 0, bonus: 0, marked: false },
  },
  experiences: { items: [] },
  resources: DEFAULT_RESOURCES_STATE,
  coreScores: DEFAULT_CORE_SCORES,
  thresholds: {
    values: { major: 7, severe: 14 },
    autoCalculate: true,
  },
  loadout: {
    activeCards: [],
    vaultCards: [],
    classDomains: ['Bone'],
  },
  classSelection: {
    mode: 'standard' as const,
    className: 'Ranger',
    subclassName: 'Beastbound',
    domains: ['Bone'],
    isHomebrew: false,
    isCustom: false,
  },
  currentTier: '1',
  tierHistory: {},
  unlockedSubclassFeatures: {},
  leveling: [],
};

describe('level-up-apply', () => {
  it('applySubclassUpgradeUnlock appends feature under class key', () => {
    const next = applySubclassUpgradeUnlock(
      {},
      {
        className: 'Ranger',
        subclassName: 'Beastbound',
        featureName: 'Companion Strike',
      }
    );

    expect(next['Ranger:Beastbound']).toEqual(['Companion Strike']);
  });

  it('applyLevelUpStructuralSelections joins multiclass names for API save', () => {
    const result: LevelUpResult = {
      newLevel: 3,
      newTier: '1',
      automaticBenefits: {
        experienceGained: false,
        proficiencyGained: false,
        traitsCleared: false,
      },
      selections: [
        {
          optionId: 'multiclass',
          count: 1,
          details: {
            selectedMulticlass: {
              className: 'Wizard',
              subclassName: 'School of War',
              domains: ['Arcana'],
            },
          },
        },
      ],
    };

    const { classSelection, loadout } = applyLevelUpStructuralSelections(
      baseSnapshot.loadout,
      baseSnapshot.classSelection,
      result
    );

    expect(classSelection?.className).toBe('Ranger / Wizard');
    expect(classSelection?.subclassName).toBe('Beastbound / School of War');
    expect(classSelection?.isMulticlass).toBe(true);
    expect(loadout.classDomains).toEqual(['Bone', 'Arcana']);
  });

  it('buildLevelUpSchedulePatch includes domains and joined classDraft', () => {
    const cardName = VALOR_DOMAIN_CARDS[0]?.name;
    expect(cardName).toBeTruthy();

    const result: LevelUpResult = {
      newLevel: 2,
      newTier: '1',
      automaticBenefits: {
        experienceGained: false,
        proficiencyGained: false,
        traitsCleared: false,
        freeDomainCard: cardName,
      },
      selections: [],
    };

    const patch = buildLevelUpSchedulePatch(result, baseSnapshot);

    expect(patch.classDraft?.className).toBe('Ranger');
    expect(patch.domains?.loadout?.length).toBe(1);
    expect(patch.domains?.loadout?.[0]?.name).toBe(cardName);
  });
});
