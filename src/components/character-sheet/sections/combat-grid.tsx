import {
  type CSSProperties,
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import GridLayout, {
  getCompactor,
  type Layout,
  type LayoutItem,
} from 'react-grid-layout';

import type { CombatGridLayout } from '@/lib/character-sheet/combat-grid-layout';
import { normalizeCombatGridLayout } from '@/lib/character-sheet/combat-grid-layout';
import {
  COMBAT_GRID_STORAGE_COLS,
  COMBAT_PANEL_FONT_SIZE_DEFAULT,
  COMBAT_PANEL_HEADER_FONT_SIZE_DEFAULT,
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
} from '@/lib/character-sheet/combat-grid-prefs';
import {
  applySectionPanelLayoutChange,
  clampSectionGridLayout,
} from '@/lib/character-sheet/section-grid/layout';
import { cn } from '@/lib/utils';

import { CombatGridCell } from './combat-grid-parts';

import 'react-grid-layout/css/styles.css';

/** No compaction + overlap allowed — dragging never shoves other panels downward. */
const COMBAT_GRID_FREE_COMPACTOR = getCompactor(null, true);

function combatPanelStackIndex(item: LayoutItem): number {
  return item.y * COMBAT_GRID_STORAGE_COLS + item.x;
}

/** Tracks container width and height so column/row tile sizes scale on independent axes. */
function useCombatGridContainerSize() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0, mounted: false });

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;

    const update = () => {
      setSize({
        width: node.offsetWidth,
        height: node.clientHeight,
        mounted: true,
      });
    };

    update();

    let rafId: number | null = null;
    const observer = new ResizeObserver(() => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        update();
        rafId = null;
      });
    });
    observer.observe(node);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, []);

  return { ...size, containerRef };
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
  /** Sheet-wide default for fused panel chrome */
  globalPanelFusion?: boolean;
  /** Section override — omit to inherit globalPanelFusion */
  sectionPanelFusion?: boolean;
  panelRadius?: CombatGridPanelRadius;
  panelScroll?: boolean;
  fontSizePx?: CombatGridFontSizePx;
  headerFontSizePx?: CombatGridFontSizePx;
  panelAccents?: Partial<Record<string, CombatPanelAccent>>;
  panelChrome?: Partial<Record<string, CombatGridPanelChromeEntry>>;
  onLayoutChange: (layout: CombatGridLayout) => void;
  onPanelChromeChange?: (
    panelId: string,
    patch: Partial<CombatGridPanelChromeEntry>
  ) => void;
  onPanelChromeBatchChange?: (
    updates: Partial<Record<string, Partial<CombatGridPanelChromeEntry>>>
  ) => void;
  onShelfPanel?: (panelId: string) => void;
  visiblePanels: Set<string>;
  panels: Record<string, ReactNode>;
  panelLabels?: Record<string, string>;
  panelHints?: Record<string, string>;
  readOnly?: boolean;
  className?: string;
  /** Combat merges layout to combat panel ids; section keeps arbitrary panel ids. */
  gridVariant?: 'combat' | 'section';
  /**
   * Fixed pixel height per grid row. Omit to derive row height from the
   * container height (viewport-filling sheets). Set for scrollable canvases
   * (e.g. GM table tools) so panel heights stay constant across viewports.
   */
  fixedRowHeightPx?: number;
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
  globalPanelFusion = false,
  sectionPanelFusion,
  panelRadius = 'rounded',
  panelScroll = true,
  fontSizePx = COMBAT_PANEL_FONT_SIZE_DEFAULT,
  headerFontSizePx = COMBAT_PANEL_HEADER_FONT_SIZE_DEFAULT,
  panelAccents,
  panelChrome,
  onLayoutChange,
  onPanelChromeChange,
  onPanelChromeBatchChange,
  onShelfPanel,
  visiblePanels,
  panels,
  panelLabels,
  panelHints,
  readOnly = false,
  className,
  gridVariant = 'combat',
  fixedRowHeightPx,
}: CombatGridProps) {
  const { width, height, containerRef, mounted } = useCombatGridContainerSize();

  const storedLayout = useMemo(() => {
    if (gridVariant === 'section') {
      return clampSectionGridLayout(layout);
    }
    return normalizeCombatGridLayout(layout, 'ultra');
  }, [gridVariant, layout]);

  const storedById = useMemo(
    () => new Map(storedLayout.map(item => [item.i, item])),
    [storedLayout]
  );

  const gridWidth = Math.max(0, width - insetLeftPx - insetRightPx);

  const visibleLayout = useMemo(
    () =>
      storedLayout
        .filter(item => visiblePanels.has(item.i))
        .map(item => ({
          ...item,
          maxW: COMBAT_GRID_STORAGE_COLS - item.x,
          isBounded: true,
        })),
    [storedLayout, visiblePanels]
  );

  const gapSpacing = useMemo(
    () => getCombatGridGapSpacingFromPx(gapXPx, gapYPx),
    [gapXPx, gapYPx]
  );
  const gridMarginX = gapSpacing.margin[0];
  const gridMarginY = gapSpacing.margin[1];

  const rowHeight = useMemo(
    () =>
      fixedRowHeightPx != null && fixedRowHeightPx > 0
        ? Math.floor(fixedRowHeightPx)
        : computeCombatRowHeight(height, insetTopPx),
    [fixedRowHeightPx, height, insetTopPx]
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
        applySectionPanelLayoutChange(storedLayout, visiblePanels, item)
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
      {mounted && gridWidth > 0 && height > 0 ? (
        <GridLayout
          width={gridWidth}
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
              '.combat-grid-panel-header-actions, .combat-grid-panel-header-actions *, .combat-panel-header-closed, .combat-panel-header-closed *, .combat-item-reorder-rail, .combat-item-reorder-rail *, .combat-flow-row, .combat-flow-row *, .combat-chip, .combat-chip *, .combat-tile, .combat-tile *',
            bounded: true,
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
          {visibleLayout.map(item => (
            <CombatGridCell
              key={item.i}
              item={item}
              panels={panels}
              panelLabels={panelLabels}
              panelHints={panelHints}
              panelAccents={panelAccents}
              panelChrome={panelChrome}
              chromeDefaults={chromeDefaults}
              fontSizePx={fontSizePx}
              headerFontSizePx={headerFontSizePx}
              globalPanelFusion={globalPanelFusion}
              sectionPanelFusion={sectionPanelFusion}
              layoutEditable={layoutEditable}
              readOnly={readOnly}
              stackRankById={stackRankById}
              autoLayerById={autoLayerById}
              visibleLayout={visibleLayout}
              storedById={storedById}
              onPanelChromeChange={onPanelChromeChange}
              onPanelChromeBatchChange={onPanelChromeBatchChange}
              onShelfPanel={onShelfPanel}
            />
          ))}
        </GridLayout>
      ) : null}
    </div>
  );
}
