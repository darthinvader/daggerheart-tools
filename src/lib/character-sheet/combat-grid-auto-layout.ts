import type { LayoutItem } from 'react-grid-layout';
import { verticalCompactor } from 'react-grid-layout/core';

import {
  COMBAT_PANEL_IDS,
  type CombatGridLayout,
  type CombatPanelId,
  DEFAULT_COMBAT_GRID_LAYOUT,
  normalizeCombatGridLayout,
} from './combat-grid-layout';
import {
  clampCombatLayoutItem,
  COMBAT_GRID_STORAGE_COLS,
} from './combat-grid-prefs';

const DEFAULT_BY_ID = new Map(
  DEFAULT_COMBAT_GRID_LAYOUT.map(item => [item.i as CombatPanelId, item])
);

export type CombatLayoutPackOptions = {
  /** Shelved panels are parked below the active grid (not reflowed). */
  shelved?: readonly CombatPanelId[];
  /** Active panels to pack. Defaults to all panels except shelved. */
  visible?: readonly CombatPanelId[];
  /**
   * When true (default), auto-layout uses hand-tuned default widths/heights
   * instead of preserving awkward user resizes.
   */
  resetSizes?: boolean;
};

type LayoutRowBand = {
  panelIds: CombatPanelId[];
};

/** Semantic rows derived from DEFAULT_COMBAT_GRID_LAYOUT (top → bottom, left → right). */
function getLayoutRowBands(): LayoutRowBand[] {
  const bands = new Map<number, CombatPanelId[]>();

  for (const item of DEFAULT_COMBAT_GRID_LAYOUT) {
    const id = item.i as CombatPanelId;
    const row = bands.get(item.y) ?? [];
    row.push(id);
    bands.set(item.y, row);
  }

  return [...bands.entries()]
    .sort(([a], [b]) => a - b)
    .map(([, panelIds]) => ({
      panelIds: panelIds.sort(
        (a, b) =>
          (DEFAULT_BY_ID.get(a)?.x ?? 0) - (DEFAULT_BY_ID.get(b)?.x ?? 0)
      ),
    }));
}

function resolveActivePanelIds(
  options: CombatLayoutPackOptions
): Set<CombatPanelId> {
  const shelved = new Set(options.shelved ?? []);
  const visible = options.visible?.filter((id): id is CombatPanelId =>
    (COMBAT_PANEL_IDS as readonly string[]).includes(id)
  );

  if (visible?.length) {
    return new Set(visible.filter(id => !shelved.has(id)));
  }

  return new Set(COMBAT_PANEL_IDS.filter(id => !shelved.has(id)));
}

function partitionLayoutForPacking(
  normalized: CombatGridLayout,
  options: CombatLayoutPackOptions
): { active: LayoutItem[]; shelved: LayoutItem[] } {
  const shelvedSet = new Set(options.shelved ?? []);
  const activeIds = resolveActivePanelIds(options);
  const active: LayoutItem[] = [];
  const shelved: LayoutItem[] = [];

  for (const item of normalized) {
    const id = item.i as CombatPanelId;
    if (shelvedSet.has(id)) {
      shelved.push({ ...item });
    } else if (activeIds.has(id)) {
      active.push({ ...item });
    } else {
      // Hidden (e.g. companion off-class) — keep coords but park below active grid
      shelved.push({ ...item });
    }
  }

  return { active, shelved };
}

function mergeLayoutItems(
  items: readonly LayoutItem[],
  clampItem: (item: LayoutItem) => LayoutItem
): CombatGridLayout {
  const byId = new Map(items.map(item => [item.i, clampItem(item)]));
  return COMBAT_PANEL_IDS.map(id => {
    const item = byId.get(id);
    if (item) return item;
    const fallback = DEFAULT_BY_ID.get(id);
    return clampItem(
      fallback ?? { i: id, x: 0, y: 0, w: 18, h: 20, minW: 1, minH: 1 }
    );
  });
}

/**
 * Pack panels row-by-row using the default layout's semantic bands.
 * Inspired by dashboard templates (Grafana/CloudWatch) rather than naive LTR wrap.
 */
export function packSemanticCombatRows(
  activeIds: ReadonlySet<CombatPanelId>,
  sourceById: ReadonlyMap<string, LayoutItem>,
  options: { resetSizes: boolean; cols: number }
): LayoutItem[] {
  const clampItem = (item: LayoutItem) =>
    clampCombatLayoutItem(item, options.cols);
  const placed: LayoutItem[] = [];
  let cursorY = 0;

  for (const band of getLayoutRowBands()) {
    const rowPanels = band.panelIds.filter(id => activeIds.has(id));
    if (!rowPanels.length) continue;

    let cursorX = 0;
    let rowH = 0;

    for (const id of rowPanels) {
      const template = DEFAULT_BY_ID.get(id);
      const source = sourceById.get(id);
      const w = options.resetSizes
        ? (template?.w ?? 18)
        : Math.round(source?.w ?? template?.w ?? 18);
      const h = options.resetSizes
        ? (template?.h ?? 20)
        : Math.round(source?.h ?? template?.h ?? 20);

      const clampedW = Math.min(Math.max(1, w), options.cols);
      const clampedH = Math.max(1, h);

      if (cursorX > 0 && cursorX + clampedW > options.cols) {
        cursorY += rowH;
        cursorX = 0;
        rowH = 0;
      }

      placed.push(
        clampItem({
          i: id,
          x: cursorX,
          y: cursorY,
          w: clampedW,
          h: clampedH,
          minW: 1,
          minH: 1,
        })
      );

      cursorX += clampedW;
      rowH = Math.max(rowH, clampedH);
    }

    cursorY += rowH;
  }

  return placed;
}

function parkInactivePanels(
  inactive: readonly LayoutItem[],
  startY: number,
  cols: number,
  clampItem: (item: LayoutItem) => LayoutItem
): LayoutItem[] {
  let y = startY + 2;
  const parked: LayoutItem[] = [];

  for (const item of inactive) {
    const template = DEFAULT_BY_ID.get(item.i as CombatPanelId);
    parked.push(
      clampItem({
        ...item,
        x: 0,
        y,
        w: Math.min(item.w, template?.w ?? item.w, cols),
        h: item.h,
        minW: 1,
        minH: 1,
      })
    );
    y += item.h + 1;
  }

  return parked;
}

function layoutBottom(layout: readonly LayoutItem[]): number {
  if (!layout.length) return 0;
  return Math.max(...layout.map(item => item.y + item.h));
}

function layoutsOverlap(a: LayoutItem, b: LayoutItem): boolean {
  return (
    a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y
  );
}

export function layoutsHaveOverlaps(layout: readonly LayoutItem[]): boolean {
  for (let i = 0; i < layout.length; i++) {
    for (let j = i + 1; j < layout.length; j++) {
      if (layoutsOverlap(layout[i]!, layout[j]!)) return true;
    }
  }
  return false;
}

/**
 * Reflow visible panels into semantic rows (default template sizes by default).
 * Shelved / hidden panels are parked below the active grid.
 */
export function autoLayoutCombatGridLayout(
  layout: CombatGridLayout,
  options: CombatLayoutPackOptions = {}
): CombatGridLayout {
  const cols = COMBAT_GRID_STORAGE_COLS;
  const clampItem = (item: LayoutItem) => clampCombatLayoutItem(item, cols);
  const resetSizes = options.resetSizes ?? true;
  const normalized = normalizeCombatGridLayout(layout, 'ultra');
  const { active, shelved } = partitionLayoutForPacking(normalized, options);
  const activeIds = resolveActivePanelIds(options);
  const sourceById = new Map(active.map(item => [item.i, item]));

  const placed = packSemanticCombatRows(activeIds, sourceById, {
    resetSizes,
    cols,
  });

  const inactive = [
    ...shelved,
    ...active.filter(item => !activeIds.has(item.i as CombatPanelId)),
  ];
  const parked = parkInactivePanels(
    inactive,
    layoutBottom(placed),
    cols,
    clampItem
  );

  return mergeLayoutItems([...placed, ...parked], clampItem);
}

/**
 * Close vertical gaps between overlapping-free panels (react-grid-layout vertical compactor).
 * Use after manual drag when panels should stack without overlap.
 */
export function compactCombatGridLayout(
  layout: CombatGridLayout,
  options: CombatLayoutPackOptions = {}
): CombatGridLayout {
  const cols = COMBAT_GRID_STORAGE_COLS;
  const clampItem = (item: LayoutItem) => clampCombatLayoutItem(item, cols);
  const normalized = normalizeCombatGridLayout(layout, 'ultra');
  const { active, shelved } = partitionLayoutForPacking(normalized, options);
  const activeIds = resolveActivePanelIds(options);

  const movable = active.filter(item => activeIds.has(item.i as CombatPanelId));
  const compacted = verticalCompactor.compact(
    movable.map(item => ({ ...item, minW: 1, minH: 1 })),
    cols
  );

  const inactive = [
    ...shelved,
    ...active.filter(item => !activeIds.has(item.i as CombatPanelId)),
  ];
  const parked = parkInactivePanels(
    inactive,
    layoutBottom(compacted),
    cols,
    clampItem
  );

  return mergeLayoutItems([...compacted, ...parked], clampItem);
}

/** @deprecated Use compactCombatGridLayout — RGL vertical compaction replaces custom magnetize. */
export function magnetizeUpCombatGridLayout(
  layout: CombatGridLayout,
  options: CombatLayoutPackOptions = {}
): CombatGridLayout {
  return compactCombatGridLayout(layout, options);
}

/** @deprecated Use compactCombatGridLayout */
export function magnetizeCombatGridLayout(
  layout: CombatGridLayout,
  options: CombatLayoutPackOptions = {}
): CombatGridLayout {
  return compactCombatGridLayout(layout, options);
}
