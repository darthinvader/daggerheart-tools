import type { LayoutItem } from 'react-grid-layout';
import { verticalCompactor } from 'react-grid-layout/core';
import { z } from 'zod';

import {
  clampCombatLayoutItem,
  COMBAT_GRID_STORAGE_COLS,
  normalizeLayoutToCanonicalStorage,
} from '../combat-grid-prefs';

/** react-grid-layout items — shared by combat and all other sheet sections */
export const SheetGridLayoutItemSchema = z.object({
  i: z.string(),
  x: z.number().int().min(0).max(99),
  y: z.number().int().min(0),
  w: z.number().int().min(1).max(100),
  h: z.number().int().min(1).max(256),
  minW: z.number().int().min(1).optional(),
  minH: z.number().int().min(1).optional(),
});

export const SheetGridLayoutSchema = z.array(SheetGridLayoutItemSchema);

export type SheetGridLayout = z.infer<typeof SheetGridLayoutSchema>;

const MIN_PANEL_SIZE = { minW: 1, minH: 1 } as const;

/** Place panels in a simple left-to-right, top-to-bottom grid. */
export function createDefaultSectionLayout(
  panelIds: readonly string[],
  options?: { cols?: number; tileW?: number; tileH?: number }
): SheetGridLayout {
  const cols = options?.cols ?? 3;
  const tileW = options?.tileW ?? 33;
  const tileH = options?.tileH ?? 25;

  if (panelIds.length === 1) {
    return [
      {
        i: panelIds[0]!,
        x: 0,
        y: 0,
        w: 100,
        h: 40,
        ...MIN_PANEL_SIZE,
      },
    ];
  }

  return panelIds.map((id, index) => ({
    i: id,
    x: (index % cols) * tileW,
    y: Math.floor(index / cols) * tileH,
    w: tileW,
    h: tileH,
    ...MIN_PANEL_SIZE,
  }));
}

/** Clamp section grid items for react-grid-layout without combat-only panel merging. */
export function clampSectionGridLayout(
  layout: SheetGridLayout
): SheetGridLayout {
  const cols = COMBAT_GRID_STORAGE_COLS;
  return layout.map(item => clampCombatLayoutItem(item, cols));
}

export function normalizeSectionGridLayout(
  layout: SheetGridLayout | null | undefined,
  panelIds: readonly string[],
  defaultLayout: SheetGridLayout
): SheetGridLayout {
  const cols = COMBAT_GRID_STORAGE_COLS;
  const clampItem = (item: LayoutItem) => clampCombatLayoutItem(item, cols);

  if (!layout?.length) {
    return structuredClone(defaultLayout);
  }

  const parsed = SheetGridLayoutSchema.safeParse(layout);
  if (!parsed.success) {
    return structuredClone(defaultLayout);
  }

  const byId = new Map<string, LayoutItem>();
  for (const item of parsed.data) {
    if (panelIds.includes(item.i)) {
      byId.set(item.i, clampItem(item));
    }
  }

  const merged = panelIds.map(id => {
    const existing = byId.get(id);
    const fallback = defaultLayout.find(item => item.i === id);
    const base = existing ?? fallback ?? { i: id, x: 0, y: 0, w: 33, h: 25 };
    return clampItem({
      ...base,
      i: id,
      minW: MIN_PANEL_SIZE.minW,
      minH: MIN_PANEL_SIZE.minH,
    });
  });

  return normalizeLayoutToCanonicalStorage(merged);
}

export function applySectionPanelLayoutChange(
  storedLayout: SheetGridLayout,
  visiblePanelIds: ReadonlySet<string> | readonly string[],
  changed: LayoutItem
): SheetGridLayout {
  const visible =
    visiblePanelIds instanceof Set ? visiblePanelIds : new Set(visiblePanelIds);
  const cols = COMBAT_GRID_STORAGE_COLS;
  const clampItem = (item: LayoutItem) => clampCombatLayoutItem(item, cols);

  const merged = storedLayout.map(item => {
    if (item.i !== changed.i) return item;
    if (!visible.has(item.i)) return item;
    return {
      ...item,
      x: changed.x,
      y: changed.y,
      w: changed.w,
      h: changed.h,
    };
  });

  return merged.map(item => ({
    i: item.i,
    x: item.x,
    y: item.y,
    w: item.w,
    h: item.h,
    minW: 1,
    minH: 1,
  }));
}

export function shelfSectionPanel(
  shelved: readonly string[] | undefined,
  panelId: string
): string[] {
  const next = [...(shelved ?? [])];
  if (!next.includes(panelId)) next.push(panelId);
  return next;
}

export function restoreSectionPanel(
  shelved: readonly string[] | undefined,
  panelId: string
): string[] {
  return (shelved ?? []).filter(id => id !== panelId);
}

/** Close vertical gaps between visible panels (generic sections). */
export function compactSectionGridLayout(
  layout: SheetGridLayout,
  visiblePanelIds: readonly string[],
  shelvedPanelIds: readonly string[] = []
): SheetGridLayout {
  const cols = COMBAT_GRID_STORAGE_COLS;
  const clampItem = (item: LayoutItem) => clampCombatLayoutItem(item, cols);
  const visible = new Set(visiblePanelIds);
  const shelved = new Set(shelvedPanelIds);

  const active = layout.filter(
    item => visible.has(item.i) && !shelved.has(item.i)
  );
  const inactive = layout.filter(
    item => shelved.has(item.i) || !visible.has(item.i)
  );

  const compacted = verticalCompactor.compact(
    active.map(item => ({ ...item, minW: 1, minH: 1 })),
    cols
  );

  const bottom = compacted.length
    ? Math.max(...compacted.map(item => item.y + item.h))
    : 0;

  const parked = inactive.map((item, index) =>
    clampItem({
      ...item,
      y: bottom + index * 2,
      minW: 1,
      minH: 1,
    })
  );

  return [...compacted, ...parked].map(item => ({
    i: item.i,
    x: item.x,
    y: item.y,
    w: item.w,
    h: item.h,
    minW: 1,
    minH: 1,
  }));
}

export function mergeRestoredPanelLayout(
  layout: SheetGridLayout,
  defaultLayout: SheetGridLayout,
  panelId: string
): SheetGridLayout {
  const defaultItem = defaultLayout.find(item => item.i === panelId);
  if (!defaultItem) return layout;

  const existing = layout.find(item => item.i === panelId);
  if (!existing) {
    return [...layout, defaultItem];
  }

  return layout.map(item => (item.i === panelId ? defaultItem : item));
}
