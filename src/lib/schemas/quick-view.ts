import { z } from 'zod';

import {
  type CombatGridLayout,
  CombatGridLayoutSchema,
  CombatGridShelvedSchema,
  DEFAULT_COMBAT_GRID_LAYOUT,
  normalizeCombatGridLayout,
} from '@/lib/character-sheet/combat-grid-layout';
import {
  COMBAT_GRID_GAP_DEFAULT,
  COMBAT_PANEL_FONT_SIZE_DEFAULT,
  COMBAT_PANEL_HEADER_FONT_SIZE_DEFAULT,
  type CombatGridChromeDefaults,
  CombatGridChromeDefaultsSchema,
  type CombatGridDensity,
  CombatGridDensitySchema,
  type CombatGridFontSizePx,
  CombatGridFontSizePxSchema,
  type CombatGridGap,
  type CombatGridGapPx,
  CombatGridGapPxSchema,
  CombatGridGapSchema,
  CombatGridHeaderFontSizePxSchema,
  CombatGridInsetPxSchema,
  CombatGridPanelAccentsSchema,
  type CombatGridPanelChromeEntry,
  CombatGridPanelChromeSchema,
  type CombatGridPanelRadius,
  CombatGridPanelRadiusSchema,
  type CombatPanelAccent,
  resolveCombatGridFontSizePx,
  resolveCombatGridGapXPx,
  resolveCombatGridGapYPx,
  resolveCombatGridHeaderFontSizePx,
  resolveCombatGridInsetLeftPx,
  resolveCombatGridInsetRightPx,
  resolveCombatGridInsetTopPx,
} from '@/lib/character-sheet/combat-grid-prefs';
import {
  DEFAULT_REST_DICE_PREFERENCES,
  normalizeRestDicePreferences,
  type RestDicePreferences,
  RestDicePreferencesSchema,
} from '@/lib/character-sheet/rest-dice-prefs';
import {
  migrateSectionGridsPrefs,
  SECTION_GRID_PREFS_VERSION,
  SectionGridsSchema,
} from '@/lib/character-sheet/section-grid/prefs';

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
  campaignNotes: z.boolean().default(true),
  tableActions: z.boolean().default(true),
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
  /** Desktop combat subsection grid (drag/resize) */
  combatGridLayout: CombatGridLayoutSchema.optional(),
  /** @deprecated — display is always 48×48 fine grid */
  combatGridDensity: CombatGridDensitySchema.default('ultra'),
  /** Always free placement — kept for save compat */
  combatGridFreeLayout: z.boolean().default(true),
  /** Horizontal space between combat subsection panels (px, 0–24) */
  combatGridGapXPx: CombatGridGapPxSchema.default(COMBAT_GRID_GAP_DEFAULT),
  /** Vertical space between combat subsection panels (px, 0–24) */
  combatGridGapYPx: CombatGridGapPxSchema.default(COMBAT_GRID_GAP_DEFAULT),
  /** Top margin inside the combat grid (px, 0–32; bottom stays flush for scroll) */
  combatGridInsetTopPx: CombatGridInsetPxSchema.optional(),
  /** Left margin inside the combat grid (px, 0–32) */
  combatGridInsetLeftPx: CombatGridInsetPxSchema.optional(),
  /** Right margin inside the combat grid (px, 0–32) */
  combatGridInsetRightPx: CombatGridInsetPxSchema.optional(),
  /** @deprecated — migrated to combatGridGapXPx / combatGridGapYPx */
  combatGridGapPx: CombatGridGapPxSchema.optional(),
  /** @deprecated — migrated to combatGridGapXPx / combatGridGapYPx */
  combatGridGap: CombatGridGapSchema.optional(),
  /** Prevent drag/resize while playing */
  combatGridLocked: z.boolean().default(false),
  /** Subsection title text in panel headers */
  combatGridShowLabels: z.boolean().default(true),
  /** Fuse subsection chrome into the grid (combat section override) */
  combatGridPanelFusion: z.boolean().optional(),
  /** Sheet-wide default — fuse subsection borders/headers until hover */
  gridPanelFusion: z.boolean().default(false),
  /** Panel corner rounding */
  combatGridPanelRadius: CombatGridPanelRadiusSchema.default('rounded'),
  /** Scroll inside panels when content exceeds cell size */
  combatGridPanelScroll: z.boolean().default(true),
  /** Base body font size for all combat subsections (px, 8–18) */
  combatGridFontSizePx: CombatGridFontSizePxSchema.default(
    COMBAT_PANEL_FONT_SIZE_DEFAULT
  ),
  /** Base header font size for combat subsection titles (px, 8–18) */
  combatGridHeaderFontSizePx: CombatGridHeaderFontSizePxSchema.default(
    COMBAT_PANEL_HEADER_FONT_SIZE_DEFAULT
  ),
  /** Hidden combat panels — restore from header strip */
  combatGridShelved: CombatGridShelvedSchema.optional(),
  /** Per-panel accent color keys (@deprecated — use combatGridPanelChrome) */
  combatGridPanelAccents: CombatGridPanelAccentsSchema,
  /** Per-panel border, title, and accent chrome */
  combatGridPanelChrome: CombatGridPanelChromeSchema,
  /** Default subsection colors — overridden per panel in palette menus */
  combatGridChromeDefaults: CombatGridChromeDefaultsSchema.optional(),
  /** Closed combat panel items — keys are `panelId:itemKey`; restore from panel strip */
  combatGridItemShelved: z
    .record(z.string(), z.object({ label: z.string() }))
    .optional(),
  /** Per-panel custom order for list/grid rows — keys are item ids within each panel */
  combatGridItemOrder: z.record(z.string(), z.array(z.string())).optional(),
  /** @deprecated migrated to combatGridItemShelved */
  combatGridItemCollapsed: z.record(z.string(), z.literal(true)).optional(),
  /** Per-section desktop grid prefs (all sections except combat legacy keys) */
  sectionGrids: SectionGridsSchema,
  /** Bumped when subsection grid defaults or shelve rules change */
  sectionGridPrefsVersion: z.number().optional(),
  /** 3D physics dice for rest recovery rolls */
  restDice: RestDicePreferencesSchema.optional(),
  /** Browse/purchase gear with default SRD pricing when no campaign shop is linked */
  standaloneShopEnabled: z.boolean().optional(),
});

export type QuickViewSections = z.infer<typeof QuickViewSectionsSchema>;
export type IdentityFieldPreferences = z.infer<
  typeof IdentityFieldPreferencesSchema
>;
export type SheetSectionPreferences = z.infer<
  typeof SheetSectionPreferencesSchema
>;
export type QuickViewPreferences = z.infer<typeof QuickViewPreferencesSchema>;
export type { RestDicePreferences };

export type {
  CombatGridChromeDefaults,
  CombatGridDensity,
  CombatGridFontSizePx,
  CombatGridGap,
  CombatGridGapPx,
  CombatGridLayout,
  CombatGridPanelRadius,
  CombatPanelAccent,
};
export type { CombatGridPanelChromeEntry };
export type CombatGridItemOrderMap = Partial<Record<string, string[]>>;
export { DEFAULT_COMBAT_GRID_LAYOUT, normalizeCombatGridLayout };

function mergePanelChrome(
  prefs: QuickViewPreferences
): Record<string, CombatGridPanelChromeEntry> {
  const chrome: Record<string, CombatGridPanelChromeEntry> = {
    ...(prefs.combatGridPanelChrome ?? {}),
  };
  // Legacy accents only seed chrome when a panel has no explicit accent yet.
  for (const [panelId, accent] of Object.entries(
    prefs.combatGridPanelAccents ?? {}
  )) {
    if (!accent || accent === 'default') continue;
    const existing = chrome[panelId];
    if (existing?.accent) continue;
    chrome[panelId] = { ...existing, accent };
  }
  return chrome;
}

/** Merge palette patches and keep deprecated accent map in sync. */
export function applyCombatPanelChromePatches(
  prefs: QuickViewPreferences,
  updates: Partial<Record<string, Partial<CombatGridPanelChromeEntry>>>
): QuickViewPreferences {
  const chrome: Record<string, CombatGridPanelChromeEntry> = {
    ...mergePanelChrome(prefs),
  };

  for (const [panelId, patch] of Object.entries(updates)) {
    if (!patch) continue;
    const current = chrome[panelId] ?? {};
    const next: Record<string, unknown> = { ...current };
    for (const [key, value] of Object.entries(patch)) {
      if (value === undefined) {
        delete next[key];
      } else {
        next[key] = value;
      }
    }
    chrome[panelId] = next as CombatGridPanelChromeEntry;
  }

  return {
    ...prefs,
    combatGridPanelChrome: chrome,
    combatGridPanelAccents: chromeToLegacyAccents(chrome),
  };
}

function chromeToLegacyAccents(
  chrome: Record<string, CombatGridPanelChromeEntry>
): Record<string, CombatPanelAccent> {
  const accents: Record<string, CombatPanelAccent> = {};
  for (const [panelId, entry] of Object.entries(chrome)) {
    if (entry.accent && entry.accent !== 'default') {
      accents[panelId] = entry.accent;
    }
  }
  return accents;
}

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
  campaignNotes: true,
  tableActions: true,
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
  combatGridDensity: 'ultra',
  combatGridFreeLayout: true,
  combatGridGapXPx: COMBAT_GRID_GAP_DEFAULT,
  combatGridGapYPx: COMBAT_GRID_GAP_DEFAULT,
  combatGridLocked: false,
  combatGridShowLabels: true,
  gridPanelFusion: false,
  combatGridPanelRadius: 'rounded',
  combatGridPanelScroll: true,
  combatGridFontSizePx: COMBAT_PANEL_FONT_SIZE_DEFAULT,
  combatGridHeaderFontSizePx: COMBAT_PANEL_HEADER_FONT_SIZE_DEFAULT,
  combatGridShelved: [],
  combatGridPanelAccents: {},
  combatGridPanelChrome: {},
  combatGridChromeDefaults: {},
  combatGridItemShelved: {},
  combatGridItemOrder: {},
  sectionGrids: {},
  restDice: DEFAULT_REST_DICE_PREFERENCES,
  standaloneShopEnabled: false,
};

export type NormalizedQuickViewPreferences = Omit<
  Required<QuickViewPreferences>,
  | 'combatGridGap'
  | 'combatGridGapPx'
  | 'combatGridItemCollapsed'
  | 'combatGridPanelFusion'
> & {
  combatGridPanelFusion?: boolean;
};

function migrateCombatItemShelved(
  prefs: QuickViewPreferences
): Record<string, { label: string }> {
  const shelved = { ...(prefs.combatGridItemShelved ?? {}) };
  for (const key of Object.keys(prefs.combatGridItemCollapsed ?? {})) {
    if (shelved[key]) continue;
    const colon = key.indexOf(':');
    const label = colon >= 0 ? key.slice(colon + 1) : key;
    shelved[key] = { label };
  }
  return shelved;
}

/** Merge stored preferences with defaults (handles older saves missing new keys). */
export function normalizeQuickViewPreferences(
  prefs?: QuickViewPreferences | null
): NormalizedQuickViewPreferences {
  if (!prefs) {
    return {
      sections: DEFAULT_QUICK_VIEW_SECTIONS,
      identityFields: DEFAULT_IDENTITY_FIELD_PREFERENCES,
      sheetSections: DEFAULT_SHEET_SECTION_PREFERENCES,
      combatGridLayout: DEFAULT_COMBAT_GRID_LAYOUT,
      combatGridDensity: 'ultra',
      combatGridFreeLayout: true,
      combatGridGapXPx: COMBAT_GRID_GAP_DEFAULT,
      combatGridGapYPx: COMBAT_GRID_GAP_DEFAULT,
      combatGridInsetTopPx: resolveCombatGridInsetTopPx(),
      combatGridInsetLeftPx: resolveCombatGridInsetLeftPx(),
      combatGridInsetRightPx: resolveCombatGridInsetRightPx(),
      combatGridLocked: false,
      combatGridShowLabels: true,
      gridPanelFusion: false,
      combatGridPanelRadius: 'rounded',
      combatGridPanelScroll: true,
      combatGridFontSizePx: COMBAT_PANEL_FONT_SIZE_DEFAULT,
      combatGridHeaderFontSizePx: COMBAT_PANEL_HEADER_FONT_SIZE_DEFAULT,
      combatGridShelved: [],
      combatGridPanelAccents: {},
      combatGridPanelChrome: {},
      combatGridChromeDefaults: {},
      combatGridItemShelved: {},
      combatGridItemOrder: {},
      sectionGrids: {},
      sectionGridPrefsVersion: SECTION_GRID_PREFS_VERSION,
      restDice: DEFAULT_REST_DICE_PREFERENCES,
      standaloneShopEnabled: false,
    };
  }
  const density: CombatGridDensity = 'ultra';
  const sectionGridsMigration = migrateSectionGridsPrefs(
    prefs.sectionGrids,
    prefs.sectionGridPrefsVersion
  );
  const combatGridPanelChrome = mergePanelChrome(prefs);
  const combatGridGapXPx = resolveCombatGridGapXPx(prefs);
  const combatGridGapYPx = resolveCombatGridGapYPx(prefs);
  const combatGridInsetTopPx = resolveCombatGridInsetTopPx(prefs);
  const combatGridInsetLeftPx = resolveCombatGridInsetLeftPx(prefs);
  const combatGridInsetRightPx = resolveCombatGridInsetRightPx(prefs);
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
    combatGridLayout: normalizeCombatGridLayout(
      prefs.combatGridLayout,
      density
    ),
    combatGridDensity: density,
    combatGridFreeLayout: true,
    combatGridGapXPx,
    combatGridGapYPx,
    combatGridInsetTopPx,
    combatGridInsetLeftPx,
    combatGridInsetRightPx,
    combatGridLocked: prefs.combatGridLocked ?? false,
    combatGridShowLabels: prefs.combatGridShowLabels ?? true,
    gridPanelFusion: prefs.gridPanelFusion ?? false,
    combatGridPanelFusion: prefs.combatGridPanelFusion,
    combatGridPanelRadius: prefs.combatGridPanelRadius ?? 'rounded',
    combatGridPanelScroll: prefs.combatGridPanelScroll ?? true,
    combatGridFontSizePx: resolveCombatGridFontSizePx(prefs),
    combatGridHeaderFontSizePx: resolveCombatGridHeaderFontSizePx(prefs),
    combatGridShelved: prefs.combatGridShelved ?? [],
    combatGridPanelChrome,
    combatGridPanelAccents: chromeToLegacyAccents(combatGridPanelChrome),
    combatGridChromeDefaults: prefs.combatGridChromeDefaults ?? {},
    combatGridItemShelved: migrateCombatItemShelved(prefs),
    combatGridItemOrder: prefs.combatGridItemOrder ?? {},
    sectionGrids: sectionGridsMigration.sectionGrids,
    sectionGridPrefsVersion: sectionGridsMigration.sectionGridPrefsVersion,
    restDice: normalizeRestDicePreferences(prefs.restDice),
    standaloneShopEnabled: prefs.standaloneShopEnabled ?? false,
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
