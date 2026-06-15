import type { LayoutItem } from 'react-grid-layout';
import { z } from 'zod';

import type { CombatGridLayout } from './combat-grid-layout';

export const CombatGridDensitySchema = z.enum(['coarse', 'fine', 'ultra']);
export type CombatGridDensity = z.infer<typeof CombatGridDensitySchema>;

/** Layout is always persisted in 100-column coordinates. */
export const COMBAT_GRID_STORAGE_COLS = 100;

/** Row tile count — mirrors column count so each axis scales independently. */
export const COMBAT_GRID_STORAGE_ROWS = 100;

/** Single display grid — same as storage column count. */
export const COMBAT_GRID_COLS = COMBAT_GRID_STORAGE_COLS;

/** Column tile width in px (container width / 100 minus horizontal padding). */
export function computeCombatColWidth(
  containerWidth: number,
  paddingX = 0
): number {
  if (containerWidth <= 0) return 12;
  const pad = paddingX * 2;
  return Math.max(
    8,
    Math.floor((containerWidth - pad) / COMBAT_GRID_STORAGE_COLS)
  );
}

/** Row tile height in px (container height / 100 minus top inset). */
export function computeCombatRowHeight(
  containerHeight: number,
  paddingY = 0
): number {
  if (containerHeight <= 0) return 12;
  const inner = containerHeight - paddingY;
  return Math.max(8, Math.floor(inner / COMBAT_GRID_STORAGE_ROWS));
}

/** How many row tiles fit in the viewport without a partial overflow row. */
export function computeCombatVisibleRows(
  containerHeight: number,
  rowHeight: number,
  marginY: number,
  paddingY: number
): number {
  if (containerHeight <= 0 || rowHeight <= 0) return 1;
  const inner = containerHeight - paddingY * 2;
  if (inner <= rowHeight) return 1;
  return Math.max(1, Math.floor((inner + marginY) / (rowHeight + marginY)));
}

/** Pixel height for a whole number of grid rows (clips partial bottom row). */
export function computeCombatGridPixelHeight(
  visibleRows: number,
  rowHeight: number,
  marginY: number,
  paddingY: number
): number {
  if (visibleRows <= 0) return paddingY * 2;
  return (
    visibleRows * rowHeight +
    Math.max(0, visibleRows - 1) * marginY +
    paddingY * 2
  );
}

/** Bottom-most grid row occupied by layout items (for scrollable canvas height). */
export function computeCombatGridContentRows(
  layout: readonly LayoutItem[]
): number {
  if (!layout.length) return 1;
  return Math.max(1, ...layout.map(item => item.y + item.h));
}

/** Display scale: canonical 48-col storage → react-grid-layout cols per density. */
export const COMBAT_GRID_DISPLAY_SCALE: Record<CombatGridDensity, number> = {
  coarse: 0.25,
  fine: 0.5,
  ultra: 1,
};

export const COMBAT_GRID_DENSITY_CONFIG = {
  coarse: { cols: 12, rowHeight: 50, label: '12×y (standard)' },
  fine: { cols: 24, rowHeight: 25, label: '24×2y (fine)' },
  ultra: { cols: 100, rowHeight: 12.5, label: '100×100 (independent axes)' },
} as const;

export const CombatGridGapSchema = z.enum(['none', 'tight', 'normal', 'loose']);
export type CombatGridGap = z.infer<typeof CombatGridGapSchema>;

export const COMBAT_GRID_GAP_MIN = 0;
export const COMBAT_GRID_GAP_MAX = 24;
export const COMBAT_GRID_GAP_DEFAULT = 10;

export const COMBAT_GRID_INSET_MIN = 0;
export const COMBAT_GRID_INSET_MAX = 32;
export const COMBAT_GRID_INSET_DEFAULT = 6;

export const CombatGridInsetPxSchema = z
  .number()
  .int()
  .min(COMBAT_GRID_INSET_MIN)
  .max(COMBAT_GRID_INSET_MAX);

export type CombatGridInsetPx = z.infer<typeof CombatGridInsetPxSchema>;

function clampCombatGridInsetPx(value: number): number {
  return Math.min(
    COMBAT_GRID_INSET_MAX,
    Math.max(COMBAT_GRID_INSET_MIN, Math.round(value))
  );
}

export function resolveCombatGridInsetTopPx(prefs?: {
  combatGridInsetTopPx?: number | null;
  combatGridGapXPx?: number | null;
}): number {
  if (
    typeof prefs?.combatGridInsetTopPx === 'number' &&
    Number.isFinite(prefs.combatGridInsetTopPx)
  ) {
    return clampCombatGridInsetPx(prefs.combatGridInsetTopPx);
  }
  const gap = resolveCombatGridGapXPx(prefs);
  return clampCombatGridInsetPx(gap);
}

export function resolveCombatGridInsetLeftPx(prefs?: {
  combatGridInsetLeftPx?: number | null;
  combatGridGapXPx?: number | null;
}): number {
  if (
    typeof prefs?.combatGridInsetLeftPx === 'number' &&
    Number.isFinite(prefs.combatGridInsetLeftPx)
  ) {
    return clampCombatGridInsetPx(prefs.combatGridInsetLeftPx);
  }
  const gap = resolveCombatGridGapXPx(prefs);
  return clampCombatGridInsetPx(gap);
}

export function resolveCombatGridInsetRightPx(prefs?: {
  combatGridInsetRightPx?: number | null;
  combatGridGapXPx?: number | null;
}): number {
  if (
    typeof prefs?.combatGridInsetRightPx === 'number' &&
    Number.isFinite(prefs.combatGridInsetRightPx)
  ) {
    return clampCombatGridInsetPx(prefs.combatGridInsetRightPx);
  }
  const gap = resolveCombatGridGapXPx(prefs);
  return clampCombatGridInsetPx(gap);
}

/** @deprecated Legacy preset keys — use combatGridGapPx */
export const COMBAT_GRID_GAP_LEGACY_PX: Record<CombatGridGap, number> = {
  none: 0,
  tight: 4,
  normal: 8,
  loose: 12,
};

/** Quick-set chips in the customizer (px values). */
export const COMBAT_GRID_GAP_PRESETS = [
  { label: 'None', px: 0 },
  { label: 'Tight', px: 4 },
  { label: 'Normal', px: 10 },
  { label: 'Loose', px: 14 },
  { label: 'Wide', px: 20 },
] as const;

export const CombatGridGapPxSchema = z
  .number()
  .int()
  .min(COMBAT_GRID_GAP_MIN)
  .max(COMBAT_GRID_GAP_MAX);

export type CombatGridGapPx = z.infer<typeof CombatGridGapPxSchema>;

function clampCombatGridGapPx(value: number): number {
  return Math.min(
    COMBAT_GRID_GAP_MAX,
    Math.max(COMBAT_GRID_GAP_MIN, Math.round(value))
  );
}

function resolveLegacyUnifiedGapPx(prefs?: {
  combatGridGapPx?: number | null;
  combatGridGap?: CombatGridGap | null;
}): number | null {
  if (
    typeof prefs?.combatGridGapPx === 'number' &&
    Number.isFinite(prefs.combatGridGapPx)
  ) {
    return clampCombatGridGapPx(prefs.combatGridGapPx);
  }
  const legacy = prefs?.combatGridGap;
  if (legacy && legacy in COMBAT_GRID_GAP_LEGACY_PX) {
    return COMBAT_GRID_GAP_LEGACY_PX[legacy];
  }
  return null;
}

/** Resolve horizontal gap (px). */
export function resolveCombatGridGapXPx(prefs?: {
  combatGridGapXPx?: number | null;
  combatGridGapPx?: number | null;
  combatGridGap?: CombatGridGap | null;
}): number {
  if (
    typeof prefs?.combatGridGapXPx === 'number' &&
    Number.isFinite(prefs.combatGridGapXPx)
  ) {
    return clampCombatGridGapPx(prefs.combatGridGapXPx);
  }
  return resolveLegacyUnifiedGapPx(prefs) ?? COMBAT_GRID_GAP_DEFAULT;
}

/** Resolve vertical gap (px). */
export function resolveCombatGridGapYPx(prefs?: {
  combatGridGapYPx?: number | null;
  combatGridGapPx?: number | null;
  combatGridGap?: CombatGridGap | null;
}): number {
  if (
    typeof prefs?.combatGridGapYPx === 'number' &&
    Number.isFinite(prefs.combatGridGapYPx)
  ) {
    return clampCombatGridGapPx(prefs.combatGridGapYPx);
  }
  return resolveLegacyUnifiedGapPx(prefs) ?? COMBAT_GRID_GAP_DEFAULT;
}

/** @deprecated Use resolveCombatGridGapXPx / resolveCombatGridGapYPx */
export function resolveCombatGridGapPx(prefs?: {
  combatGridGapPx?: number | null;
  combatGridGap?: CombatGridGap | null;
}): number {
  return resolveCombatGridGapXPx(prefs);
}

/** Margin between cells; edge padding scales slightly softer per axis. */
export function getCombatGridGapSpacingFromPx(
  gapXPx: number,
  gapYPx: number = gapXPx
): {
  margin: readonly [number, number];
  padding: readonly [number, number];
} {
  const marginX = clampCombatGridGapPx(gapXPx);
  const marginY = clampCombatGridGapPx(gapYPx);
  return {
    margin: [marginX, marginY],
    padding: [
      Math.max(0, Math.round(marginX * 0.75)),
      Math.max(0, Math.round(marginY * 0.75)),
    ],
  };
}

/** @deprecated Use getCombatGridGapSpacingFromPx(resolveCombatGridGapPx(...)) */
export function getCombatGridGapSpacing(gap: CombatGridGap = 'normal') {
  return getCombatGridGapSpacingFromPx(COMBAT_GRID_GAP_LEGACY_PX[gap]);
}

export const CombatGridPanelRadiusSchema = z.enum([
  'none',
  'subtle',
  'rounded',
]);
export type CombatGridPanelRadius = z.infer<typeof CombatGridPanelRadiusSchema>;

export const COMBAT_GRID_PANEL_RADIUS_CONFIG = {
  none: { radius: '0', label: 'Square' },
  subtle: { radius: '0.25rem', label: 'Subtle' },
  rounded: { radius: '0.5rem', label: 'Rounded' },
} as const;

export function getCombatGridPanelRadiusValue(
  radius: CombatGridPanelRadius = 'rounded'
): string {
  return (
    COMBAT_GRID_PANEL_RADIUS_CONFIG[radius]?.radius ??
    COMBAT_GRID_PANEL_RADIUS_CONFIG.rounded.radius
  );
}

export const CombatPanelAccentSchema = z.enum([
  'default',
  'rose',
  'amber',
  'emerald',
  'sky',
  'violet',
  'orange',
  'slate',
]);

export type CombatPanelAccent = z.infer<typeof CombatPanelAccentSchema>;

export const COMBAT_PANEL_ACCENT_COLORS: Record<
  CombatPanelAccent,
  string | null
> = {
  default: null,
  rose: '#f43f5e',
  amber: '#f59e0b',
  emerald: '#10b981',
  sky: '#0ea5e9',
  violet: '#8b5cf6',
  orange: '#f97316',
  slate: '#94a3b8',
};

export const CombatGridPanelAccentsSchema = z
  .record(z.string(), CombatPanelAccentSchema)
  .optional();

const CombatPanelHexColorSchema = z
  .string()
  .regex(/^#[0-9A-Fa-f]{6}$/)
  .optional();

export const CombatGridPanelChromeEntrySchema = z.object({
  accent: CombatPanelAccentSchema.optional(),
  border: CombatPanelAccentSchema.optional(),
  titleBg: CombatPanelAccentSchema.optional(),
  /** Panel body / content area background */
  contentBg: CombatPanelAccentSchema.optional(),
  /** Flow rows, chips, and other item containers inside the panel */
  itemBg: CombatPanelAccentSchema.optional(),
  /** Left accent stripe on list rows / chips (falls back to header stripe) */
  itemAccent: CombatPanelAccentSchema.optional(),
  accentHex: CombatPanelHexColorSchema,
  borderHex: CombatPanelHexColorSchema,
  titleBgHex: CombatPanelHexColorSchema,
  contentBgHex: CombatPanelHexColorSchema,
  itemBgHex: CombatPanelHexColorSchema,
  itemAccentHex: CombatPanelHexColorSchema,
  /** Inner inset around panel content (px) */
  paddingPx: z.number().int().min(0).max(20).optional(),
  /** Gap between items inside the panel (px) */
  contentGapPx: z.number().int().min(0).max(16).optional(),
  /** Override sheet default body font size for this panel (px) */
  fontSizePx: z.number().int().min(8).max(18).optional(),
  /** Override sheet default header font size for this panel (px) */
  headerFontSizePx: z.number().int().min(8).max(18).optional(),
  /**
   * List item layout inside panels with flow rows.
   * auto = responsive card grid; row = single horizontal strip; column = single vertical stack.
   */
  listLayout: z.enum(['auto', 'row', 'column']).optional(),
  /** Stack order when panels overlap — higher draws on top; omit for position-based auto */
  layerZ: z.number().int().min(-10).max(200).optional(),
  /**
   * Fuse panel chrome into the grid background (hide border/header until hover).
   * Omit to inherit section default; false forces framed chrome.
   */
  fusion: z.boolean().optional(),
});

/** Resolve whether a panel should use fusion chrome (sheet → section → panel). */
export function resolvePanelFusionMode(
  globalFusion: boolean,
  sectionFusion?: boolean,
  panelFusion?: boolean
): boolean {
  if (typeof panelFusion === 'boolean') return panelFusion;
  if (typeof sectionFusion === 'boolean') return sectionFusion;
  return globalFusion;
}

export type CombatPanelListLayout = NonNullable<
  CombatGridPanelChromeEntry['listLayout']
>;

export type CombatGridPanelChromeEntry = z.infer<
  typeof CombatGridPanelChromeEntrySchema
>;

export const CombatGridPanelChromeSchema = z
  .record(z.string(), CombatGridPanelChromeEntrySchema)
  .optional();

/** Sheet-wide defaults for subsection chrome colors (per-panel overrides win). */
export const CombatGridChromeDefaultsSchema = z.object({
  accent: CombatPanelAccentSchema.optional(),
  border: CombatPanelAccentSchema.optional(),
  titleBg: CombatPanelAccentSchema.optional(),
  contentBg: CombatPanelAccentSchema.optional(),
  itemBg: CombatPanelAccentSchema.optional(),
  itemAccent: CombatPanelAccentSchema.optional(),
  accentHex: CombatPanelHexColorSchema,
  borderHex: CombatPanelHexColorSchema,
  titleBgHex: CombatPanelHexColorSchema,
  contentBgHex: CombatPanelHexColorSchema,
  itemBgHex: CombatPanelHexColorSchema,
  itemAccentHex: CombatPanelHexColorSchema,
});

export type CombatGridChromeDefaults = z.infer<
  typeof CombatGridChromeDefaultsSchema
>;

export const COMBAT_PANEL_LAYER_MIN = -10;
export const COMBAT_PANEL_LAYER_MAX = 200;

export const COMBAT_PANEL_FONT_SIZE_MIN = 8;
export const COMBAT_PANEL_FONT_SIZE_MAX = 18;
export const COMBAT_PANEL_FONT_SIZE_DEFAULT = 11;
export const COMBAT_PANEL_HEADER_FONT_SIZE_DEFAULT = 8;

export const CombatGridFontSizePxSchema = z
  .number()
  .int()
  .min(COMBAT_PANEL_FONT_SIZE_MIN)
  .max(COMBAT_PANEL_FONT_SIZE_MAX);

export type CombatGridFontSizePx = z.infer<typeof CombatGridFontSizePxSchema>;

export const CombatGridHeaderFontSizePxSchema = CombatGridFontSizePxSchema;
export type CombatGridHeaderFontSizePx = CombatGridFontSizePx;

export const COMBAT_FONT_SIZE_PRESETS = [
  { label: 'Small', px: 9 },
  { label: 'Normal', px: 11 },
  { label: 'Large', px: 13 },
  { label: 'XL', px: 15 },
] as const;

export const COMBAT_PANEL_PADDING_MIN = 0;
export const COMBAT_PANEL_PADDING_MAX = 20;
export const COMBAT_PANEL_PADDING_DEFAULT = 6;

export const COMBAT_PANEL_CONTENT_GAP_MIN = 0;
export const COMBAT_PANEL_CONTENT_GAP_MAX = 16;
export const COMBAT_PANEL_CONTENT_GAP_DEFAULT = 10;

export const COMBAT_PANEL_SPACING_PRESETS = [
  { label: 'Tight', paddingPx: 3, contentGapPx: 6 },
  { label: 'Normal', paddingPx: 6, contentGapPx: 10 },
  { label: 'Roomy', paddingPx: 10, contentGapPx: 14 },
] as const;

export type ResolvedPanelChrome = {
  accent: CombatPanelAccent;
  border: CombatPanelAccent;
  titleBg: CombatPanelAccent;
  contentBg: CombatPanelAccent;
  itemBg: CombatPanelAccent;
  itemAccent: CombatPanelAccent;
  paddingPx: number;
  contentGapPx: number;
  fontSizePx: number | null;
  headerFontSizePx: number | null;
};

export function clampCombatFontSizePx(value: number): number {
  return Math.min(
    COMBAT_PANEL_FONT_SIZE_MAX,
    Math.max(COMBAT_PANEL_FONT_SIZE_MIN, Math.round(value))
  );
}

function resolveSheetFontSizePx(
  value: number | null | undefined,
  fallback: number
): number {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return clampCombatFontSizePx(value);
  }
  return fallback;
}

function resolvePanelFontOverride(
  chrome: Partial<Record<string, CombatGridPanelChromeEntry>> | undefined,
  panelId: string,
  key: 'fontSizePx' | 'headerFontSizePx',
  globalPx: number
): number {
  const value = chrome?.[panelId]?.[key];
  if (typeof value === 'number' && Number.isFinite(value)) {
    return clampCombatFontSizePx(value);
  }
  return clampCombatFontSizePx(globalPx);
}

export function resolveCombatGridFontSizePx(prefs?: {
  combatGridFontSizePx?: number | null;
}): number {
  return resolveSheetFontSizePx(
    prefs?.combatGridFontSizePx,
    COMBAT_PANEL_FONT_SIZE_DEFAULT
  );
}

export function resolveCombatGridHeaderFontSizePx(prefs?: {
  combatGridHeaderFontSizePx?: number | null;
}): number {
  return resolveSheetFontSizePx(
    prefs?.combatGridHeaderFontSizePx,
    COMBAT_PANEL_HEADER_FONT_SIZE_DEFAULT
  );
}

function clampPanelLayerZ(value: number): number {
  return Math.min(
    COMBAT_PANEL_LAYER_MAX,
    Math.max(COMBAT_PANEL_LAYER_MIN, Math.round(value))
  );
}

export function resolvePanelLayerZ(
  chrome: Partial<Record<string, CombatGridPanelChromeEntry>> | undefined,
  panelId: string,
  autoLayerZ: number
): number {
  const value = chrome?.[panelId]?.layerZ;
  if (typeof value === 'number' && Number.isFinite(value)) {
    return clampPanelLayerZ(value);
  }
  return clampPanelLayerZ(autoLayerZ);
}

export function resolvePanelFontSizePx(
  chrome: Partial<Record<string, CombatGridPanelChromeEntry>> | undefined,
  panelId: string,
  globalFontSizePx: number = COMBAT_PANEL_FONT_SIZE_DEFAULT
): number {
  return resolvePanelFontOverride(
    chrome,
    panelId,
    'fontSizePx',
    globalFontSizePx
  );
}

export function resolvePanelHeaderFontSizePx(
  chrome: Partial<Record<string, CombatGridPanelChromeEntry>> | undefined,
  panelId: string,
  globalHeaderFontSizePx: number = COMBAT_PANEL_HEADER_FONT_SIZE_DEFAULT
): number {
  return resolvePanelFontOverride(
    chrome,
    panelId,
    'headerFontSizePx',
    globalHeaderFontSizePx
  );
}

function clampPanelPaddingPx(value: number): number {
  return Math.min(
    COMBAT_PANEL_PADDING_MAX,
    Math.max(COMBAT_PANEL_PADDING_MIN, Math.round(value))
  );
}

function clampPanelContentGapPx(value: number): number {
  return Math.min(
    COMBAT_PANEL_CONTENT_GAP_MAX,
    Math.max(COMBAT_PANEL_CONTENT_GAP_MIN, Math.round(value))
  );
}

export function resolvePanelPaddingPx(
  chrome: Partial<Record<string, CombatGridPanelChromeEntry>> | undefined,
  panelId: string
): number {
  const value = chrome?.[panelId]?.paddingPx;
  if (typeof value === 'number' && Number.isFinite(value)) {
    return clampPanelPaddingPx(value);
  }
  return COMBAT_PANEL_PADDING_DEFAULT;
}

export function resolvePanelContentGapPx(
  chrome: Partial<Record<string, CombatGridPanelChromeEntry>> | undefined,
  panelId: string
): number {
  const value = chrome?.[panelId]?.contentGapPx;
  if (typeof value === 'number' && Number.isFinite(value)) {
    return clampPanelContentGapPx(value);
  }
  return COMBAT_PANEL_CONTENT_GAP_DEFAULT;
}

export function resolveCombatGridFreeLayout(_prefs?: {
  combatGridFreeLayout?: boolean | null;
  combatGridDensity?: CombatGridDensity | null;
}): boolean {
  return true;
}

export function getCombatGridCols(density: CombatGridDensity): number {
  return COMBAT_GRID_DENSITY_CONFIG[density].cols;
}

export function getCombatRowHeight(density: CombatGridDensity): number {
  return COMBAT_GRID_DENSITY_CONFIG[density].rowHeight;
}

function scaleLayoutItem(
  item: LayoutItem,
  factor: number,
  cols: number
): LayoutItem {
  const scaled: LayoutItem = {
    ...item,
    x: Math.round(item.x * factor),
    y: Math.round(item.y * factor),
    w: Math.max(1, Math.round(item.w * factor)),
    h: Math.max(1, Math.round(item.h * factor)),
    minW: item.minW ? Math.max(1, Math.round(item.minW * factor)) : undefined,
    minH: item.minH ? Math.max(1, Math.round(item.minH * factor)) : undefined,
  };
  return clampCombatLayoutItem(scaled, cols);
}

/** Map canonical 48-col storage into react-grid-layout coordinates for display. */
export function scaleLayoutForDisplay(
  layout: CombatGridLayout,
  density: CombatGridDensity
): CombatGridLayout {
  const factor = COMBAT_GRID_DISPLAY_SCALE[density];
  if (factor === 1) return layout;
  const cols = getCombatGridCols(density);
  return layout.map(item => scaleLayoutItem(item, factor, cols));
}

/** Collapse display drag results back into canonical 48-col storage. */
export function scaleLayoutForStorage(
  layout: CombatGridLayout,
  density: CombatGridDensity
): CombatGridLayout {
  const factor = 1 / COMBAT_GRID_DISPLAY_SCALE[density];
  if (factor === 1) return layout;
  return layout.map(item =>
    scaleLayoutItem(item, factor, COMBAT_GRID_STORAGE_COLS)
  );
}

function scaleLayoutTo100Col(layout: CombatGridLayout): CombatGridLayout {
  const maxExtent = layout.reduce(
    (max, item) => Math.max(max, item.x + item.w),
    0
  );
  let factor = 1;
  if (maxExtent <= 12) {
    factor = COMBAT_GRID_STORAGE_COLS / 12;
  } else if (maxExtent <= 24) {
    factor = COMBAT_GRID_STORAGE_COLS / 24;
  } else if (maxExtent <= 48) {
    factor = COMBAT_GRID_STORAGE_COLS / 48;
  }
  if (factor === 1) return layout;
  return layout.map(item =>
    scaleLayoutItem(item, factor, COMBAT_GRID_STORAGE_COLS)
  );
}

/**
 * Migrate layouts persisted in legacy 12-, 24-, or 48-col coordinates into
 * canonical 100-col storage.
 */
export function normalizeLayoutToCanonicalStorage(
  layout: CombatGridLayout
): CombatGridLayout {
  return scaleLayoutTo100Col(layout);
}

/** @deprecated Layout density is handled at display time; switching density no longer mutates storage. */
export function convertCombatLayoutDensity(
  layout: CombatGridLayout,
  from: CombatGridDensity,
  to: CombatGridDensity
): CombatGridLayout {
  if (from === to) return layout;
  return layout;
}

export function clampCombatLayoutItem(
  item: LayoutItem,
  cols: number
): LayoutItem {
  const w = Math.min(Math.max(item.w, item.minW ?? 1), cols);
  const x = Math.min(Math.max(item.x, 0), cols - w);
  const h = Math.max(item.h, item.minH ?? 1);
  const y = Math.max(item.y, 0);
  return { ...item, x, y, w, h };
}

export function isCombatPanelShelved(
  shelved: readonly string[] | undefined,
  panelId: string
): boolean {
  return (shelved ?? []).includes(panelId);
}

export function shelfCombatPanel(
  shelved: readonly string[] | undefined,
  panelId: string
): string[] {
  const list = [...(shelved ?? [])];
  if (!list.includes(panelId)) list.push(panelId);
  return list;
}

export function restoreCombatPanel(
  shelved: readonly string[] | undefined,
  panelId: string
): string[] {
  return (shelved ?? []).filter(id => id !== panelId);
}

export function mergePanelChromeColors(
  defaults: Partial<CombatGridChromeDefaults> | undefined,
  entry: Partial<CombatGridPanelChromeEntry> | undefined,
  legacyAccent?: CombatPanelAccent
): Partial<CombatGridPanelChromeEntry> {
  return {
    accent: entry?.accent ?? legacyAccent ?? defaults?.accent,
    border: entry?.border ?? defaults?.border,
    titleBg: entry?.titleBg ?? defaults?.titleBg,
    contentBg: entry?.contentBg ?? defaults?.contentBg,
    itemBg: entry?.itemBg ?? defaults?.itemBg,
    itemAccent: entry?.itemAccent ?? defaults?.itemAccent,
    accentHex: entry?.accentHex ?? defaults?.accentHex,
    borderHex: entry?.borderHex ?? defaults?.borderHex,
    titleBgHex: entry?.titleBgHex ?? defaults?.titleBgHex,
    contentBgHex: entry?.contentBgHex ?? defaults?.contentBgHex,
    itemBgHex: entry?.itemBgHex ?? defaults?.itemBgHex,
    itemAccentHex: entry?.itemAccentHex ?? defaults?.itemAccentHex,
  };
}

export function resolvePanelChrome(
  chrome: Partial<Record<string, CombatGridPanelChromeEntry>> | undefined,
  legacyAccents: Partial<Record<string, CombatPanelAccent>> | undefined,
  panelId: string,
  defaults?: Partial<CombatGridChromeDefaults>
): ResolvedPanelChrome {
  const entry = chrome?.[panelId];
  const legacyAccent = legacyAccents?.[panelId];
  const merged = mergePanelChromeColors(defaults, entry, legacyAccent);
  return {
    accent: merged.accent ?? 'default',
    border: merged.border ?? 'default',
    titleBg: merged.titleBg ?? 'default',
    contentBg: merged.contentBg ?? 'default',
    itemBg: merged.itemBg ?? 'default',
    itemAccent: merged.itemAccent ?? 'default',
    paddingPx: resolvePanelPaddingPx(chrome, panelId),
    contentGapPx: resolvePanelContentGapPx(chrome, panelId),
    fontSizePx:
      typeof entry?.fontSizePx === 'number' && Number.isFinite(entry.fontSizePx)
        ? clampCombatFontSizePx(entry.fontSizePx)
        : null,
    headerFontSizePx:
      typeof entry?.headerFontSizePx === 'number' &&
      Number.isFinite(entry.headerFontSizePx)
        ? clampCombatFontSizePx(entry.headerFontSizePx)
        : null,
  };
}

export function getPanelAccentColor(
  accents: Partial<Record<string, CombatPanelAccent>> | undefined,
  panelId: string
): string | null {
  const key = accents?.[panelId] ?? 'default';
  return COMBAT_PANEL_ACCENT_COLORS[key] ?? null;
}

function resolveChromePaintColor(
  preset: CombatPanelAccent,
  customHex: string | undefined
): string | null {
  if (customHex) return customHex;
  return COMBAT_PANEL_ACCENT_COLORS[preset];
}

export function getPanelChromeColors(
  chrome: Partial<Record<string, CombatGridPanelChromeEntry>> | undefined,
  legacyAccents: Partial<Record<string, CombatPanelAccent>> | undefined,
  panelId: string,
  defaults?: Partial<CombatGridChromeDefaults>
): {
  accent: string | null;
  border: string | null;
  titleBg: string | null;
  contentBg: string | null;
  itemBg: string | null;
  itemAccent: string | null;
} {
  const entry = chrome?.[panelId];
  const merged = mergePanelChromeColors(
    defaults,
    entry,
    legacyAccents?.[panelId]
  );
  const resolved = resolvePanelChrome(chrome, legacyAccents, panelId, defaults);
  return {
    accent: resolveChromePaintColor(resolved.accent, merged.accentHex),
    border: resolveChromePaintColor(resolved.border, merged.borderHex),
    titleBg: resolveChromePaintColor(resolved.titleBg, merged.titleBgHex),
    contentBg: resolveChromePaintColor(resolved.contentBg, merged.contentBgHex),
    itemBg: resolveChromePaintColor(resolved.itemBg, merged.itemBgHex),
    itemAccent: resolveChromePaintColor(
      resolved.itemAccent,
      merged.itemAccentHex
    ),
  };
}

/** Neutral list stripe when header and list colors are both unset (not theme primary). */
export const COMBAT_PANEL_NEUTRAL_STRIPE =
  'color-mix(in oklab, var(--foreground), transparent 35%)';

/** List-row left stripe — itemAccent when set, otherwise matches header accent. */
export function resolveEffectiveItemStripeColor(
  chrome: Partial<Record<string, CombatGridPanelChromeEntry>> | undefined,
  legacyAccents: Partial<Record<string, CombatPanelAccent>> | undefined,
  panelId: string,
  defaults?: Partial<CombatGridChromeDefaults>
): string {
  const colors = getPanelChromeColors(chrome, legacyAccents, panelId, defaults);
  return colors.itemAccent ?? colors.accent ?? COMBAT_PANEL_NEUTRAL_STRIPE;
}
