import { describe, expect, it } from 'vitest';

import {
  normalizeQuickViewPreferences,
  QuickViewPreferencesSchema,
} from '@/lib/schemas/quick-view';

describe('legacy quick_view preferences', () => {
  it('QuickViewPreferencesSchema defaults missing sections', () => {
    const parsed = QuickViewPreferencesSchema.parse({});

    expect(parsed.sections.traits).toBe(true);
    expect(parsed.sections.loadout).toBe(true);
  });

  it('QuickViewPreferencesSchema merges partial sections', () => {
    const parsed = QuickViewPreferencesSchema.parse({
      sections: { traits: false },
    });

    expect(parsed.sections.traits).toBe(false);
    expect(parsed.sections.vitals).toBe(true);
  });

  it('normalizeQuickViewPreferences handles null and partial prefs', () => {
    expect(normalizeQuickViewPreferences(null).sections.inventory).toBe(true);

    const normalized = normalizeQuickViewPreferences({
      identityFields: { pronouns: false },
    });

    expect(normalized.sections.traits).toBe(true);
    expect(normalized.identityFields.pronouns).toBe(false);
    expect(normalized.identityFields.calling).toBe(true);
  });
});
