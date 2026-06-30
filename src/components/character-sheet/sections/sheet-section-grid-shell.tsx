import { type ReactNode, useCallback, useMemo } from 'react';

import type { TabProps } from '@/components/character-sheet/types';
import { useCompactSheet } from '@/hooks/use-compact-sheet';
import {
  applySectionPanelChromePatches,
  getSectionGridConfig,
  getSectionGridPrefs,
  type GridSectionId,
  mergeRestoredPanelLayout,
  normalizeSectionGridLayout,
  patchSectionGridPrefs,
  restoreSectionPanel,
  type SheetGridLayout,
  shelfSectionPanel,
} from '@/lib/character-sheet/section-grid';
import { normalizeQuickViewPreferences } from '@/lib/schemas/quick-view';
import { cn } from '@/lib/utils';

import { CombatGrid } from './combat-grid';
import {
  type CombatItemShelvedMap,
  CombatItemShelveProvider,
} from './combat-item-collapse-context';
import {
  type CombatItemOrderMap,
  CombatItemOrderProvider,
} from './combat-item-order-context';
import { CombatItemDragProvider } from './combat-item-reorder-chrome';

interface SheetSectionGridShellProps {
  sectionId: GridSectionId;
  state: TabProps['state'];
  handlers: TabProps['handlers'];
  panels: Record<string, ReactNode>;
  /** When omitted, all non-shelved panels from the section registry are shown. */
  visiblePanelIds?: readonly string[];
  mobile: ReactNode;
  className?: string;
  readOnly?: boolean;
  children?: ReactNode;
}

function scopedItemKey(sectionId: GridSectionId, key: string): string {
  return `${sectionId}::${key}`;
}

function scopeItemShelved(
  sectionId: GridSectionId,
  shelved: Record<string, { label: string }>
): CombatItemShelvedMap {
  const prefix = `${sectionId}::`;
  const scoped: CombatItemShelvedMap = {};
  for (const [key, entry] of Object.entries(shelved)) {
    if (key.startsWith(prefix)) {
      scoped[key.slice(prefix.length)] = entry;
    } else if (!key.includes('::')) {
      scoped[key] = entry;
    }
  }
  return scoped;
}

function unscopeItemShelved(
  sectionId: GridSectionId,
  shelved: CombatItemShelvedMap,
  previous: Record<string, { label: string }>
): Record<string, { label: string }> {
  const prefix = `${sectionId}::`;
  const next = { ...previous };
  for (const key of Object.keys(next)) {
    if (key.startsWith(prefix)) delete next[key];
  }
  for (const [key, entry] of Object.entries(shelved)) {
    next[`${prefix}${key}`] = entry;
  }
  return next;
}

function scopeItemOrder(
  sectionId: GridSectionId,
  order: Record<string, string[]>
): CombatItemOrderMap {
  const prefix = `${sectionId}::`;
  const scoped: CombatItemOrderMap = {};
  for (const [key, ids] of Object.entries(order)) {
    if (key.startsWith(prefix)) {
      scoped[key.slice(prefix.length)] = ids;
    } else if (!key.includes('::')) {
      scoped[key] = ids;
    }
  }
  return scoped;
}

function unscopeItemOrder(
  sectionId: GridSectionId,
  order: CombatItemOrderMap,
  previous: Record<string, string[]>
): Record<string, string[]> {
  const prefix = `${sectionId}::`;
  const next = { ...previous };
  for (const key of Object.keys(next)) {
    if (key.startsWith(prefix)) delete next[key];
  }
  for (const [panelId, ids] of Object.entries(order)) {
    if (ids) next[`${prefix}${panelId}`] = ids;
  }
  return next;
}

/**
 * Unified sheet section shell — mobile flow zones + desktop drag/resize grid
 * with item order, shelve, and panel chrome (same behavior as Combat).
 */
export function SheetSectionGridShell({
  sectionId,
  state,
  handlers,
  panels,
  visiblePanelIds,
  mobile,
  className,
  readOnly = false,
  children,
}: SheetSectionGridShellProps) {
  const isCompact = useCompactSheet();
  const config = getSectionGridConfig(sectionId);
  const gridPrefs = useMemo(
    () => getSectionGridPrefs(state.quickView, sectionId),
    [state.quickView, sectionId]
  );

  const shelvedSet = useMemo(
    () => new Set(gridPrefs.shelved),
    [gridPrefs.shelved]
  );

  const visiblePanels = useMemo(() => {
    const base = visiblePanelIds ?? config.panelIds;
    const ids = new Set<string>();
    for (const id of base) {
      if (!shelvedSet.has(id)) ids.add(id);
    }
    return ids;
  }, [visiblePanelIds, config.panelIds, shelvedSet]);

  const handleLayoutChange = useCallback(
    (next: SheetGridLayout) => {
      handlers.setQuickView(
        patchSectionGridPrefs(state.quickView, sectionId, { layout: next })
      );
    },
    [handlers, sectionId, state.quickView]
  );

  const handleShelfPanel = useCallback(
    (panelId: string) => {
      handlers.setQuickView(
        patchSectionGridPrefs(state.quickView, sectionId, {
          shelved: shelfSectionPanel(gridPrefs.shelved, panelId),
        })
      );
    },
    [gridPrefs.shelved, handlers, sectionId, state.quickView]
  );

  const applyPanelChromePatches = useCallback(
    (updates: Parameters<typeof applySectionPanelChromePatches>[2]) => {
      handlers.setQuickView(
        applySectionPanelChromePatches(state.quickView, sectionId, updates)
      );
    },
    [handlers, sectionId, state.quickView]
  );

  const handlePanelChromeChange = useCallback(
    (
      panelId: string,
      patch: Partial<
        import('@/lib/character-sheet/combat-grid-prefs').CombatGridPanelChromeEntry
      >
    ) => {
      applyPanelChromePatches({ [panelId]: patch });
    },
    [applyPanelChromePatches]
  );

  const handleItemShelvedChange = useCallback(
    (next: CombatItemShelvedMap) => {
      handlers.setQuickView(
        patchSectionGridPrefs(state.quickView, sectionId, {
          itemShelved: unscopeItemShelved(
            sectionId,
            next,
            gridPrefs.itemShelved
          ),
        })
      );
    },
    [gridPrefs.itemShelved, handlers, sectionId, state.quickView]
  );

  const handleItemOrderChange = useCallback(
    (next: CombatItemOrderMap) => {
      handlers.setQuickView(
        patchSectionGridPrefs(state.quickView, sectionId, {
          itemOrder: unscopeItemOrder(sectionId, next, gridPrefs.itemOrder),
        })
      );
    },
    [gridPrefs.itemOrder, handlers, sectionId, state.quickView]
  );

  const itemShelved = useMemo(
    () => scopeItemShelved(sectionId, gridPrefs.itemShelved),
    [gridPrefs.itemShelved, sectionId]
  );

  const itemOrder = useMemo(
    () => scopeItemOrder(sectionId, gridPrefs.itemOrder),
    [gridPrefs.itemOrder, sectionId]
  );

  const layout = useMemo(() => {
    if (sectionId === 'combat') {
      return gridPrefs.layout;
    }
    return normalizeSectionGridLayout(
      gridPrefs.layout,
      config.panelIds,
      config.defaultLayout
    );
  }, [config.defaultLayout, config.panelIds, gridPrefs.layout, sectionId]);

  const desktopGrid = (
    <div
      className={cn(
        'sheet-section sheet-section-grid',
        `sheet-section-grid-${sectionId}`,
        className
      )}
    >
      <CombatGrid
        gridVariant={sectionId === 'combat' ? 'combat' : 'section'}
        layout={layout}
        gapXPx={gridPrefs.gapXPx}
        gapYPx={gridPrefs.gapYPx}
        insetTopPx={gridPrefs.insetTopPx}
        insetLeftPx={gridPrefs.insetLeftPx}
        insetRightPx={gridPrefs.insetRightPx}
        chromeDefaults={gridPrefs.chromeDefaults}
        locked={gridPrefs.locked}
        showLabels={gridPrefs.showLabels}
        globalPanelFusion={state.quickView.gridPanelFusion ?? false}
        sectionPanelFusion={gridPrefs.panelFusion}
        panelRadius={gridPrefs.panelRadius}
        panelScroll={gridPrefs.panelScroll}
        fontSizePx={gridPrefs.fontSizePx}
        headerFontSizePx={gridPrefs.headerFontSizePx}
        panelAccents={gridPrefs.panelAccents}
        panelChrome={gridPrefs.panelChrome}
        panelLabels={config.labels}
        panelHints={config.hints}
        onLayoutChange={handleLayoutChange}
        onPanelChromeChange={handlePanelChromeChange}
        onPanelChromeBatchChange={applyPanelChromePatches}
        onShelfPanel={handleShelfPanel}
        visiblePanels={visiblePanels}
        panels={panels}
        readOnly={readOnly}
      />
    </div>
  );

  return (
    <>
      {children}
      <CombatItemOrderProvider
        order={itemOrder}
        onOrderChange={handleItemOrderChange}
      >
        <CombatItemDragProvider>
          <CombatItemShelveProvider
            shelved={itemShelved}
            onShelvedChange={handleItemShelvedChange}
          >
            {isCompact ? mobile : desktopGrid}
          </CombatItemShelveProvider>
        </CombatItemDragProvider>
      </CombatItemOrderProvider>
    </>
  );
}

/** Restore a shelved panel and merge its default layout position. */
export function restoreSectionGridPanel(
  quickView: TabProps['state']['quickView'],
  sectionId: GridSectionId,
  panelId: string
): TabProps['state']['quickView'] {
  const config = getSectionGridConfig(sectionId);
  const prefs = getSectionGridPrefs(quickView, sectionId);
  const nextShelved = restoreSectionPanel(prefs.shelved, panelId);
  const nextLayout = mergeRestoredPanelLayout(
    prefs.layout,
    config.defaultLayout,
    panelId
  );
  return normalizeQuickViewPreferences(
    patchSectionGridPrefs(quickView, sectionId, {
      shelved: nextShelved,
      layout: nextLayout,
    })
  );
}
