import { describe, expect, it } from 'vitest';

import {
  getHasCompanionFeatureFromClassDraft,
  hydrateIdentity,
} from '@/components/character-sheet/hydrate-character';
import type { CharacterRecord } from '@/lib/api/characters';

describe('hydrate-character', () => {
  it('hydrateIdentity restores backgroundAnswers and classStartingItem', () => {
    let identity: Record<string, unknown> = {};
    const serverData = {
      identity: {
        name: 'Test',
        pronouns: 'they/them',
        calling: 'Wanderer',
        description: '',
        background: [{ question: 'Q1', answer: 'A1' }],
        backgroundAnswers: [{ question: 'Q1', answer: 'A1' }],
        classStartingItem: 'Ancient map',
        descriptionDetails: {},
        connections: [],
      },
    } as CharacterRecord;

    hydrateIdentity(serverData, value => {
      identity = value as Record<string, unknown>;
    });

    expect(identity.background).toBe('');
    expect(identity.backgroundAnswers).toEqual([
      { question: 'Q1', answer: 'A1' },
    ]);
    expect(identity.classStartingItem).toBe('Ancient map');
  });

  it('getHasCompanionFeatureFromClassDraft detects ranger beastbound', () => {
    const hasCompanion = getHasCompanionFeatureFromClassDraft({
      mode: 'standard',
      className: 'Ranger',
      subclassName: 'Beastbound',
    });

    expect(hasCompanion).toBe(true);
  });
});
