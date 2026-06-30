import { describe, expect, it } from 'vitest';

import { mapIdentityToApi } from '@/components/character-sheet/character-record-bridge';
import { hydrateIdentity } from '@/components/character-sheet/character-record-hydrate';
import type { CharacterRecord } from '@/lib/api/characters';
import {
  getFilledBackgroundAnswers,
  isBackgroundDuplicateOfAnswers,
  normalizeIdentityBackground,
  normalizeIdentityFormValues,
} from '@/lib/utils/identity-background';
import { getTraitVisual } from '@/lib/utils/identity-trait-visuals';

describe('identity-background', () => {
  it('keeps freeform story separate from class Q&A on save', () => {
    const mapped = mapIdentityToApi({
      name: 'Hero',
      pronouns: '',
      calling: '',
      description: '',
      background: 'My own story',
      backgroundAnswers: [{ question: 'Class Q?', answer: 'Class A' }],
      classStartingItem: '',
      descriptionDetails: {},
      connections: [],
    });

    expect(mapped.identity?.background).toBe('My own story');
    expect(mapped.identity?.backgroundAnswers).toEqual([
      { question: 'Class Q?', answer: 'Class A' },
    ]);
  });

  it('hydrate does not stringify class Q&A into background story', () => {
    let identity: Record<string, unknown> = {};
    const serverData = {
      identity: {
        name: 'Test',
        background: [{ question: 'Q1', answer: 'A1' }],
        backgroundAnswers: [{ question: 'Q1', answer: 'A1' }],
      },
    } as CharacterRecord;

    hydrateIdentity(serverData, value => {
      identity = value as Record<string, unknown>;
    });

    expect(identity.background).toBe('');
    expect(identity.backgroundAnswers).toEqual([
      { question: 'Q1', answer: 'A1' },
    ]);
  });

  it('clears polluted background text that duplicates class answers', () => {
    const answers = [
      { question: 'Who failed?', answer: 'The elder' },
      { question: 'What did you lose?', answer: 'My home' },
    ];
    const polluted = answers
      .map(qa => `${qa.question}: ${qa.answer}`)
      .join('\n');

    expect(isBackgroundDuplicateOfAnswers(polluted, answers)).toBe(true);

    const normalized = normalizeIdentityBackground(polluted, answers);
    expect(normalized.background).toBe('');
    expect(normalized.backgroundAnswers).toEqual(answers);
  });

  it('only returns class rows with answers for read UI', () => {
    expect(
      getFilledBackgroundAnswers([
        { question: 'Q1', answer: 'A1' },
        { question: 'Q2', answer: '' },
        { question: 'Q3', answer: '   ' },
      ])
    ).toEqual([{ question: 'Q1', answer: 'A1' }]);
  });

  it('normalizes identity form values before persist', () => {
    const normalized = normalizeIdentityFormValues({
      name: 'Hero',
      pronouns: '',
      calling: '',
      description: '',
      background: 'Who failed?: The elder',
      backgroundAnswers: [{ question: 'Who failed?', answer: 'The elder' }],
      classStartingItem: '',
      descriptionDetails: {},
      connections: [],
    });

    expect(normalized.background).toBe('');
    expect(normalized.backgroundAnswers).toHaveLength(1);
  });
});

describe('identity-trait-visuals', () => {
  it('maps standard eye and hair suggestions to swatches', () => {
    expect(getTraitVisual('eyes', 'Blue')?.swatch).toBe('#3b82f6');
    expect(getTraitVisual('hair', 'Black')?.swatch).toBe('#171717');
    expect(getTraitVisual('skin', 'Fair')?.swatch).toBe('#fdebd3');
  });
});
