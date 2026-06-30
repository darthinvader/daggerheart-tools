import { RotateCcw } from 'lucide-react';
import { useMemo } from 'react';

import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { SmartTooltip } from '@/components/ui/smart-tooltip';
import { Switch } from '@/components/ui/switch';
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
  COMBAT_GRID_GAP_PRESETS,
  COMBAT_GRID_INSET_MAX,
  COMBAT_GRID_INSET_MIN,
  COMBAT_GRID_PANEL_RADIUS_CONFIG,
  COMBAT_GRID_ULTRA_LABEL,
  COMBAT_PANEL_FONT_SIZE_MAX,
  COMBAT_PANEL_FONT_SIZE_MIN,
  type CombatGridChromeDefaults,
  type CombatGridPanelRadius,
} from '@/lib/character-sheet/combat-grid-prefs';
import {
  compactSectionGridLayout,
  defaultSectionGridLayout,
  getSectionGridConfig,
  getSectionGridPrefs,
  GRID_SECTION_IDS,
  type GridSectionId,
  normalizeSectionGridLayout,
  patchSectionGridPrefs,
  restoreSectionPanel,
  shelfSectionPanel,
} from '@/lib/character-sheet/section-grid';
import { CHARACTER_SECTIONS } from '@/lib/character-sheet/sections';
import type { QuickViewPreferences } from '@/lib/schemas/quick-view';
import { cn } from '@/lib/utils';

import { CombatFontSizeControl } from '../sections/combat-font-size-control';
import { CombatGridChromeDefaultsCustomizer } from '../sections/combat-panel-chrome/chrome-customizer';
import { CombatPanelFusionCustomizer } from '../sections/combat-panel-chrome/panel-settings-parts';

function gridSectionLabel(sectionId: GridSectionId): string {
  return (
    CHARACTER_SECTIONS.find(section => section.id === sectionId)?.label ??
    sectionId
  );
}

function SectionGridToggle({
  id,
  label,
  description,
  hint,
  checked,
  disabled,
  onChange,
}: {
  id: string;
  label: string;
  description?: string;
  hint?: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (v: boolean) => void;
}) {
  const labelEl = (
    <label htmlFor={id} className="text-sm font-medium">
      {label}
    </label>
  );

  return (
    <div className="sheet-combat-toggle flex items-center justify-between gap-3 rounded-lg border px-3 py-2.5">
      <div className="min-w-0 flex-1">
        {hint ? <SmartTooltip content={hint}>{labelEl}</SmartTooltip> : labelEl}
        {description ? (
          <p className="text-muted-foreground text-[10px] leading-snug">
            {description}
          </p>
        ) : null}
      </div>
      <Switch
        id={id}
        checked={checked}
        disabled={disabled}
        onCheckedChange={onChange}
      />
    </div>
  );
}

export interface SectionGridCustomizerProps {
  sectionId: GridSectionId;
  quickView: QuickViewPreferences;
  onQuickViewChange: (next: QuickViewPreferences) => void;
  readOnly?: boolean;
}

/** Reusable grid spacing, typography, chrome, and panel visibility for any sheet section. */
export function SectionGridCustomizer({
  sectionId,
  quickView,
  onQuickViewChange,
  readOnly = false,
}: SectionGridCustomizerProps) {
  const config = getSectionGridConfig(sectionId);
  const gridPrefs = useMemo(
    () => getSectionGridPrefs(quickView, sectionId),
    [quickView, sectionId]
  );
  const sectionLabel = gridSectionLabel(sectionId);

  const applyPatch = (patch: Parameters<typeof patchSectionGridPrefs>[2]) => {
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

  const setInset = (
    key: 'insetTopPx' | 'insetLeftPx' | 'insetRightPx',
    value: number
  ) => {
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

  return (
    <div className="space-y-4">
      <div className="border-primary/15 bg-primary/5 text-muted-foreground rounded-lg border px-3 py-2.5 text-xs leading-relaxed">
        <p className="text-foreground font-medium">{sectionLabel} layout</p>
        <p className="mt-1">
          Drag panels by the <strong className="font-medium">grip</strong> on
          each title bar. Resize from corner handles. Per-panel palette menus
          override these sheet-wide defaults.
        </p>
      </div>

      <div className="space-y-2">
        <SmartTooltip content="100-column × 100-row grid — column tiles scale with width, row tiles scale with height. Resizing the sidebar only changes horizontal tile size.">
          <p className="text-sm font-medium">Grid spacing & size</p>
        </SmartTooltip>
        <p className="text-muted-foreground text-xs">
          {COMBAT_GRID_ULTRA_LABEL} — gap between panels and default text size
          for the {sectionLabel} section.
        </p>
      </div>

      <div className="space-y-4">
        <p className="text-sm font-medium">Panel spacing</p>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-3">
            <label
              htmlFor={`${sectionId}-gap-x`}
              className="text-xs font-medium"
            >
              Horizontal (X)
            </label>
            <span className="text-muted-foreground text-xs tabular-nums">
              {gridPrefs.gapXPx}px
            </span>
          </div>
          <Slider
            id={`${sectionId}-gap-x`}
            min={COMBAT_GRID_GAP_MIN}
            max={COMBAT_GRID_GAP_MAX}
            step={1}
            value={[gridPrefs.gapXPx]}
            disabled={readOnly}
            onValueChange={([value]) => setGapXPx(value ?? 0)}
            aria-label="Horizontal panel spacing"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-3">
            <label
              htmlFor={`${sectionId}-gap-y`}
              className="text-xs font-medium"
            >
              Vertical (Y)
            </label>
            <span className="text-muted-foreground text-xs tabular-nums">
              {gridPrefs.gapYPx}px
            </span>
          </div>
          <Slider
            id={`${sectionId}-gap-y`}
            min={COMBAT_GRID_GAP_MIN}
            max={COMBAT_GRID_GAP_MAX}
            step={1}
            value={[gridPrefs.gapYPx]}
            disabled={readOnly}
            onValueChange={([value]) => setGapYPx(value ?? 0)}
            aria-label="Vertical panel spacing"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {COMBAT_GRID_GAP_PRESETS.map(preset => (
            <Button
              key={preset.label}
              type="button"
              size="sm"
              variant={
                gridPrefs.gapXPx === preset.px && gridPrefs.gapYPx === preset.px
                  ? 'default'
                  : 'outline'
              }
              disabled={readOnly}
              onClick={() => setGapBothPx(preset.px)}
            >
              {preset.label}
            </Button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <p className="text-sm font-medium">Grid margins</p>
        <p className="text-muted-foreground text-xs">
          Top, left, and right inset inside the grid area (0–32px).
        </p>

        {(
          [
            ['insetTopPx', 'Top', 'Top grid margin'],
            ['insetLeftPx', 'Left', 'Left grid margin'],
            ['insetRightPx', 'Right', 'Right grid margin'],
          ] as const
        ).map(([key, label, aria]) => (
          <div key={key} className="space-y-2">
            <div className="flex items-center justify-between gap-3">
              <label
                htmlFor={`${sectionId}-${key}`}
                className="text-xs font-medium"
              >
                {label}
              </label>
              <span className="text-muted-foreground text-xs tabular-nums">
                {gridPrefs[key]}px
              </span>
            </div>
            <Slider
              id={`${sectionId}-${key}`}
              min={COMBAT_GRID_INSET_MIN}
              max={COMBAT_GRID_INSET_MAX}
              step={1}
              value={[gridPrefs[key]]}
              disabled={readOnly}
              onValueChange={([value]) => setInset(key, value ?? 0)}
              aria-label={aria}
            />
          </div>
        ))}
      </div>

      <div className="space-y-3">
        <p className="text-sm font-medium">Subsection typography</p>
        <CombatFontSizeControl
          variant="sheet"
          label="Header text"
          hint="Panel title, layer badge, and header bar controls."
          value={gridPrefs.headerFontSizePx}
          onChange={setHeaderFontSizePx}
          disabled={readOnly}
          ariaLabel={`${sectionLabel} subsection header font size`}
        />
        <CombatFontSizeControl
          variant="sheet"
          label="Body text"
          hint="Cards, tiles, and list content inside panels."
          value={gridPrefs.fontSizePx}
          onChange={setFontSizePx}
          disabled={readOnly}
          ariaLabel={`${sectionLabel} subsection body font size`}
        />
      </div>

      <div className="space-y-2">
        <p className="text-sm font-medium">Panel corners</p>
        <div className="flex flex-wrap gap-2">
          {(
            Object.keys(
              COMBAT_GRID_PANEL_RADIUS_CONFIG
            ) as CombatGridPanelRadius[]
          ).map(key => (
            <Button
              key={key}
              type="button"
              size="sm"
              variant={gridPrefs.panelRadius === key ? 'default' : 'outline'}
              disabled={readOnly}
              onClick={() => applyPatch({ panelRadius: key })}
            >
              {COMBAT_GRID_PANEL_RADIUS_CONFIG[key].label}
            </Button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-sm font-medium">Default panel colors</p>
        <CombatGridChromeDefaultsCustomizer
          value={gridPrefs.chromeDefaults}
          disabled={readOnly}
          onChange={patchChromeDefaults}
        />
      </div>

      <div className="space-y-2">
        <p className="text-sm font-medium">Grid behavior</p>
        <div className="space-y-2">
          <SectionGridToggle
            id={`${sectionId}-grid-locked`}
            label="Lock layout"
            description="Disable drag and resize while at the table"
            checked={gridPrefs.locked}
            disabled={readOnly}
            onChange={locked => applyPatch({ locked })}
          />
          <SectionGridToggle
            id={`${sectionId}-grid-labels`}
            label="Show panel titles"
            description="Subsection names in each header bar"
            checked={gridPrefs.showLabels}
            disabled={readOnly}
            onChange={showLabels => applyPatch({ showLabels })}
          />
          <div className="rounded-lg border px-3 py-2.5">
            <CombatPanelFusionCustomizer
              value={gridPrefs.panelFusion}
              inheritedFusion={quickView.gridPanelFusion ?? false}
              disabled={readOnly}
              onChange={panelFusion => {
                if (panelFusion === undefined) {
                  applyPatch({ panelFusion: undefined });
                  return;
                }
                applyPatch({ panelFusion });
              }}
            />
          </div>
          <SectionGridToggle
            id={`${sectionId}-grid-scroll`}
            label="Scroll panel content"
            description="Let cramped panels scroll instead of clipping"
            checked={gridPrefs.panelScroll}
            disabled={readOnly}
            onChange={panelScroll => applyPatch({ panelScroll })}
          />
        </div>
        <div className="flex flex-wrap gap-2 pt-1">
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={readOnly}
            onClick={autoLayout}
          >
            Auto layout
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={readOnly}
            onClick={compactLayout}
          >
            Compact gaps
          </Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            disabled={readOnly}
            onClick={resetLayout}
          >
            <RotateCcw className="mr-1 size-3.5" />
            Reset layout
          </Button>
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-sm font-medium">Which panels show up?</p>
        <div className="space-y-2">
          {config.panelIds.map(panelId => {
            const shelved = gridPrefs.shelved.includes(panelId);
            return (
              <div
                key={panelId}
                className="sheet-combat-panel-row flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2"
              >
                <div className="min-w-0 flex-1">
                  <SmartTooltip content={config.hints[panelId] ?? ''}>
                    <p className="text-sm font-medium">
                      {config.labels[panelId] ?? panelId}
                    </p>
                  </SmartTooltip>
                  <p className="text-muted-foreground text-[10px]">
                    {shelved ? 'Shelved' : `On ${sectionLabel} grid`}
                  </p>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant={shelved ? 'secondary' : 'outline'}
                  disabled={readOnly}
                  onClick={() => setPanelShelved(panelId, !shelved)}
                >
                  {shelved ? 'Restore' : 'Shelf'}
                </Button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function SectionGridSectionPicker({
  value,
  onChange,
  className,
}: {
  value: GridSectionId;
  onChange: (id: GridSectionId) => void;
  className?: string;
}) {
  return (
    <div className={cn('space-y-2', className)}>
      <p className="text-sm font-medium">Section</p>
      <div className="flex flex-wrap gap-2">
        {GRID_SECTION_IDS.map(id => (
          <Button
            key={id}
            type="button"
            size="sm"
            variant={value === id ? 'default' : 'outline'}
            onClick={() => onChange(id)}
          >
            {gridSectionLabel(id)}
          </Button>
        ))}
      </div>
    </div>
  );
}
