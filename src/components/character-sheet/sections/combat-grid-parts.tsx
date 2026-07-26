import type { CSSProperties, ReactNode, Ref } from 'react';
import type { LayoutItem } from 'react-grid-layout';

import type {
  CombatGridChromeDefaults,
  CombatGridFontSizePx,
  CombatGridPanelChromeEntry,
  CombatPanelAccent,
} from '@/lib/character-sheet/combat-grid-prefs';
import {
  getPanelChromeColors,
  resolveEffectiveItemStripeColor,
  resolvePanelContentGapPx,
  resolvePanelFontSizePx,
  resolvePanelFusionMode,
  resolvePanelHeaderFontSizePx,
  resolvePanelLayerZ,
  resolvePanelPaddingPx,
} from '@/lib/character-sheet/combat-grid-prefs';
import { cn } from '@/lib/utils';

import { CombatCellShell } from './combat-cell-shell';
import { CombatGridPanel } from './combat-grid-panel';

type PanelChromeChange = (
  panelId: string,
  patch: Partial<CombatGridPanelChromeEntry>
) => void;

type PanelChromeBatchChange = (
  updates: Partial<Record<string, Partial<CombatGridPanelChromeEntry>>>
) => void;

function buildCombatPanelStyle(
  colors: ReturnType<typeof getPanelChromeColors>,
  itemStripeColor: string | undefined,
  paddingPx: number,
  panelFontPx: number,
  panelHeaderFontPx: number
): CSSProperties {
  return {
    ...(colors.accent ? { '--combat-panel-accent': colors.accent } : {}),
    ...(itemStripeColor
      ? { '--combat-panel-item-accent': itemStripeColor }
      : {}),
    ...(colors.border ? { '--combat-panel-border': colors.border } : {}),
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
    '--combat-panel-header-font-base': `${panelHeaderFontPx}px`,
  } as CSSProperties;
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

interface CombatGridCellProps {
  item: LayoutItem;
  panels: Record<string, ReactNode>;
  panelLabels?: Record<string, string>;
  panelHints?: Record<string, string>;
  panelAccents?: Partial<Record<string, CombatPanelAccent>>;
  panelChrome?: Partial<Record<string, CombatGridPanelChromeEntry>>;
  chromeDefaults?: Partial<CombatGridChromeDefaults>;
  fontSizePx: CombatGridFontSizePx;
  headerFontSizePx: CombatGridFontSizePx;
  globalPanelFusion: boolean;
  sectionPanelFusion?: boolean;
  layoutEditable: boolean;
  readOnly: boolean;
  stackRankById: Map<string, number>;
  autoLayerById: Map<string, number>;
  visibleLayout: LayoutItem[];
  storedById: Map<string, LayoutItem>;
  onPanelChromeChange?: PanelChromeChange;
  onPanelChromeBatchChange?: PanelChromeBatchChange;
  onShelfPanel?: (panelId: string) => void;
  /** Injected by react-grid-layout cloneElement — must reach the root node. */
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLDivElement>;
}

export function CombatGridCell({
  item,
  panels,
  panelLabels,
  panelHints,
  panelAccents,
  panelChrome,
  chromeDefaults,
  fontSizePx,
  headerFontSizePx,
  globalPanelFusion,
  sectionPanelFusion,
  layoutEditable,
  readOnly,
  stackRankById,
  autoLayerById,
  visibleLayout,
  storedById,
  onPanelChromeChange,
  onPanelChromeBatchChange,
  onShelfPanel,
  className,
  style,
  ref,
}: CombatGridCellProps) {
  const panelId = item.i;
  const colors = getPanelChromeColors(
    panelChrome,
    panelAccents,
    panelId,
    chromeDefaults
  );
  const chromeEntry = panelChrome?.[panelId];
  const paddingPx = resolvePanelPaddingPx(panelChrome, panelId);
  const contentGapPx = resolvePanelContentGapPx(panelChrome, panelId);
  const panelFontPx = resolvePanelFontSizePx(panelChrome, panelId, fontSizePx);
  const panelHeaderFontPx = resolvePanelHeaderFontSizePx(
    panelChrome,
    panelId,
    headerFontSizePx
  );
  const hasCustomFont = isFiniteNumber(chromeEntry?.fontSizePx);
  const hasCustomHeaderFont = isFiniteNumber(chromeEntry?.headerFontSizePx);
  const stackRank = stackRankById.get(item.i) ?? 0;
  const autoLayerZ = 2 + (visibleLayout.length - 1 - stackRank);
  const panelZIndex = resolvePanelLayerZ(panelChrome, panelId, autoLayerZ);
  const hasCustomLayer = isFiniteNumber(chromeEntry?.layerZ);
  const itemStripeColor = resolveEffectiveItemStripeColor(
    panelChrome,
    panelAccents,
    panelId,
    chromeDefaults
  );
  const panelFusion = resolvePanelFusionMode(
    globalPanelFusion,
    sectionPanelFusion,
    chromeEntry?.fusion
  );
  const panelStyle = buildCombatPanelStyle(
    colors,
    itemStripeColor,
    paddingPx,
    panelFontPx,
    panelHeaderFontPx
  );
  return (
    <div
      ref={ref}
      className={cn(
        'combat-grid-panel',
        panelFusion && 'combat-grid-panel-fusion',
        className
      )}
      data-panel-id={panelId}
      data-panel-fusion={panelFusion ? '' : undefined}
      data-custom-font={hasCustomFont ? '' : undefined}
      data-custom-header-font={hasCustomHeaderFont ? '' : undefined}
      style={{
        ...panelStyle,
        zIndex: panelZIndex,
        ...style,
      }}
    >
      <CombatGridPanel
        panelId={panelId}
        panelLabel={panelLabels?.[panelId] ?? panelId}
        panelHint={panelHints?.[panelId] ?? ''}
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
        fontSizePx={panelFontPx}
        headerFontSizePx={panelHeaderFontPx}
        globalPanelFusion={globalPanelFusion}
        sectionPanelFusion={sectionPanelFusion}
        body={
          <CombatCellShell
            gridW={storedById.get(panelId)?.w ?? item.w}
            gridH={storedById.get(panelId)?.h ?? item.h}
            contentGapPx={contentGapPx}
            fontSizePx={panelFontPx}
          >
            {panels[panelId]}
          </CombatCellShell>
        }
      />
    </div>
  );
}
