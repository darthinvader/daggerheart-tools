import type { LayoutItem } from 'react-grid-layout';

import type { CombatPanelId } from './combat-grid-layout';
import {
  COMBAT_PANEL_LAYER_MAX,
  COMBAT_PANEL_LAYER_MIN,
  type CombatGridPanelChromeEntry,
  resolvePanelLayerZ,
} from './combat-grid-prefs';

export function layoutItemsOverlap(a: LayoutItem, b: LayoutItem): boolean {
  return (
    a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y
  );
}

export function resolveCombatPanelLayerZ(
  panelId: CombatPanelId,
  chrome: Partial<Record<string, CombatGridPanelChromeEntry>> | undefined,
  autoLayerById: ReadonlyMap<string, number>
): number {
  return resolvePanelLayerZ(chrome, panelId, autoLayerById.get(panelId) ?? 1);
}

/** Swap stack layers when two overlapping panels differ by exactly 1. */
export function findAdjacentOverlapSwap(
  hoveredId: CombatPanelId,
  visibleLayout: readonly LayoutItem[],
  chrome: Partial<Record<string, CombatGridPanelChromeEntry>> | undefined,
  autoLayerById: ReadonlyMap<string, number>
): {
  a: CombatPanelId;
  b: CombatPanelId;
  layerA: number;
  layerB: number;
} | null {
  const hoveredItem = visibleLayout.find(item => item.i === hoveredId);
  if (!hoveredItem) return null;

  const hoveredZ = resolveCombatPanelLayerZ(hoveredId, chrome, autoLayerById);

  for (const other of visibleLayout) {
    if (other.i === hoveredId) continue;
    if (!layoutItemsOverlap(hoveredItem, other)) continue;

    const otherId = other.i as CombatPanelId;
    const otherZ = resolveCombatPanelLayerZ(otherId, chrome, autoLayerById);

    if (Math.abs(hoveredZ - otherZ) === 1) {
      return {
        a: hoveredId,
        b: otherId,
        layerA: otherZ,
        layerB: hoveredZ,
      };
    }
  }

  return null;
}

export type LayerAdjustResult =
  | { kind: 'set'; layerZ: number }
  | {
      kind: 'swap';
      a: CombatPanelId;
      b: CombatPanelId;
      layerA: number;
      layerB: number;
    };

/** Bring forward / send back — swaps when an overlapping panel is exactly one layer away. */
export function computeLayerAdjust(
  panelId: CombatPanelId,
  direction: 'forward' | 'back',
  visibleLayout: readonly LayoutItem[],
  chrome: Partial<Record<string, CombatGridPanelChromeEntry>> | undefined,
  autoLayerById: ReadonlyMap<string, number>
): LayerAdjustResult | null {
  const panelItem = visibleLayout.find(item => item.i === panelId);
  if (!panelItem) return null;

  const currentZ = resolveCombatPanelLayerZ(panelId, chrome, autoLayerById);
  const delta = direction === 'forward' ? 1 : -1;
  const targetZ = Math.min(
    COMBAT_PANEL_LAYER_MAX,
    Math.max(COMBAT_PANEL_LAYER_MIN, currentZ + delta)
  );

  for (const other of visibleLayout) {
    if (other.i === panelId) continue;
    if (!layoutItemsOverlap(panelItem, other)) continue;

    const otherId = other.i as CombatPanelId;
    const otherZ = resolveCombatPanelLayerZ(otherId, chrome, autoLayerById);
    if (otherZ !== targetZ) continue;

    return {
      kind: 'swap',
      a: panelId,
      b: otherId,
      layerA: otherZ,
      layerB: currentZ,
    };
  }

  return { kind: 'set', layerZ: targetZ };
}
