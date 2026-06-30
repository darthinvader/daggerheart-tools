import type { LayoutItem } from 'react-grid-layout';
import { verticalCompactor } from 'react-grid-layout/core';

export function layoutBottom(layout: readonly LayoutItem[]): number {
  if (!layout.length) return 0;
  return Math.max(...layout.map(item => item.y + item.h));
}

function compactActiveGridPanels(
  active: readonly LayoutItem[],
  cols: number
): LayoutItem[] {
  return verticalCompactor.compact(
    active.map(item => ({ ...item, minW: 1, minH: 1 })),
    cols
  ) as LayoutItem[];
}

function parkPanelsBelow<T extends LayoutItem>(
  inactive: readonly T[],
  bottomY: number,
  clampItem: (item: T) => T
): T[] {
  return inactive.map((item, index) =>
    clampItem({
      ...item,
      y: bottomY + index * 2,
      minW: 1,
      minH: 1,
    })
  );
}

/** Compact visible panels and park inactive ones below. */
export function compactAndParkGridLayout<T extends LayoutItem>(
  active: readonly T[],
  inactive: readonly T[],
  cols: number,
  clampItem: (item: T) => T
): T[] {
  const compacted = compactActiveGridPanels(active, cols) as T[];
  const parked = parkPanelsBelow(inactive, layoutBottom(compacted), clampItem);
  return [...compacted, ...parked];
}
