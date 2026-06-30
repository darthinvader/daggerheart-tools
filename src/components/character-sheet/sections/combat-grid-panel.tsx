import { GripHorizontal } from 'lucide-react';
import { type ReactNode, useCallback } from 'react';
import type { LayoutItem } from 'react-grid-layout';
import { SmartTooltip } from '@/components/ui/smart-tooltip';
import {
  computeLayerAdjust,
  findAdjacentOverlapSwap,
} from '@/lib/character-sheet/combat-grid-layers';
import type { CombatPanelId } from '@/lib/character-sheet/combat-grid-layout';
import {
  type CombatGridChromeDefaults,
  type CombatGridPanelChromeEntry,
  resolvePanelFusionMode,
} from '@/lib/character-sheet/combat-grid-prefs';

import { CombatPanelScope } from './combat-item-collapse-context';
import { useIsCombatItemDragging } from './combat-item-reorder-chrome';
import { CombatPanelHeaderSettings } from './combat-panel-chrome/header-settings';
import { CombatPanelShelfButton } from './combat-panel-chrome/shelf-button';
import { CombatPanelHeaderClosedBar } from './combat-panel-header-closed-bar';

export interface CombatGridPanelProps {
  panelId: string;
  panelLabel: string;
  panelHint: string;
  panelZIndex: number;
  hasCustomLayer: boolean;
  autoLayerZ: number;
  layoutEditable: boolean;
  readOnly: boolean;
  chromeEntry?: CombatGridPanelChromeEntry;
  chromeDefaults?: Partial<CombatGridChromeDefaults>;
  visibleLayout: readonly LayoutItem[];
  autoLayerById: ReadonlyMap<string, number>;
  panelChrome?: Partial<Record<string, CombatGridPanelChromeEntry>>;
  onPanelChromeChange?: (
    panelId: string,
    patch: Partial<CombatGridPanelChromeEntry>
  ) => void;
  onPanelChromeBatchChange?: (
    updates: Partial<Record<string, Partial<CombatGridPanelChromeEntry>>>
  ) => void;
  onShelfPanel?: (panelId: string) => void;
  fontSizePx: number;
  headerFontSizePx: number;
  globalPanelFusion?: boolean;
  sectionPanelFusion?: boolean;
  body: ReactNode;
}

/** Panel chrome + body — must live inside a native grid child div (see combat-grid.tsx). */
export function CombatGridPanel({
  panelId,
  panelLabel,
  panelHint,
  panelZIndex,
  hasCustomLayer,
  autoLayerZ,
  layoutEditable,
  readOnly,
  chromeEntry,
  chromeDefaults,
  visibleLayout,
  autoLayerById,
  panelChrome,
  onPanelChromeChange,
  onPanelChromeBatchChange,
  onShelfPanel,
  fontSizePx,
  headerFontSizePx,
  globalPanelFusion = false,
  sectionPanelFusion,
  body,
}: CombatGridPanelProps) {
  const itemDragging = useIsCombatItemDragging();
  const inheritedPanelFusion = resolvePanelFusionMode(
    globalPanelFusion,
    sectionPanelFusion
  );

  const applyLayerUpdates = useCallback(
    (
      updates: Partial<
        Record<CombatPanelId, Partial<CombatGridPanelChromeEntry>>
      >
    ) => {
      if (onPanelChromeBatchChange) {
        onPanelChromeBatchChange(updates);
        return;
      }
      for (const [id, patch] of Object.entries(updates) as Array<
        [string, Partial<CombatGridPanelChromeEntry>]
      >) {
        onPanelChromeChange?.(id, patch);
      }
    },
    [onPanelChromeBatchChange, onPanelChromeChange]
  );

  const handleLayerAdjust = useCallback(
    (direction: 'forward' | 'back') => {
      const result = computeLayerAdjust(
        panelId,
        direction,
        visibleLayout,
        panelChrome,
        autoLayerById
      );
      if (!result) return;

      if (result.kind === 'swap') {
        applyLayerUpdates({
          [result.a]: { layerZ: result.layerA },
          [result.b]: { layerZ: result.layerB },
        });
        return;
      }

      onPanelChromeChange?.(panelId, { layerZ: result.layerZ });
    },
    [
      applyLayerUpdates,
      autoLayerById,
      onPanelChromeChange,
      panelChrome,
      panelId,
      visibleLayout,
    ]
  );

  const handleDragZonePointerEnter = useCallback(() => {
    if (itemDragging) return;
    const swap = findAdjacentOverlapSwap(
      panelId,
      visibleLayout,
      panelChrome,
      autoLayerById
    );
    if (!swap) return;

    applyLayerUpdates({
      [swap.a]: { layerZ: swap.layerA },
      [swap.b]: { layerZ: swap.layerB },
    });
  }, [
    applyLayerUpdates,
    autoLayerById,
    itemDragging,
    panelChrome,
    panelId,
    visibleLayout,
  ]);

  return (
    <CombatPanelScope
      panelId={panelId as CombatPanelId}
      listLayout={chromeEntry?.listLayout ?? 'auto'}
    >
      <div
        className="combat-grid-panel-header"
        title={layoutEditable ? 'Drag to move' : panelLabel}
      >
        <div
          className="combat-grid-panel-drag-zone"
          title={layoutEditable ? 'Drag to move' : undefined}
          onPointerEnter={handleDragZonePointerEnter}
        >
          <SmartTooltip
            content={
              layoutEditable
                ? 'Drag to reposition — hover grip to swap stack with a panel one layer away'
                : panelHint
            }
          >
            <span className="inline-flex shrink-0">
              <GripHorizontal className="combat-grid-panel-grip" aria-hidden />
            </span>
          </SmartTooltip>
          <SmartTooltip content={panelHint}>
            <span className="combat-grid-panel-label">{panelLabel}</span>
          </SmartTooltip>
        </div>
        <CombatPanelHeaderClosedBar />
        <SmartTooltip
          content={
            hasCustomLayer
              ? `Stack layer ${panelZIndex} (custom) — higher draws on top when overlapping`
              : `Stack layer ${panelZIndex} (auto) — hover grip to swap with a panel one layer away`
          }
        >
          <span
            className="combat-grid-panel-layer"
            data-custom-layer={hasCustomLayer ? '' : undefined}
          >
            L{panelZIndex}
          </span>
        </SmartTooltip>
        {!readOnly || onShelfPanel ? (
          <div className="combat-grid-panel-header-actions">
            {!readOnly && onPanelChromeChange ? (
              <CombatPanelHeaderSettings
                panelId={panelId as CombatPanelId}
                globalFontSizePx={fontSizePx}
                globalHeaderFontSizePx={headerFontSizePx}
                autoLayerZ={autoLayerZ}
                value={chromeEntry ?? {}}
                chromeDefaults={chromeDefaults}
                inheritedPanelFusion={inheritedPanelFusion}
                onChange={patch => onPanelChromeChange(panelId, patch)}
                onLayerAdjust={handleLayerAdjust}
              />
            ) : null}
            {onShelfPanel ? (
              <CombatPanelShelfButton onShelf={() => onShelfPanel(panelId)} />
            ) : null}
          </div>
        ) : null}
      </div>
      <div className="combat-grid-panel-body">{body}</div>
    </CombatPanelScope>
  );
}
