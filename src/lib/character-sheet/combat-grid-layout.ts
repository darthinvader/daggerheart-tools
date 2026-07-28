import type { LayoutItem } from 'react-grid-layout';
import { z } from 'zod';

import {
  type CombatGridLayout,
  CombatGridLayoutSchema,
} from './combat-grid-layout-schema';
import {
  clampCombatLayoutItem,
  COMBAT_GRID_STORAGE_COLS,
  type CombatGridDensity,
  normalizeLayoutToCanonicalStorage,
} from './combat-grid-prefs';

export { CombatGridLayoutSchema } from './combat-grid-layout-schema';
export type { CombatGridLayout } from './combat-grid-layout-schema';

/** Combat subsection ids — desktop fight grid panels */
export const COMBAT_PANEL_IDS = [
  'vitals',
  'scores',
  'experiences',
  'battle-scores',
  'status',
  'class-features',
  'ancestry-features',
  'community-features',
  'companion',
  'beastform',
  'loadout',
  'equipment',
  'items',
  'actions',
] as const;

export type CombatPanelId = (typeof COMBAT_PANEL_IDS)[number];

export const CombatGridShelvedSchema = z.array(z.string()).default([]);

const LEGACY_PANEL_ID_MAP: Record<string, CombatPanelId> = {
  features: 'class-features',
  inventory: 'items',
};

type LegacyCombatGridLayout = {
  panels?: Array<Record<string, unknown>>;
};

export const COMBAT_PANEL_LABELS: Record<CombatPanelId, string> = {
  vitals: 'Vitals',
  scores: 'Scores',
  experiences: 'Experiences',
  'battle-scores': 'Battle scores',
  status: 'Status & bonuses',
  'class-features': 'Class features',
  'ancestry-features': 'Ancestry features',
  'community-features': 'Community features',
  companion: 'Companion',
  beastform: 'Beastform',
  loadout: 'Domain loadout',
  equipment: 'Equipment',
  items: 'Items',
  actions: 'Actions',
};

/** Tooltip copy for combat grid panel headers and customizer rows. */
export const COMBAT_PANEL_HINTS: Record<CombatPanelId, string> = {
  vitals: 'HP, stress, hope, and armor at a glance',
  scores: 'Trait modifiers — tap to roll, mark when used',
  experiences: 'Experiences with modifiers for rolls',
  'battle-scores': 'Evasion, proficiency, and damage thresholds',
  status: 'Conditions, active effects, and play bonuses',
  'class-features': 'Class, subclass, and Hope abilities',
  'ancestry-features': 'Primary and secondary ancestry features',
  'community-features': 'Community feature for your chosen people',
  companion: 'Beastbound ally vitals and actions',
  beastform: 'Active shapeshift form and bonuses',
  loadout: 'Domain cards in your active hand',
  equipment: 'Weapons, armor, and worn gear slots',
  items: 'Carried inventory — badge shows Equipped vs backpack/belt/stored',
  actions: 'Hope spends, Tag Team, and custom shortcuts',
};

/** Panels whose content uses flow rows or chips (item container backgrounds apply). */
const COMBAT_PANELS_WITH_ITEM_CONTAINERS = [
  'class-features',
  'ancestry-features',
  'community-features',
  'loadout',
  'equipment',
  'items',
  'actions',
  'experiences',
] as const satisfies readonly CombatPanelId[];

export function combatPanelSupportsItemColors(panelId: CombatPanelId): boolean {
  return (COMBAT_PANELS_WITH_ITEM_CONTAINERS as readonly string[]).includes(
    panelId
  );
}

export function combatPanelSupportsListLayout(panelId: CombatPanelId): boolean {
  return combatPanelSupportsItemColors(panelId);
}

/** Smallest resize unit: 1 cell on the 100-column grid. */
const MIN_PANEL_SIZE = { minW: 1, minH: 1 } as const;

/** Legacy default tile before compact top-row ratios (100-col grid). */
const DEFAULT_TILE_H = 25;
const DEFAULT_TILE_W = 25;

/** ~30% narrower than the legacy quarter-width tile. */
const COMPACT_W = Math.round(DEFAULT_TILE_W * 0.7);

/** Top fight strip — shorter vitals/scores, medium battle scores, compact experiences. */
const TOP_ROW_H = {
  vitals: Math.round(DEFAULT_TILE_H / 3),
  scores: Math.round(DEFAULT_TILE_H / 3),
  'battle-scores': Math.round(DEFAULT_TILE_H / 2.5),
  experiences: Math.round(DEFAULT_TILE_H / 3),
} as const;

const TOP_ROW_Y_END = Math.max(...Object.values(TOP_ROW_H));

const FEATURE_ROW_H = 20;
const ANCESTRY_FEATURES_H = Math.round(FEATURE_ROW_H / 3);
const COMMUNITY_FEATURES_H = Math.round(FEATURE_ROW_H / 3);
// Community feature card (name + badge + description) needs the same default
// width as ancestry — half-width clipped the card text at the panel edge.
const COMMUNITY_FEATURES_W = COMPACT_W;

const LEGACY_LOADOUT_TILE = 33;
const LOADOUT_W = Math.round(LEGACY_LOADOUT_TILE * 0.7);
const LOADOUT_H = Math.round(LOADOUT_W * 0.9);

const LEGACY_EQUIPMENT_TILE_W = 42;
const LEGACY_EQUIPMENT_TILE_H = 33;
const EQUIPMENT_W = Math.round(LEGACY_EQUIPMENT_TILE_W * 0.7);
const EQUIPMENT_H = Math.round(LEGACY_EQUIPMENT_TILE_H / 3);

const LEGACY_ACTIONS_TILE_W = 50;
const LEGACY_ACTIONS_TILE_H = 25;
const ACTIONS_W = Math.round(LEGACY_ACTIONS_TILE_W / 3);
const ACTIONS_H = Math.round(LEGACY_ACTIONS_TILE_H / 3);

const FEATURE_ROW_Y = TOP_ROW_Y_END;
const GEAR_ROW_Y = FEATURE_ROW_Y + FEATURE_ROW_H;
const ACTIONS_Y = GEAR_ROW_Y + LOADOUT_H;

/** Default layout on the 100-column storage grid. */
export const DEFAULT_COMBAT_GRID_LAYOUT: CombatGridLayout = [
  {
    i: 'vitals',
    x: 0,
    y: 0,
    w: COMPACT_W,
    h: TOP_ROW_H.vitals,
    ...MIN_PANEL_SIZE,
  },
  {
    i: 'scores',
    x: COMPACT_W,
    y: 0,
    w: COMPACT_W,
    h: TOP_ROW_H.scores,
    ...MIN_PANEL_SIZE,
  },
  {
    i: 'battle-scores',
    x: COMPACT_W * 2,
    y: 0,
    w: COMPACT_W,
    h: TOP_ROW_H['battle-scores'],
    ...MIN_PANEL_SIZE,
  },
  {
    i: 'experiences',
    x: COMPACT_W * 3,
    y: 0,
    w: COMPACT_W,
    h: TOP_ROW_H.experiences,
    ...MIN_PANEL_SIZE,
  },
  {
    i: 'status',
    x: COMPACT_W * 4,
    y: 0,
    w: COMPACT_W,
    h: TOP_ROW_H.experiences,
    ...MIN_PANEL_SIZE,
  },
  {
    i: 'class-features',
    x: 0,
    y: FEATURE_ROW_Y,
    w: COMPACT_W,
    h: FEATURE_ROW_H,
    ...MIN_PANEL_SIZE,
  },
  {
    i: 'ancestry-features',
    x: COMPACT_W,
    y: FEATURE_ROW_Y,
    w: COMPACT_W,
    h: ANCESTRY_FEATURES_H,
    ...MIN_PANEL_SIZE,
  },
  {
    i: 'community-features',
    x: COMPACT_W * 2,
    y: FEATURE_ROW_Y,
    w: COMMUNITY_FEATURES_W,
    h: COMMUNITY_FEATURES_H,
    ...MIN_PANEL_SIZE,
  },
  {
    i: 'companion',
    x: COMPACT_W * 3,
    y: FEATURE_ROW_Y,
    w: COMPACT_W,
    h: FEATURE_ROW_H,
    ...MIN_PANEL_SIZE,
  },
  {
    i: 'beastform',
    x: 0,
    y: GEAR_ROW_Y,
    w: COMPACT_W,
    h: 18,
    ...MIN_PANEL_SIZE,
  },
  {
    i: 'loadout',
    x: COMPACT_W,
    y: GEAR_ROW_Y,
    w: LOADOUT_W,
    h: LOADOUT_H,
    ...MIN_PANEL_SIZE,
  },
  {
    i: 'equipment',
    x: COMPACT_W + LOADOUT_W,
    y: GEAR_ROW_Y,
    w: EQUIPMENT_W,
    h: EQUIPMENT_H,
    ...MIN_PANEL_SIZE,
  },
  {
    i: 'items',
    x: COMPACT_W + LOADOUT_W + EQUIPMENT_W,
    y: GEAR_ROW_Y,
    w: COMPACT_W,
    h: EQUIPMENT_H,
    ...MIN_PANEL_SIZE,
  },
  {
    i: 'actions',
    x: 0,
    y: ACTIONS_Y,
    w: ACTIONS_W,
    h: ACTIONS_H,
    ...MIN_PANEL_SIZE,
  },
];

function isCombatPanelId(value: string): value is CombatPanelId {
  return (COMBAT_PANEL_IDS as readonly string[]).includes(value);
}

function normalizePanelId(id: string): CombatPanelId | null {
  if (isCombatPanelId(id)) return id;
  return LEGACY_PANEL_ID_MAP[id] ?? null;
}

function itemsFromStoredLayout(layout: unknown): LayoutItem[] {
  if (!Array.isArray(layout)) return [];
  const parsed = CombatGridLayoutSchema.safeParse(layout);
  if (!parsed.success) return [];
  return parsed.data.map(item => ({
    ...item,
    i: normalizePanelId(item.i) ?? item.i,
  }));
}

function itemsFromLegacyPanels(
  panels: Record<string, unknown>[],
  clampItem: (item: LayoutItem) => LayoutItem
): LayoutItem[] {
  return panels
    .map((raw: Record<string, unknown>) => {
      const id = normalizePanelId(String(raw.id ?? ''));
      if (!id) return null;
      if ('col' in raw && 'colSpan' in raw) {
        return clampItem({
          i: id,
          x: (Number(raw.col) || 0) * 4,
          y: (Number(raw.row) || 0) * 4,
          w: (Number(raw.colSpan) || 3) * 4,
          h: (Number(raw.rowSpan) || 4) * 4,
          minW: 1,
          minH: 1,
        });
      }
      return null;
    })
    .filter((item: LayoutItem | null): item is LayoutItem => item !== null);
}

/** Merge stored layout with defaults; migrates legacy `features` and col/row format. */
export function normalizeCombatGridLayout(
  layout?: CombatGridLayout | LegacyCombatGridLayout | null,
  _density?: CombatGridDensity
): CombatGridLayout {
  const cols = COMBAT_GRID_STORAGE_COLS;
  const clampItem = (item: LayoutItem) => clampCombatLayoutItem(item, cols);
  if (!layout) {
    return structuredClone(DEFAULT_COMBAT_GRID_LAYOUT);
  }

  const items = Array.isArray(layout)
    ? itemsFromStoredLayout(layout)
    : 'panels' in layout && layout.panels?.length
      ? itemsFromLegacyPanels(layout.panels, clampItem)
      : [];

  if (!items.length) {
    return structuredClone(DEFAULT_COMBAT_GRID_LAYOUT);
  }

  const byId = new Map<string, LayoutItem>();
  for (const item of items) {
    const id = normalizePanelId(item.i);
    if (id) byId.set(id, clampItem({ ...item, i: id }));
  }

  const merged = COMBAT_PANEL_IDS.map(id => {
    const existing = byId.get(id);
    const fallback = DEFAULT_COMBAT_GRID_LAYOUT.find(item => item.i === id);
    const base = existing ??
      fallback ?? { i: id, x: 0, y: 0, w: COMPACT_W, h: FEATURE_ROW_H };
    return clampItem({
      ...base,
      i: id,
      // Drop legacy per-panel floors (e.g. 6×4 on gear) so fine grid can reach 1×1
      minW: MIN_PANEL_SIZE.minW,
      minH: MIN_PANEL_SIZE.minH,
    });
  });

  return normalizeLayoutToCanonicalStorage(merged);
}

function layoutToStorage(
  layout: readonly LayoutItem[],
  _density?: CombatGridDensity
): CombatGridLayout {
  const cols = COMBAT_GRID_STORAGE_COLS;
  const clampItem = (item: LayoutItem) => clampCombatLayoutItem(item, cols);
  return layout
    .map(item => {
      const id = normalizePanelId(item.i);
      if (!id) return null;
      return clampItem({ ...item, i: id });
    })
    .filter((item): item is LayoutItem => item !== null)
    .map(item => ({
      i: item.i,
      x: item.x,
      y: item.y,
      w: item.w,
      h: item.h,
      minW: 1,
      minH: 1,
    }));
}

/** Persist a single panel drag/resize — other panels keep their stored positions. */
export function applyCombatPanelLayoutChange(
  storedLayout: CombatGridLayout,
  visiblePanelIds: ReadonlySet<CombatPanelId> | readonly CombatPanelId[],
  changed: LayoutItem
): CombatGridLayout {
  const visible =
    visiblePanelIds instanceof Set ? visiblePanelIds : new Set(visiblePanelIds);
  const merged = storedLayout.map(item => {
    if (item.i !== changed.i) return item;
    if (!visible.has(item.i as CombatPanelId)) return item;
    return {
      ...item,
      x: changed.x,
      y: changed.y,
      w: changed.w,
      h: changed.h,
    };
  });
  return layoutToStorage(merged);
}
