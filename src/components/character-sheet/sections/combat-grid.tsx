import {
  type CSSProperties,
  type ReactNode,
  useCallback,
  useMemo,
} from 'react';
import GridLayout, {
  getCompactor,
  type Layout,
  type LayoutItem,
  useContainerWidth,
} from 'react-grid-layout';

import {
  applyCombatPanelLayoutChange,
  type CombatGridLayout,
  type CombatPanelId,
  normalizeCombatGridLayout,
} from '@/lib/character-sheet/combat-grid-layout';
import {
  COMBAT_GRID_STORAGE_COLS,
  type CombatGridChromeDefaults,
  type CombatGridFontSizePx,
  type CombatGridGapPx,
  type CombatGridInsetPx,
  type CombatGridPanelChromeEntry,
  type CombatGridPanelRadius,
  type CombatPanelAccent,
  computeCombatGridContentRows,
  computeCombatGridPixelHeight,
  computeCombatRowHeight,
  getCombatGridGapSpacingFromPx,
  getCombatGridPanelRadiusValue,
  getPanelChromeColors,
  resolveEffectiveItemStripeColor,
  resolvePanelContentGapPx,
  resolvePanelFontSizePx,
  resolvePanelLayerZ,
  resolvePanelPaddingPx,
} from '@/lib/character-sheet/combat-grid-prefs';
import { cn } from '@/lib/utils';

import { CombatCellShell } from './combat-cell-shell';
import { CombatGridPanel } from './combat-grid-panel';

import 'react-grid-layout/css/styles.css';

/** No compaction + overlap allowed — dragging never shoves other panels downward. */
const COMBAT_GRID_FREE_COMPACTOR = getCompactor(null, true);

function combatPanelStackIndex(item: LayoutItem): number {
  return item.y * COMBAT_GRID_STORAGE_COLS + item.x;
}

interface CombatGridProps {
  layout: CombatGridLayout;
  gapXPx?: CombatGridGapPx;
  gapYPx?: CombatGridGapPx;
  insetTopPx?: CombatGridInsetPx;
  insetLeftPx?: CombatGridInsetPx;
  insetRightPx?: CombatGridInsetPx;
  chromeDefaults?: Partial<CombatGridChromeDefaults>;
  locked?: boolean;
  showLabels?: boolean;
  panelRadius?: CombatGridPanelRadius;
  panelScroll?: boolean;
  fontSizePx?: CombatGridFontSizePx;
  panelAccents?: Partial<Record<string, CombatPanelAccent>>;
  panelChrome?: Partial<Record<string, CombatGridPanelChromeEntry>>;
  onLayoutChange: (layout: CombatGridLayout) => void;
  onPanelChromeChange?: (
    panelId: CombatPanelId,
    patch: Partial<CombatGridPanelChromeEntry>
  ) => void;
  onPanelChromeBatchChange?: (
    updates: Partial<Record<CombatPanelId, Partial<CombatGridPanelChromeEntry>>>
  ) => void;
  onShelfPanel?: (panelId: CombatPanelId) => void;
  visiblePanels: Set<CombatPanelId>;
  panels: Record<CombatPanelId, ReactNode>;
  readOnly?: boolean;
  className?: string;
}

export function CombatGrid({
  layout,
  gapXPx = 8,
  gapYPx = 8,
  insetTopPx = 0,
  insetLeftPx = 0,
  insetRightPx = 0,
  chromeDefaults,
  locked = false,
  showLabels = true,
  panelRadius = 'rounded',
  panelScroll = true,
  fontSizePx = 10,
  panelAccents,
  panelChrome,
  onLayoutChange,
  onPanelChromeChange,
  onPanelChromeBatchChange,
  onShelfPanel,
  visiblePanels,
  panels,
  readOnly = false,
  className,
}: CombatGridProps) {
  const { width, containerRef, mounted } = useContainerWidth();

  const storedLayout = useMemo(
    () => normalizeCombatGridLayout(layout, 'ultra'),
    [layout]
  );

  const storedById = useMemo(
    () => new Map(storedLayout.map(item => [item.i, item])),
    [storedLayout]
  );

  const visibleLayout = useMemo(
    () =>
      storedLayout.filter(item => visiblePanels.has(item.i as CombatPanelId)),
    [storedLayout, visiblePanels]
  );

  const gapSpacing = useMemo(
    () => getCombatGridGapSpacingFromPx(gapXPx, gapYPx),
    [gapXPx, gapYPx]
  );
  const gridMarginX = gapSpacing.margin[0];
  const gridMarginY = gapSpacing.margin[1];
  const horizontalInset = insetLeftPx + insetRightPx;

  const rowHeight = useMemo(
    () => computeCombatRowHeight(width, horizontalInset),
    [width, horizontalInset]
  );

  const contentRows = useMemo(
    () => computeCombatGridContentRows(visibleLayout),
    [visibleLayout]
  );

  const gridContentHeight = useMemo(
    () =>
      computeCombatGridPixelHeight(
        contentRows,
        rowHeight,
        gridMarginY,
        insetTopPx
      ),
    [contentRows, rowHeight, gridMarginY, insetTopPx]
  );

  /** Position rank (top-left first) → small distinct auto layers instead of raw y*cols+x. */
  const stackRankById = useMemo(() => {
    const sorted = [...visibleLayout].sort(
      (a, b) => combatPanelStackIndex(a) - combatPanelStackIndex(b)
    );
    return new Map(sorted.map((item, index) => [item.i, index]));
  }, [visibleLayout]);

  const autoLayerById = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of visibleLayout) {
      const rank = stackRankById.get(item.i) ?? 0;
      map.set(item.i, 2 + (visibleLayout.length - 1 - rank));
    }
    return map;
  }, [stackRankById, visibleLayout]);

  const layoutEditable = !readOnly && !locked;

  /** Only persist the panel the user moved — never write collision shoves to other items. */
  const commitLayoutItem = useCallback(
    (item: LayoutItem | null | undefined) => {
      if (!item) return;
      onLayoutChange(
        applyCombatPanelLayoutChange(storedLayout, visiblePanels, item)
      );
    },
    [onLayoutChange, storedLayout, visiblePanels]
  );

  const handleDragStop = useCallback(
    (
      _layout: Layout,
      _oldItem: LayoutItem | null,
      newItem: LayoutItem | null
    ) => {
      commitLayoutItem(newItem);
    },
    [commitLayoutItem]
  );

  const handleResizeStop = useCallback(
    (
      _layout: Layout,
      _oldItem: LayoutItem | null,
      newItem: LayoutItem | null
    ) => {
      commitLayoutItem(newItem);
    },
    [commitLayoutItem]
  );

  return (
    <div
      ref={containerRef}
      className={cn(
        'combat-grid-host combat-grid-free-layout',
        locked && 'combat-grid-locked',
        !showLabels && 'combat-grid-hide-labels',
        panelScroll && 'combat-grid-scroll-panels',
        !panelScroll && 'combat-grid-clip-panels',
        className
      )}
      style={
        {
          '--combat-panel-radius': getCombatGridPanelRadiusValue(panelRadius),
          paddingTop: insetTopPx,
          paddingLeft: insetLeftPx,
          paddingRight: insetRightPx,
          paddingBottom: 0,
          boxSizing: 'border-box',
        } as CSSProperties
      }
    >
      {mounted && width > 0 ? (
        <GridLayout
          width={width}
          layout={visibleLayout}
          gridConfig={{
            cols: COMBAT_GRID_STORAGE_COLS,
            rowHeight,
            margin: [gridMarginX, gridMarginY],
            containerPadding: [0, 0],
          }}
          dragConfig={{
            enabled: layoutEditable,
            handle: '.combat-grid-panel-drag-zone',
            cancel:
              '.combat-grid-panel-header-actions, .combat-grid-panel-header-actions *, .combat-panel-header-closed, .combat-panel-header-closed *',
            bounded: false,
          }}
          resizeConfig={{
            enabled: layoutEditable,
            handles: ['se', 'e', 's'],
          }}
          compactor={COMBAT_GRID_FREE_COMPACTOR}
          autoSize
          style={{ minHeight: gridContentHeight }}
          className="combat-grid-rgl"
          onDragStop={handleDragStop}
          onResizeStop={handleResizeStop}
        >
          {visibleLayout.map(item => {
            const panelId = item.i as CombatPanelId;
            const colors = getPanelChromeColors(
              panelChrome,
              panelAccents,
              panelId,
              chromeDefaults
            );
            const chromeEntry = panelChrome?.[panelId];
            const paddingPx = resolvePanelPaddingPx(panelChrome, panelId);
            const contentGapPx = resolvePanelContentGapPx(panelChrome, panelId);
            const panelFontPx = resolvePanelFontSizePx(
              panelChrome,
              panelId,
              fontSizePx
            );
            const hasCustomFont =
              typeof chromeEntry?.fontSizePx === 'number' &&
              Number.isFinite(chromeEntry.fontSizePx);
            const stackRank = stackRankById.get(item.i) ?? 0;
            const autoLayerZ = 2 + (visibleLayout.length - 1 - stackRank);
            const panelZIndex = resolvePanelLayerZ(
              panelChrome,
              panelId,
              autoLayerZ
            );
            const hasCustomLayer =
              typeof chromeEntry?.layerZ === 'number' &&
              Number.isFinite(chromeEntry.layerZ);
            const itemStripeColor = resolveEffectiveItemStripeColor(
              panelChrome,
              panelAccents,
              panelId,
              chromeDefaults
            );
            const panelStyle = {
              ...(colors.accent
                ? { '--combat-panel-accent': colors.accent }
                : {}),
              ...(itemStripeColor
                ? { '--combat-panel-item-accent': itemStripeColor }
                : {}),
              ...(colors.border
                ? { '--combat-panel-border': colors.border }
                : {}),
              ...(colors.titleBg
                ? {
                    '--combat-panel-title-bg': `color-mix(in oklab, ${colors.titleBg}, transparent 88%)`,
                  }
                : {}),
              ...(colors.contentBg
                ? {
                    '--combat-panel-content-bg': `color-mix(in oklab, ${colors.contentBg}, transparent 90%)`,
                  }
                : {}),
              ...(colors.itemBg
                ? {
                    '--combat-panel-item-bg': `color-mix(in oklab, ${colors.itemBg}, transparent 82%)`,
                  }
                : {}),
              '--combat-panel-padding': `${paddingPx}px`,
              '--combat-panel-font-base': `${panelFontPx}px`,
            } as CSSProperties;
            return (
              <div
                key={item.i}
                className="combat-grid-panel"
                data-panel-id={panelId}
                data-custom-font={hasCustomFont ? '' : undefined}
                style={{
                  ...panelStyle,
                  zIndex: panelZIndex,
                }}
              >
                <CombatGridPanel
                  panelId={panelId}
                  panelZIndex={panelZIndex}
                  hasCustomLayer={hasCustomLayer}
                  autoLayerZ={autoLayerZ}
                  layoutEditable={layoutEditable}
                  readOnly={readOnly}
                  chromeEntry={chromeEntry}
                  chromeDefaults={chromeDefaults}
                  visibleLayout={visibleLayout}
                  autoLayerById={autoLayerById}
                  panelChrome={panelChrome}
                  onPanelChromeChange={onPanelChromeChange}
                  onPanelChromeBatchChange={onPanelChromeBatchChange}
                  onShelfPanel={onShelfPanel}
                  fontSizePx={fontSizePx}
                  body={
                    <CombatCellShell
                      gridW={storedById.get(panelId)?.w ?? item.w}
                      gridH={storedById.get(panelId)?.h ?? item.h}
                      contentGapPx={contentGapPx}
                    >
                      {panels[panelId]}
                    </CombatCellShell>
                  }
                />
              </div>
            );
          })}
        </GridLayout>
      ) : null}
    </div>
  );
}
