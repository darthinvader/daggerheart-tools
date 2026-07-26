import { useMemo } from 'react';

import {
  autoLayoutCombatGridLayout,
  compactCombatGridLayout,
} from '@/lib/character-sheet/combat-grid-auto-layout';
import {
  COMBAT_PANEL_IDS,
  DEFAULT_COMBAT_GRID_LAYOUT,
  normalizeCombatGridLayout,
} from '@/lib/character-sheet/combat-grid-layout';
import {
  COMBAT_GRID_GAP_MAX,
  COMBAT_GRID_GAP_MIN,
  COMBAT_GRID_INSET_MAX,
  COMBAT_GRID_INSET_MIN,
  COMBAT_PANEL_FONT_SIZE_MAX,
  COMBAT_PANEL_FONT_SIZE_MIN,
  type CombatGridChromeDefaults,
} from '@/lib/character-sheet/combat-grid-prefs';
import {
  compactSectionGridLayout,
  defaultSectionGridLayout,
  getSectionGridConfig,
  getSectionGridPrefs,
  type GridSectionId,
  normalizeSectionGridLayout,
  patchSectionGridPrefs,
  restoreSectionPanel,
  shelfSectionPanel,
} from '@/lib/character-sheet/section-grid';
import { CHARACTER_SECTIONS } from '@/lib/character-sheet/sections';
import type { QuickViewPreferences } from '@/lib/schemas/quick-view';

export interface SectionGridCustomizerProps {
  sectionId: GridSectionId;
  quickView: QuickViewPreferences;
  onQuickViewChange: (next: QuickViewPreferences) => void;
  readOnly?: boolean;
}

export type SectionGridPatch = Parameters<typeof patchSectionGridPrefs>[2];

export type GridInsetKey = 'insetTopPx' | 'insetLeftPx' | 'insetRightPx';

export function gridSectionLabel(sectionId: GridSectionId): string {
  return (
    CHARACTER_SECTIONS.find(section => section.id === sectionId)?.label ??
    sectionId
  );
}

export function useSectionGridCustomizerCore({
  sectionId,
  quickView,
  onQuickViewChange,
}: SectionGridCustomizerProps) {
  const config = getSectionGridConfig(sectionId);
  const gridPrefs = useMemo(
    () => getSectionGridPrefs(quickView, sectionId),
    [quickView, sectionId]
  );
  const sectionLabel = gridSectionLabel(sectionId);

  const applyPatch = (patch: SectionGridPatch) => {
    onQuickViewChange(patchSectionGridPrefs(quickView, sectionId, patch));
  };

  const visiblePanelIds = config.panelIds.filter(
    id => !gridPrefs.shelved.includes(id)
  );

  const setGapXPx = (gapXPx: number) => {
    const next = Math.min(
      COMBAT_GRID_GAP_MAX,
      Math.max(COMBAT_GRID_GAP_MIN, Math.round(gapXPx))
    );
    if (gridPrefs.gapXPx === next) return;
    applyPatch({ gapXPx: next });
  };

  const setGapYPx = (gapYPx: number) => {
    const next = Math.min(
      COMBAT_GRID_GAP_MAX,
      Math.max(COMBAT_GRID_GAP_MIN, Math.round(gapYPx))
    );
    if (gridPrefs.gapYPx === next) return;
    applyPatch({ gapYPx: next });
  };

  const setGapBothPx = (gapPx: number) => {
    const next = Math.min(
      COMBAT_GRID_GAP_MAX,
      Math.max(COMBAT_GRID_GAP_MIN, Math.round(gapPx))
    );
    if (gridPrefs.gapXPx === next && gridPrefs.gapYPx === next) return;
    applyPatch({ gapXPx: next, gapYPx: next });
  };

  const setFontSizePx = (fontSizePx: number) => {
    const next = Math.min(
      COMBAT_PANEL_FONT_SIZE_MAX,
      Math.max(COMBAT_PANEL_FONT_SIZE_MIN, Math.round(fontSizePx))
    );
    if (gridPrefs.fontSizePx === next) return;
    applyPatch({ fontSizePx: next });
  };

  const setHeaderFontSizePx = (headerFontSizePx: number) => {
    const next = Math.min(
      COMBAT_PANEL_FONT_SIZE_MAX,
      Math.max(COMBAT_PANEL_FONT_SIZE_MIN, Math.round(headerFontSizePx))
    );
    if (gridPrefs.headerFontSizePx === next) return;
    applyPatch({ headerFontSizePx: next });
  };

  const setInset = (key: GridInsetKey, value: number) => {
    const next = Math.min(
      COMBAT_GRID_INSET_MAX,
      Math.max(COMBAT_GRID_INSET_MIN, Math.round(value))
    );
    if (gridPrefs[key] === next) return;
    applyPatch({ [key]: next });
  };

  const patchChromeDefaults = (patch: Partial<CombatGridChromeDefaults>) => {
    applyPatch({
      chromeDefaults: { ...gridPrefs.chromeDefaults, ...patch },
    });
  };

  const setPanelShelved = (panelId: string, shelved: boolean) => {
    applyPatch({
      shelved: shelved
        ? shelfSectionPanel(gridPrefs.shelved, panelId)
        : restoreSectionPanel(gridPrefs.shelved, panelId),
    });
  };

  const resetLayout = () => {
    if (sectionId === 'combat') {
      applyPatch({
        layout: normalizeCombatGridLayout(DEFAULT_COMBAT_GRID_LAYOUT, 'ultra'),
      });
      return;
    }
    applyPatch({
      layout: normalizeSectionGridLayout(
        defaultSectionGridLayout(sectionId),
        config.panelIds,
        config.defaultLayout
      ),
    });
  };

  const autoLayout = () => {
    if (sectionId === 'combat') {
      applyPatch({
        layout: normalizeCombatGridLayout(
          autoLayoutCombatGridLayout(
            gridPrefs.layout ?? DEFAULT_COMBAT_GRID_LAYOUT,
            {
              shelved: gridPrefs.shelved,
              visible: COMBAT_PANEL_IDS.filter(
                id => !gridPrefs.shelved.includes(id)
              ),
            }
          ),
          'ultra'
        ),
      });
      return;
    }
    applyPatch({
      layout: normalizeSectionGridLayout(
        defaultSectionGridLayout(sectionId),
        config.panelIds,
        config.defaultLayout
      ),
    });
  };

  const compactLayout = () => {
    if (sectionId === 'combat') {
      applyPatch({
        layout: normalizeCombatGridLayout(
          compactCombatGridLayout(
            gridPrefs.layout ?? DEFAULT_COMBAT_GRID_LAYOUT,
            {
              shelved: gridPrefs.shelved,
              visible: COMBAT_PANEL_IDS.filter(
                id => !gridPrefs.shelved.includes(id)
              ),
            }
          ),
          'ultra'
        ),
      });
      return;
    }
    applyPatch({
      layout: compactSectionGridLayout(
        gridPrefs.layout,
        visiblePanelIds,
        gridPrefs.shelved
      ),
    });
  };

  return {
    config,
    gridPrefs,
    sectionLabel,
    applyPatch,
    setGapXPx,
    setGapYPx,
    setGapBothPx,
    setFontSizePx,
    setHeaderFontSizePx,
    setInset,
    patchChromeDefaults,
    setPanelShelved,
    resetLayout,
    autoLayout,
    compactLayout,
  };
}
