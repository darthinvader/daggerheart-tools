import { describe, expect, it } from 'vitest';

import {
  classSelectionToClassDraft,
  normalizeClassSelectionForDraft,
  parseClassDraftPairs,
} from '@/lib/schemas/class-selection';

describe('class selection bridge helpers', () => {
  it('parseClassDraftPairs splits joined multiclass strings', () => {
    expect(
      parseClassDraftPairs('Ranger / Wizard', 'Beastbound / School of War')
    ).toEqual([
      { className: 'Ranger', subclassName: 'Beastbound' },
      { className: 'Wizard', subclassName: 'School of War' },
    ]);
  });

  it('normalizeClassSelectionForDraft syncs joined names from classes[]', () => {
    const normalized = normalizeClassSelectionForDraft({
      mode: 'standard',
      className: 'Ranger',
      subclassName: 'Beastbound',
      domains: ['Bone', 'Arcana'],
      isHomebrew: false,
      isCustom: false,
      classes: [
        { className: 'Ranger', subclassName: 'Beastbound' },
        { className: 'Wizard', subclassName: 'School of War' },
      ],
    });

    expect(normalized.className).toBe('Ranger / Wizard');
    expect(normalized.subclassName).toBe('Beastbound / School of War');
    expect(normalized.isMulticlass).toBe(true);
  });

  it('classSelectionToClassDraft persists joined multiclass names', () => {
    const draft = classSelectionToClassDraft({
      mode: 'standard',
      className: 'Ranger',
      subclassName: 'Beastbound',
      domains: ['Bone', 'Arcana'],
      isHomebrew: false,
      isCustom: false,
      classes: [
        { className: 'Ranger', subclassName: 'Beastbound' },
        { className: 'Wizard', subclassName: 'School of War' },
      ],
    });

    expect(draft.className).toBe('Ranger / Wizard');
    expect(draft.subclassName).toBe('Beastbound / School of War');
  });
});
