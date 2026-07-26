import { z } from 'zod';
import type { QuickViewPreferences } from '@/lib/schemas/quick-view';
import {
  DEFAULT_COMBAT_GRID_LAYOUT,
  normalizeCombatGridLayout,
} from '../combat-grid-layout';
import {
  COMBAT_GRID_GAP_DEFAULT,
  COMBAT_PANEL_FONT_SIZE_DEFAULT,
  COMBAT_PANEL_HEADER_FONT_SIZE_DEFAULT,
  type CombatGridChromeDefaults,
  CombatGridChromeDefaultsSchema,
  type CombatGridFontSizePx,
  CombatGridFontSizePxSchema,
  type CombatGridGapPx,
  CombatGridGapPxSchema,
  CombatGridInsetPxSchema,
  CombatGridPanelAccentsSchema,
  type CombatGridPanelChromeEntry,
  CombatGridPanelChromeSchema,
  type CombatGridPanelRadius,
  CombatGridPanelRadiusSchema,
  type CombatPanelAccent,
  derivePanelAccentsFromChrome,
  resolveCombatGridFontSizePx,
  resolveCombatGridGapXPx,
  resolveCombatGridGapYPx,
  resolveCombatGridHeaderFontSizePx,
  resolveCombatGridInsetLeftPx,
  resolveCombatGridInsetRightPx,
  resolveCombatGridInsetTopPx,
} from '../combat-grid-prefs';
import {
  normalizeSectionGridLayout,
  type SheetGridLayout,
  SheetGridLayoutSchema,
} from './layout';
import {
  getSectionGridConfig,
  GRID_SECTION_IDS,
  type GridSectionId,
} from './registry';

const SectionGridPrefsSchema = z.object({
  layout: SheetGridLayoutSchema.optional(),
  shelved: z.array(z.string()).default([]),
  gapXPx: CombatGridGapPxSchema.optional(),
  gapYPx: CombatGridGapPxSchema.optional(),
  insetTopPx: CombatGridInsetPxSchema.optional(),
  insetLeftPx: CombatGridInsetPxSchema.optional(),
  insetRightPx: CombatGridInsetPxSchema.optional(),
  locked: z.boolean().default(false),
  showLabels: z.boolean().default(true),
  /** When set, overrides sheet-wide gridPanelFusion for this section */
  panelFusion: z.boolean().optional(),
  panelRadius: CombatGridPanelRadiusSchema.default('rounded'),
  panelScroll: z.boolean().default(true),
  fontSizePx: CombatGridFontSizePxSchema.optional(),
  headerFontSizePx: CombatGridFontSizePxSchema.optional(),
  panelAccents: CombatGridPanelAccentsSchema.optional(),
  panelChrome: CombatGridPanelChromeSchema.optional(),
  chromeDefaults: CombatGridChromeDefaultsSchema.optional(),
  itemShelved: z.record(z.string(), z.object({ label: z.string() })).optional(),
  itemOrder: z.record(z.string(), z.array(z.string())).optional(),
});

export type SectionGridPrefs = z.infer<typeof SectionGridPrefsSchema>;

export const SectionGridsSchema = z
  .record(z.string(), SectionGridPrefsSchema)
  .optional();

export type SectionGrids = z.infer<typeof SectionGridsSchema>;

/** Bump when subsection registry or default visibility rules change. */
export const SECTION_GRID_PREFS_VERSION = 4;

function sanitizeShelvedForSection(
  sectionId: GridSectionId,
  shelved: string[] | undefined
): string[] {
  const panelIds = getSectionGridConfig(sectionId).panelIds;
  const mapped = (shelved ?? []).flatMap(id =>
    splitLegacyPanelId(sectionId, id)
  );
  const valid = mapped.filter(id =>
    (panelIds as readonly string[]).includes(id)
  );
  if (valid.length >= panelIds.length) {
    return [];
  }
  return valid;
}

/** One-time migrations + shelved sanitization for all section grids. */
export function migrateSectionGridsPrefs(
  sectionGrids: SectionGrids | undefined,
  prefsVersion: number | undefined
): {
  sectionGrids: NonNullable<SectionGrids>;
  sectionGridPrefsVersion: number;
} {
  let grids: NonNullable<SectionGrids> = { ...sectionGrids };
  let version = prefsVersion ?? 0;

  if (version < SECTION_GRID_PREFS_VERSION) {
    for (const sectionId of GRID_SECTION_IDS) {
      if (sectionId === 'combat') continue;
      const stored = grids[sectionId];
      if (!stored) continue;
      const migrated = migrateLegacySectionPrefs(sectionId, stored) ?? stored;
      grids = {
        ...grids,
        [sectionId]: {
          ...migrated,
          shelved: sanitizeShelvedForSection(sectionId, migrated.shelved),
        },
      };
    }
    version = SECTION_GRID_PREFS_VERSION;
  }

  for (const sectionId of GRID_SECTION_IDS) {
    if (sectionId === 'combat') continue;
    const stored = grids[sectionId];
    if (!stored) continue;
    const shelved = sanitizeShelvedForSection(sectionId, stored.shelved);
    if (shelved !== stored.shelved) {
      grids = { ...grids, [sectionId]: { ...stored, shelved } };
    }
  }

  return { sectionGrids: grids, sectionGridPrefsVersion: version };
}

export interface NormalizedSectionGridPrefs {
  layout: SheetGridLayout;
  shelved: string[];
  gapXPx: CombatGridGapPx;
  gapYPx: CombatGridGapPx;
  insetTopPx: number;
  insetLeftPx: number;
  insetRightPx: number;
  locked: boolean;
  showLabels: boolean;
  /** Undefined = inherit sheet-wide gridPanelFusion */
  panelFusion?: boolean;
  panelRadius: CombatGridPanelRadius;
  panelScroll: boolean;
  fontSizePx: CombatGridFontSizePx;
  headerFontSizePx: CombatGridFontSizePx;
  panelAccents: Partial<Record<string, CombatPanelAccent>>;
  panelChrome: Partial<Record<string, CombatGridPanelChromeEntry>>;
  chromeDefaults: Partial<CombatGridChromeDefaults>;
  itemShelved: Record<string, { label: string }>;
  itemOrder: Record<string, string[]>;
}

const SECTION_LEGACY_PANEL_SPLITS: Partial<
  Record<GridSectionId, Record<string, readonly string[]>>
> = {
  domain: { loadout: ['active', 'vault'] },
  companion: { companion: ['profile', 'stress', 'training'] },
  beastform: { beastform: ['controls', 'active-form'] },
  rest: { recovery: ['short-rest', 'long-rest'] },
};

function splitLegacyPanelId(
  sectionId: GridSectionId,
  panelId: string
): readonly string[] {
  const splits = SECTION_LEGACY_PANEL_SPLITS[sectionId];
  return splits?.[panelId] ?? [panelId];
}

/** Split panel width across N ids without rounding drift (sums to totalW). */
function splitPanelWidths(totalW: number, count: number): number[] {
  const safeCount = Math.max(1, count);
  const base = Math.floor(totalW / safeCount);
  const remainder = totalW - base * safeCount;
  return Array.from({ length: safeCount }, (_, index) =>
    index < remainder ? base + 1 : base
  );
}

function prefsTouchLegacyIds(
  stored: SectionGridPrefs,
  legacyIds: string[]
): boolean {
  const touchesLegacy = (ids: readonly string[] | undefined) =>
    ids?.some(id => legacyIds.includes(id)) ?? false;

  return (
    touchesLegacy(stored.shelved) ||
    (stored.layout?.some(item => legacyIds.includes(item.i)) ?? false) ||
    legacyIds.some(
      id => stored.panelChrome?.[id] || stored.panelAccents?.[id]
    ) ||
    legacyIds.some(id => stored.itemOrder?.[id] || stored.itemShelved?.[id])
  );
}

function splitLegacyLayout(
  sectionId: GridSectionId,
  layout: SectionGridPrefs['layout']
): SectionGridPrefs['layout'] {
  return layout?.flatMap(item => {
    const nextIds = splitLegacyPanelId(sectionId, item.i);
    if (nextIds.length === 1 && nextIds[0] === item.i) return [item];
    const widths = splitPanelWidths(item.w, nextIds.length);
    let xCursor = item.x;
    return nextIds.map((nextId, index) => {
      const w = widths[index] ?? 1;
      const next = {
        ...item,
        i: nextId,
        x: xCursor,
        w,
      };
      xCursor += w;
      return next;
    });
  });
}

/** Copy legacy-keyed chrome/accent/order/shelved entries onto their split ids. */
function remapLegacyKeyedRecords(
  splits: Record<string, readonly string[]>,
  stored: SectionGridPrefs
): Pick<
  SectionGridPrefs,
  'panelChrome' | 'panelAccents' | 'itemOrder' | 'itemShelved'
> {
  const panelChrome = { ...stored.panelChrome };
  const panelAccents = { ...stored.panelAccents };
  const itemOrder = { ...stored.itemOrder };
  const itemShelved = { ...stored.itemShelved };

  for (const legacyId of Object.keys(splits)) {
    const nextIds = splits[legacyId] ?? [legacyId];
    const chromeEntry = panelChrome[legacyId];
    const accent = panelAccents[legacyId];
    const order = itemOrder[legacyId];
    const shelvedItems = itemShelved[legacyId];

    for (const nextId of nextIds) {
      if (chromeEntry && !panelChrome[nextId]) {
        panelChrome[nextId] = chromeEntry;
      }
      if (accent && !panelAccents[nextId]) {
        panelAccents[nextId] = accent;
      }
      if (order && !itemOrder[nextId]) {
        itemOrder[nextId] = order;
      }
      if (shelvedItems && !itemShelved[nextId]) {
        itemShelved[nextId] = shelvedItems;
      }
    }

    delete panelChrome[legacyId];
    delete panelAccents[legacyId];
    delete itemOrder[legacyId];
    delete itemShelved[legacyId];
  }

  return { panelChrome, panelAccents, itemOrder, itemShelved };
}

function migrateLegacySectionPrefs(
  sectionId: GridSectionId,
  stored?: SectionGridPrefs | null
): SectionGridPrefs | null | undefined {
  if (!stored) return stored;

  const splits = SECTION_LEGACY_PANEL_SPLITS[sectionId];
  if (!splits) return stored;

  if (!prefsTouchLegacyIds(stored, Object.keys(splits))) {
    return stored;
  }

  const shelved = (stored.shelved ?? []).flatMap(id =>
    splitLegacyPanelId(sectionId, id)
  );

  return {
    ...stored,
    shelved,
    layout: splitLegacyLayout(sectionId, stored.layout),
    ...remapLegacyKeyedRecords(splits, stored),
  };
}

function mergePanelChromeFromStored(
  stored?: Partial<Record<string, CombatGridPanelChromeEntry>>,
  accents?: Partial<Record<string, CombatPanelAccent>>
): Partial<Record<string, CombatGridPanelChromeEntry>> {
  const chrome: Partial<Record<string, CombatGridPanelChromeEntry>> = {
    ...stored,
  };
  for (const [panelId, accent] of Object.entries(accents ?? {})) {
    if (!accent || accent === 'default') continue;
    const existing = chrome[panelId];
    if (existing?.accent) continue;
    chrome[panelId] = { ...existing, accent };
  }
  return chrome;
}

function defaultSectionGridPrefs(
  sectionId: GridSectionId
): NormalizedSectionGridPrefs {
  const config = getSectionGridConfig(sectionId);
  return {
    layout: structuredClone(config.defaultLayout),
    shelved: [],
    gapXPx: COMBAT_GRID_GAP_DEFAULT,
    gapYPx: COMBAT_GRID_GAP_DEFAULT,
    insetTopPx: resolveCombatGridInsetTopPx(),
    insetLeftPx: resolveCombatGridInsetLeftPx(),
    insetRightPx: resolveCombatGridInsetRightPx(),
    locked: false,
    showLabels: true,
    panelRadius: 'rounded',
    panelScroll: true,
    fontSizePx: COMBAT_PANEL_FONT_SIZE_DEFAULT,
    headerFontSizePx: COMBAT_PANEL_HEADER_FONT_SIZE_DEFAULT,
    panelAccents: {},
    panelChrome: {},
    chromeDefaults: {},
    itemShelved: {},
    itemOrder: {},
  };
}

function normalizeStoredSectionPrefs(
  sectionId: GridSectionId,
  stored?: SectionGridPrefs | null
): NormalizedSectionGridPrefs {
  const legacyMigrated = migrateLegacySectionPrefs(sectionId, stored);
  const migrated = {
    ...legacyMigrated,
    shelved: sanitizeShelvedForSection(sectionId, legacyMigrated?.shelved),
  };
  const defaults = defaultSectionGridPrefs(sectionId);
  const config = getSectionGridConfig(sectionId);
  const panelChrome = mergePanelChromeFromStored(
    migrated?.panelChrome,
    migrated?.panelAccents
  );

  const layout = normalizeSectionGridLayout(
    migrated?.layout,
    config.panelIds,
    config.defaultLayout
  );

  return {
    layout,
    shelved: migrated?.shelved ?? [],
    gapXPx: migrated?.gapXPx ?? defaults.gapXPx,
    gapYPx: migrated?.gapYPx ?? defaults.gapYPx,
    insetTopPx: migrated?.insetTopPx ?? defaults.insetTopPx,
    insetLeftPx: migrated?.insetLeftPx ?? defaults.insetLeftPx,
    insetRightPx: migrated?.insetRightPx ?? defaults.insetRightPx,
    locked: migrated?.locked ?? false,
    showLabels: migrated?.showLabels ?? true,
    panelFusion: migrated?.panelFusion,
    panelRadius: migrated?.panelRadius ?? 'rounded',
    panelScroll: migrated?.panelScroll ?? true,
    fontSizePx: migrated?.fontSizePx ?? defaults.fontSizePx,
    headerFontSizePx: migrated?.headerFontSizePx ?? defaults.headerFontSizePx,
    panelAccents: derivePanelAccentsFromChrome(panelChrome),
    panelChrome,
    chromeDefaults: migrated?.chromeDefaults ?? {},
    itemShelved: migrated?.itemShelved ?? {},
    itemOrder: migrated?.itemOrder ?? {},
  };
}

/** Read normalized grid prefs for any section — combat uses legacy keys as fallback. */
export function getSectionGridPrefs(
  prefs: QuickViewPreferences | undefined | null,
  sectionId: GridSectionId
): NormalizedSectionGridPrefs {
  if (!prefs) {
    return defaultSectionGridPrefs(sectionId);
  }

  if (sectionId === 'combat') {
    const panelChrome = mergePanelChromeFromStored(
      prefs.combatGridPanelChrome,
      prefs.combatGridPanelAccents
    );
    return {
      layout: normalizeCombatGridLayout(
        prefs.combatGridLayout ?? DEFAULT_COMBAT_GRID_LAYOUT,
        'ultra'
      ),
      shelved: [...(prefs.combatGridShelved ?? [])],
      gapXPx: resolveCombatGridGapXPx(prefs),
      gapYPx: resolveCombatGridGapYPx(prefs),
      insetTopPx: resolveCombatGridInsetTopPx(prefs),
      insetLeftPx: resolveCombatGridInsetLeftPx(prefs),
      insetRightPx: resolveCombatGridInsetRightPx(prefs),
      locked: prefs.combatGridLocked ?? false,
      showLabels: prefs.combatGridShowLabels ?? true,
      panelFusion: prefs.combatGridPanelFusion,
      panelRadius: prefs.combatGridPanelRadius ?? 'rounded',
      panelScroll: prefs.combatGridPanelScroll ?? true,
      fontSizePx: resolveCombatGridFontSizePx(prefs),
      headerFontSizePx: resolveCombatGridHeaderFontSizePx(prefs),
      panelAccents: derivePanelAccentsFromChrome(panelChrome),
      panelChrome,
      chromeDefaults: prefs.combatGridChromeDefaults ?? {},
      itemShelved: prefs.combatGridItemShelved ?? {},
      itemOrder: prefs.combatGridItemOrder ?? {},
    };
  }

  const gridsMigration = migrateSectionGridsPrefs(
    prefs.sectionGrids,
    prefs.sectionGridPrefsVersion
  );
  const stored = migrateLegacySectionPrefs(
    sectionId,
    gridsMigration.sectionGrids?.[sectionId]
  );
  return normalizeStoredSectionPrefs(sectionId, stored);
}

export function applySectionPanelChromePatches(
  prefs: QuickViewPreferences,
  sectionId: GridSectionId,
  updates: Partial<Record<string, Partial<CombatGridPanelChromeEntry>>>
): QuickViewPreferences {
  const current = getSectionGridPrefs(prefs, sectionId);
  const chrome: Partial<Record<string, CombatGridPanelChromeEntry>> = {
    ...current.panelChrome,
  };

  for (const [panelId, patch] of Object.entries(updates)) {
    if (!patch) continue;
    const entry = chrome[panelId] ?? {};
    const next: Record<string, unknown> = { ...entry };
    for (const [key, value] of Object.entries(patch)) {
      if (value === undefined) {
        delete next[key];
      } else {
        next[key] = value;
      }
    }
    chrome[panelId] = next as CombatGridPanelChromeEntry;
  }

  const chromeRecord = chrome as Record<string, CombatGridPanelChromeEntry>;

  if (sectionId === 'combat') {
    return {
      ...prefs,
      combatGridPanelChrome: chromeRecord,
    };
  }

  const sectionPatch: SectionGridPrefs = {
    shelved: current.shelved,
    locked: current.locked,
    showLabels: current.showLabels,
    panelFusion: current.panelFusion,
    panelRadius: current.panelRadius,
    panelScroll: current.panelScroll,
    ...prefs.sectionGrids?.[sectionId],
    panelChrome: chromeRecord,
  };

  return {
    ...prefs,
    sectionGrids: {
      ...prefs.sectionGrids,
      [sectionId]: sectionPatch,
    },
  };
}

export function patchSectionGridPrefs(
  prefs: QuickViewPreferences,
  sectionId: GridSectionId,
  patch: Partial<SectionGridPrefs>
): QuickViewPreferences {
  if (sectionId === 'combat') {
    return {
      ...prefs,
      combatGridLayout: patch.layout ?? prefs.combatGridLayout,
      combatGridShelved: (patch.shelved ??
        prefs.combatGridShelved) as typeof prefs.combatGridShelved,
      combatGridGapXPx: patch.gapXPx ?? prefs.combatGridGapXPx,
      combatGridGapYPx: patch.gapYPx ?? prefs.combatGridGapYPx,
      combatGridInsetTopPx: patch.insetTopPx ?? prefs.combatGridInsetTopPx,
      combatGridInsetLeftPx: patch.insetLeftPx ?? prefs.combatGridInsetLeftPx,
      combatGridInsetRightPx:
        patch.insetRightPx ?? prefs.combatGridInsetRightPx,
      combatGridLocked: patch.locked ?? prefs.combatGridLocked,
      combatGridShowLabels: patch.showLabels ?? prefs.combatGridShowLabels,
      combatGridPanelFusion:
        'panelFusion' in patch
          ? patch.panelFusion
          : prefs.combatGridPanelFusion,
      combatGridPanelRadius: patch.panelRadius ?? prefs.combatGridPanelRadius,
      combatGridPanelScroll: patch.panelScroll ?? prefs.combatGridPanelScroll,
      combatGridFontSizePx: patch.fontSizePx ?? prefs.combatGridFontSizePx,
      combatGridHeaderFontSizePx:
        patch.headerFontSizePx ?? prefs.combatGridHeaderFontSizePx,
      combatGridPanelChrome: patch.panelChrome ?? prefs.combatGridPanelChrome,
      combatGridChromeDefaults:
        patch.chromeDefaults ?? prefs.combatGridChromeDefaults,
      combatGridItemShelved: patch.itemShelved ?? prefs.combatGridItemShelved,
      combatGridItemOrder: patch.itemOrder ?? prefs.combatGridItemOrder,
    };
  }

  const current = prefs.sectionGrids?.[sectionId];
  const merged: SectionGridPrefs = {
    shelved: [],
    locked: false,
    showLabels: true,
    panelRadius: 'rounded',
    panelScroll: true,
    ...current,
    ...patch,
  };
  if ('panelFusion' in patch && patch.panelFusion === undefined) {
    delete merged.panelFusion;
  }
  return {
    ...prefs,
    sectionGrids: {
      ...prefs.sectionGrids,
      [sectionId]: merged,
    },
  };
}
