import type { LayoutItem } from 'react-grid-layout';
import { z } from 'zod';

import {
  clampCombatLayoutItem,
  COMBAT_GRID_STORAGE_COLS,
  type CombatGridDensity,
  normalizeLayoutToCanonicalStorage,
} from './combat-grid-prefs';

/** Combat subsection ids — desktop fight grid panels */
export const COMBAT_PANEL_IDS = [
  'vitals',
  'scores',
  'experiences',
  'battle-scores',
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

export const CombatGridShelvedSchema = z
  .array(z.enum(COMBAT_PANEL_IDS))
  .default([]);

const LEGACY_PANEL_ID_MAP: Record<string, CombatPanelId> = {
  features: 'class-features',
  inventory: 'items',
};

export const CombatGridLayoutItemSchema = z.object({
  i: z.string(),
  x: z.number().int().min(0).max(99),
  y: z.number().int().min(0),
  w: z.number().int().min(1).max(100),
  h: z.number().int().min(1).max(256),
  minW: z.number().int().min(1).optional(),
  minH: z.number().int().min(1).optional(),
});

/** Persisted layout — react-grid-layout-compatible items */
export const CombatGridLayoutSchema = z.array(CombatGridLayoutItemSchema);

export type CombatGridLayout = z.infer<typeof CombatGridLayoutSchema>;

type LegacyCombatGridLayout = {
  panels?: Array<Record<string, unknown>>;
};

export const COMBAT_PANEL_LABELS: Record<CombatPanelId, string> = {
  vitals: 'Vitals',
  scores: 'Scores',
  experiences: 'Experiences',
  'battle-scores': 'Battle scores',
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
  scores: 'Evasion, proficiency, and core combat numbers',
  experiences: 'Experiences with modifiers for rolls',
  'battle-scores': 'Active traits and fight-ready scores',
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
export const COMBAT_PANELS_WITH_ITEM_CONTAINERS = [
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
  experiences: Math.round(DEFAULT_TILE_H / 4),
} as const;

const TOP_ROW_Y_END = Math.max(...Object.values(TOP_ROW_H));

const FEATURE_ROW_H = 20;
const ANCESTRY_FEATURES_H = Math.round(FEATURE_ROW_H / 3);
const COMMUNITY_FEATURES_H = Math.round(FEATURE_ROW_H / 3);
const COMMUNITY_FEATURES_W = Math.round(COMPACT_W / 2);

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
const ACTIONS_H = Math.round(LEGACY_ACTIONS_TILE_H / 5);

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

/** Merge stored layout with defaults; migrates legacy `features` and col/row format. */
export function normalizeCombatGridLayout(
  layout?: CombatGridLayout | LegacyCombatGridLayout | null,
  _density: CombatGridDensity = 'coarse'
): CombatGridLayout {
  const cols = COMBAT_GRID_STORAGE_COLS;
  const clampItem = (item: LayoutItem) => clampCombatLayoutItem(item, cols);
  if (!layout) {
    return structuredClone(DEFAULT_COMBAT_GRID_LAYOUT);
  }

  let items: LayoutItem[] = [];

  if (Array.isArray(layout)) {
    const parsed = CombatGridLayoutSchema.safeParse(layout);
    if (parsed.success) {
      items = parsed.data.map(item => ({
        ...item,
        i: normalizePanelId(item.i) ?? item.i,
      }));
    }
  } else if ('panels' in layout && layout.panels?.length) {
    items = layout.panels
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

export function layoutToStorage(
  layout: readonly LayoutItem[],
  _density: CombatGridDensity = 'coarse'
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

function layoutItemsOverlap(a: LayoutItem, b: LayoutItem): boolean {
  return (
    a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y
  );
}

export type CombatLayoutPackOptions = {
  /** Shelved panels are ignored for packing — they no longer block active panels. */
  shelved?: readonly CombatPanelId[];
};

/** Reading order for auto-layout reflow (top → bottom, left → right). */
export const AUTO_LAYOUT_PANEL_ORDER: readonly CombatPanelId[] = [
  'vitals',
  'scores',
  'battle-scores',
  'experiences',
  'class-features',
  'ancestry-features',
  'community-features',
  'loadout',
  'equipment',
  'items',
  'actions',
  'companion',
  'beastform',
];

function sortLayoutByPosition(items: readonly LayoutItem[]): LayoutItem[] {
  return [...items].sort((a, b) => {
    if (a.y !== b.y) return a.y - b.y;
    return a.x - b.x;
  });
}

function mergeLayoutItems(
  items: readonly LayoutItem[],
  clampItem: (item: LayoutItem) => LayoutItem
): CombatGridLayout {
  const byId = new Map(items.map(item => [item.i, clampItem(item)]));
  return COMBAT_PANEL_IDS.map(id => {
    const item = byId.get(id);
    if (item) return item;
    const fallback = DEFAULT_COMBAT_GRID_LAYOUT.find(entry => entry.i === id);
    return clampItem(
      fallback ?? { i: id, x: 0, y: 0, w: COMPACT_W, h: FEATURE_ROW_H }
    );
  });
}

function partitionLayoutForPacking(
  normalized: CombatGridLayout,
  options: CombatLayoutPackOptions
): { movable: LayoutItem[]; fixed: LayoutItem[] } {
  const shelvedSet = new Set(options.shelved ?? []);
  const movable: LayoutItem[] = [];
  const fixed: LayoutItem[] = [];

  for (const item of normalized) {
    if (shelvedSet.has(item.i as CombatPanelId)) {
      fixed.push(item);
    } else {
      movable.push({ ...item });
    }
  }

  return { movable, fixed };
}

/**
 * @deprecated Removed from UI — overlap packing was unreliable on the free-layout grid.
 * Move active panels upward as far as possible while keeping their column (x, w).
 */
export function magnetizeUpCombatGridLayout(
  layout: CombatGridLayout,
  options: CombatLayoutPackOptions = {}
): CombatGridLayout {
  const cols = COMBAT_GRID_STORAGE_COLS;
  const clampItem = (item: LayoutItem) => clampCombatLayoutItem(item, cols);
  const normalized = normalizeCombatGridLayout(layout, 'ultra');
  const { movable, fixed } = partitionLayoutForPacking(normalized, options);

  let items = movable.map(item =>
    clampItem({
      ...item,
      x: Math.round(item.x),
      y: Math.round(item.y),
      w: Math.round(item.w),
      h: Math.round(item.h),
    })
  );

  let changed = true;
  while (changed) {
    changed = false;
    items = sortLayoutByPosition(items);
    for (let index = 0; index < items.length; index++) {
      const item = items[index]!;
      const obstacles = items.filter((_, i) => i !== index);
      let y = item.y;
      while (y > 0) {
        const candidate = clampItem({ ...item, y: y - 1 });
        if (obstacles.some(other => layoutItemsOverlap(candidate, other))) {
          break;
        }
        y -= 1;
        changed = true;
      }
      if (y !== item.y) {
        items[index] = clampItem({ ...item, y });
      }
    }
  }

  return mergeLayoutItems([...items, ...fixed], clampItem);
}

/**
 * Reflow active panels into tidy left-to-right rows on the 48-column grid.
 * Preserves each panel's current width and height; shelved panels keep their position.
 */
export function autoLayoutCombatGridLayout(
  layout: CombatGridLayout,
  options: CombatLayoutPackOptions = {}
): CombatGridLayout {
  const cols = COMBAT_GRID_STORAGE_COLS;
  const clampItem = (item: LayoutItem) => clampCombatLayoutItem(item, cols);
  const normalized = normalizeCombatGridLayout(layout, 'ultra');
  const { movable, fixed } = partitionLayoutForPacking(normalized, options);
  const byId = new Map(movable.map(item => [item.i, item]));

  const order = AUTO_LAYOUT_PANEL_ORDER.filter(id => byId.has(id));
  const placed: LayoutItem[] = [];

  let x = 0;
  let y = 0;
  let rowH = 0;

  for (const id of order) {
    const source = byId.get(id);
    if (!source) continue;

    const w = Math.min(Math.max(1, Math.round(source.w)), cols);
    const h = Math.max(1, Math.round(source.h));

    if (x > 0 && x + w > cols) {
      x = 0;
      y += rowH;
      rowH = 0;
    }

    placed.push(
      clampItem({
        ...source,
        x,
        y,
        w,
        h,
      })
    );

    x += w;
    rowH = Math.max(rowH, h);
  }

  return mergeLayoutItems([...placed, ...fixed], clampItem);
}

/** @deprecated Use magnetizeUpCombatGridLayout */
export function magnetizeCombatGridLayout(
  layout: CombatGridLayout,
  options: CombatLayoutPackOptions = {}
): CombatGridLayout {
  return magnetizeUpCombatGridLayout(layout, options);
}
