import { z } from 'zod';

/** Mobile quick-view collapsible blocks */
export const QuickViewSectionsSchema = z.object({
  traits: z.boolean().default(true),
  vitals: z.boolean().default(true),
  coreScores: z.boolean().default(true),
  thresholds: z.boolean().default(true),
  ancestry: z.boolean().default(true),
  community: z.boolean().default(true),
  class: z.boolean().default(true),
  gold: z.boolean().default(true),
  conditions: z.boolean().default(true),
  companion: z.boolean().default(true),
  experiences: z.boolean().default(true),
  equipment: z.boolean().default(true),
  loadout: z.boolean().default(true),
  inventory: z.boolean().default(true),
  beastform: z.boolean().default(true),
});

export const DEFAULT_QUICK_VIEW_SECTIONS: z.infer<
  typeof QuickViewSectionsSchema
> = {
  traits: true,
  vitals: true,
  coreScores: true,
  thresholds: true,
  ancestry: true,
  community: true,
  class: true,
  gold: true,
  conditions: true,
  companion: true,
  experiences: true,
  equipment: true,
  loadout: true,
  inventory: true,
  beastform: true,
};

/** Optional identity sub-fields (SRD character creation) */
export const IdentityFieldPreferencesSchema = z.object({
  pronouns: z.boolean().default(true),
  calling: z.boolean().default(true),
  description: z.boolean().default(true),
  appearance: z.boolean().default(true),
  background: z.boolean().default(true),
  backgroundQuestions: z.boolean().default(true),
  connections: z.boolean().default(true),
  classStartingItem: z.boolean().default(true),
});

/** Optional full-sheet sections players can hide */
export const SheetSectionPreferencesSchema = z.object({
  notes: z.boolean().default(true),
  sessions: z.boolean().default(true),
  countdowns: z.boolean().default(true),
  downtime: z.boolean().default(true),
  rest: z.boolean().default(true),
  gameActions: z.boolean().default(true),
  activeEffects: z.boolean().default(true),
  levelHistory: z.boolean().default(true),
  customFeatures: z.boolean().default(true),
  scars: z.boolean().default(true),
  criticalThreshold: z.boolean().default(false),
  weightTracking: z.boolean().default(false),
  multiclass: z.boolean().default(true),
});

export const QuickViewPreferencesSchema = z.object({
  sections: QuickViewSectionsSchema.default(DEFAULT_QUICK_VIEW_SECTIONS),
  identityFields: IdentityFieldPreferencesSchema.optional(),
  sheetSections: SheetSectionPreferencesSchema.optional(),
});

export type QuickViewSections = z.infer<typeof QuickViewSectionsSchema>;
export type IdentityFieldPreferences = z.infer<
  typeof IdentityFieldPreferencesSchema
>;
export type SheetSectionPreferences = z.infer<
  typeof SheetSectionPreferencesSchema
>;
export type QuickViewPreferences = z.infer<typeof QuickViewPreferencesSchema>;

export const DEFAULT_IDENTITY_FIELD_PREFERENCES: IdentityFieldPreferences = {
  pronouns: true,
  calling: true,
  description: true,
  appearance: true,
  background: true,
  backgroundQuestions: true,
  connections: true,
  classStartingItem: true,
};

export const DEFAULT_SHEET_SECTION_PREFERENCES: SheetSectionPreferences = {
  notes: true,
  sessions: true,
  countdowns: true,
  downtime: true,
  rest: true,
  gameActions: true,
  activeEffects: true,
  levelHistory: true,
  customFeatures: true,
  scars: true,
  criticalThreshold: false,
  weightTracking: false,
  multiclass: true,
};

export const DEFAULT_QUICK_VIEW_PREFERENCES: QuickViewPreferences = {
  sections: DEFAULT_QUICK_VIEW_SECTIONS,
  identityFields: DEFAULT_IDENTITY_FIELD_PREFERENCES,
  sheetSections: DEFAULT_SHEET_SECTION_PREFERENCES,
};

/** Merge stored preferences with defaults (handles older saves missing new keys). */
export function normalizeQuickViewPreferences(
  prefs?: QuickViewPreferences | null
): Required<QuickViewPreferences> {
  if (!prefs) {
    return {
      sections: DEFAULT_QUICK_VIEW_SECTIONS,
      identityFields: DEFAULT_IDENTITY_FIELD_PREFERENCES,
      sheetSections: DEFAULT_SHEET_SECTION_PREFERENCES,
    };
  }
  return {
    sections: { ...DEFAULT_QUICK_VIEW_SECTIONS, ...prefs.sections },
    identityFields: {
      ...DEFAULT_IDENTITY_FIELD_PREFERENCES,
      ...prefs.identityFields,
    },
    sheetSections: {
      ...DEFAULT_SHEET_SECTION_PREFERENCES,
      ...prefs.sheetSections,
    },
  };
}

export function isIdentityFieldEnabled(
  prefs: QuickViewPreferences | undefined | null,
  field: keyof IdentityFieldPreferences
): boolean {
  return normalizeQuickViewPreferences(prefs).identityFields[field];
}

export function isSheetSectionEnabled(
  prefs: QuickViewPreferences | undefined | null,
  section: keyof SheetSectionPreferences
): boolean {
  return normalizeQuickViewPreferences(prefs).sheetSections[section];
}

export function isQuickViewSectionEnabled(
  prefs: QuickViewPreferences | undefined | null,
  section: keyof QuickViewSections
): boolean {
  return normalizeQuickViewPreferences(prefs).sections[section];
}
