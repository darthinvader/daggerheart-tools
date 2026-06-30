import { beforeAll, describe, expect, it } from 'vitest';

import { getHasCompanionFeatureFromClassDraft } from '@/components/character-sheet/character-record-bridge';
import { hydrateIdentity } from '@/components/character-sheet/character-record-hydrate';
import type { CharacterRecord } from '@/lib/api/characters';
import { preloadClassLookup } from '@/lib/data/classes/lookup';

describe('character-record-bridge hydrate', () => {
  beforeAll(async () => {
    await preloadClassLookup();
  });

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
