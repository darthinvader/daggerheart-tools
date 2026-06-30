import type { LucideIcon } from 'lucide-react';
import { type ReactNode } from 'react';

import { Slider } from '@/components/ui/slider';
import type { CombatPanelId } from '@/lib/character-sheet/combat-grid-layout';
import {
  COMBAT_PANEL_CONTENT_GAP_DEFAULT,
  COMBAT_PANEL_CONTENT_GAP_MAX,
  COMBAT_PANEL_LAYER_MAX,
  COMBAT_PANEL_LAYER_MIN,
  COMBAT_PANEL_PADDING_DEFAULT,
  COMBAT_PANEL_PADDING_MAX,
  COMBAT_PANEL_SPACING_PRESETS,
  type CombatGridPanelChromeEntry,
  resolvePanelContentGapPx,
  resolvePanelFontSizePx,
  resolvePanelHeaderFontSizePx,
  resolvePanelPaddingPx,
} from '@/lib/character-sheet/combat-grid-prefs';

import { CombatFontSizeControl } from '../combat-font-size-control';
import {
  CombatPanelSettingFieldHead,
  CombatPanelSettingsChip,
} from '../combat-panel-settings-parts';
import { LIST_LAYOUT_OPTIONS } from './shared';

export function CombatPanelFusionCustomizer({
  value,
  inheritedFusion,
  onChange,
  disabled,
}: {
  value?: boolean;
  inheritedFusion: boolean;
  onChange: (fusion: boolean | undefined) => void;
  disabled?: boolean;
}) {
  const mode = value === undefined ? 'default' : value ? 'fused' : 'framed';
  const effective = value ?? inheritedFusion;

  return (
    <div className="space-y-2">
      <CombatPanelSettingFieldHead
        label="Panel chrome"
        meta={
          mode === 'default'
            ? `Default · ${effective ? 'fused' : 'framed'}`
            : mode === 'fused'
              ? 'Fused'
              : 'Framed'
        }
        onAuto={mode !== 'default' ? () => onChange(undefined) : undefined}
        autoDisabled={disabled}
      />
      <p className="combat-panel-color-hint">
        Fused panels hide borders and headers until you hover — content blends
        into the grid.
      </p>
      <div className="combat-panel-settings-chip-row">
        <CombatPanelSettingsChip
          active={mode === 'default'}
          disabled={disabled}
          onClick={() => onChange(undefined)}
        >
          Default
        </CombatPanelSettingsChip>
        <CombatPanelSettingsChip
          active={mode === 'fused'}
          disabled={disabled}
          onClick={() => onChange(true)}
        >
          Fused
        </CombatPanelSettingsChip>
        <CombatPanelSettingsChip
          active={mode === 'framed'}
          disabled={disabled}
          onClick={() => onChange(false)}
        >
          Framed
        </CombatPanelSettingsChip>
      </div>
    </div>
  );
}

interface CombatPanelListLayoutCustomizerProps {
  value: CombatGridPanelChromeEntry;
  onChange: (patch: Partial<CombatGridPanelChromeEntry>) => void;
  disabled?: boolean;
}

export function CombatPanelListLayoutCustomizer({
  value,
  onChange,
  disabled,
}: CombatPanelListLayoutCustomizerProps) {
  const current = value.listLayout ?? 'auto';
  const hasCustom = value.listLayout !== undefined;
  const activeMeta =
    LIST_LAYOUT_OPTIONS.find(option => option.id === current)?.label ?? 'Auto';

  return (
    <div className="combat-panel-setting-field">
      <CombatPanelSettingFieldHead
        label="List layout"
        meta={hasCustom ? activeMeta : `${activeMeta} · default`}
        onAuto={() => onChange({ listLayout: undefined })}
        autoDisabled={disabled || !hasCustom}
      />
      <p className="combat-panel-color-hint">
        How list items arrange inside this panel. Auto fills a grid; row and
        column stay a single line or stack.
      </p>
      <div className="combat-panel-settings-chip-row">
        {LIST_LAYOUT_OPTIONS.map(option => {
          const Icon = option.icon;
          return (
            <CombatPanelSettingsChip
              key={option.id}
              active={current === option.id}
              disabled={disabled}
              onClick={() =>
                onChange({
                  listLayout: option.id === 'auto' ? undefined : option.id,
                })
              }
            >
              <Icon className="size-3 shrink-0" aria-hidden />
              {option.label}
            </CombatPanelSettingsChip>
          );
        })}
      </div>
    </div>
  );
}

interface CombatPanelSpacingCustomizerProps {
  panelId: CombatPanelId;
  value: CombatGridPanelChromeEntry;
  globalFontSizePx: number;
  globalHeaderFontSizePx: number;
  onChange: (patch: Partial<CombatGridPanelChromeEntry>) => void;
  disabled?: boolean;
}

export function CombatPanelSpacingCustomizer({
  panelId,
  value,
  globalFontSizePx,
  globalHeaderFontSizePx,
  onChange,
  disabled,
}: CombatPanelSpacingCustomizerProps) {
  const chromeMap = { [panelId]: value };
  const paddingPx = resolvePanelPaddingPx(chromeMap, panelId);
  const contentGapPx = resolvePanelContentGapPx(chromeMap, panelId);
  const fontSizePx = resolvePanelFontSizePx(
    chromeMap,
    panelId,
    globalFontSizePx
  );
  const headerFontSizePx = resolvePanelHeaderFontSizePx(
    chromeMap,
    panelId,
    globalHeaderFontSizePx
  );
  const hasCustomFont = typeof value.fontSizePx === 'number';
  const hasCustomHeaderFont = typeof value.headerFontSizePx === 'number';
  const hasCustomPadding = typeof value.paddingPx === 'number';
  const hasCustomGap = typeof value.contentGapPx === 'number';
  const sheetPaddingPx = COMBAT_PANEL_PADDING_DEFAULT;
  const sheetGapPx = COMBAT_PANEL_CONTENT_GAP_DEFAULT;

  return (
    <div className="combat-panel-spacing-customizer">
      <CombatFontSizeControl
        label="Header text"
        hint="Title bar label, layer badge, and header controls."
        value={headerFontSizePx}
        sheetValue={globalHeaderFontSizePx}
        customOverride={hasCustomHeaderFont}
        onChange={px => onChange({ headerFontSizePx: px })}
        onReset={() => onChange({ headerFontSizePx: undefined })}
        disabled={disabled}
        ariaLabel="Panel header font size"
      />
      <CombatFontSizeControl
        label="Body text"
        hint="Text inside cards, tiles, and lists in this panel."
        value={fontSizePx}
        sheetValue={globalFontSizePx}
        customOverride={hasCustomFont}
        onChange={px => onChange({ fontSizePx: px })}
        onReset={() => onChange({ fontSizePx: undefined })}
        disabled={disabled}
        ariaLabel="Panel body font size"
      />
      <div className="combat-panel-setting-field">
        <CombatPanelSettingFieldHead
          label="Inner padding"
          meta={
            hasCustomPadding ? `${paddingPx}px` : `${sheetPaddingPx}px · sheet`
          }
          onAuto={() => onChange({ paddingPx: undefined })}
          autoDisabled={disabled || !hasCustomPadding}
        />
        <p className="combat-panel-color-hint">
          Space between the panel edge and its content.
        </p>
        <Slider
          min={0}
          max={COMBAT_PANEL_PADDING_MAX}
          step={1}
          value={[paddingPx]}
          disabled={disabled}
          onValueChange={([next]) => onChange({ paddingPx: next ?? 0 })}
          aria-label="Panel inset padding"
        />
      </div>
      <div className="combat-panel-setting-field">
        <CombatPanelSettingFieldHead
          label="Item spacing"
          meta={hasCustomGap ? `${contentGapPx}px` : `${sheetGapPx}px · sheet`}
          onAuto={() =>
            onChange({ paddingPx: undefined, contentGapPx: undefined })
          }
          autoDisabled={disabled || (!hasCustomPadding && !hasCustomGap)}
        />
        <p className="combat-panel-color-hint">
          Gap between rows, chips, or tiles inside the panel.
        </p>
        <Slider
          min={0}
          max={COMBAT_PANEL_CONTENT_GAP_MAX}
          step={1}
          value={[contentGapPx]}
          disabled={disabled}
          onValueChange={([next]) => onChange({ contentGapPx: next ?? 0 })}
          aria-label="Panel content gap"
        />
        <div className="combat-panel-settings-chip-row">
          {COMBAT_PANEL_SPACING_PRESETS.map(preset => (
            <CombatPanelSettingsChip
              key={preset.label}
              active={
                paddingPx === preset.paddingPx &&
                contentGapPx === preset.contentGapPx
              }
              disabled={disabled}
              onClick={() =>
                onChange({
                  paddingPx: preset.paddingPx,
                  contentGapPx: preset.contentGapPx,
                })
              }
            >
              {preset.label}
            </CombatPanelSettingsChip>
          ))}
        </div>
      </div>
    </div>
  );
}

interface CombatPanelLayerControlsProps {
  value: CombatGridPanelChromeEntry;
  autoLayerZ: number;
  onChange: (patch: Partial<CombatGridPanelChromeEntry>) => void;
  onLayerAdjust?: (direction: 'forward' | 'back') => void;
  disabled?: boolean;
}

export function CombatPanelLayerControls({
  value,
  autoLayerZ,
  onChange,
  onLayerAdjust,
  disabled,
}: CombatPanelLayerControlsProps) {
  const hasCustom = typeof value.layerZ === 'number';
  const current = hasCustom ? value.layerZ! : autoLayerZ;

  const sendBack = () => {
    if (onLayerAdjust) {
      onLayerAdjust('back');
      return;
    }
    onChange({ layerZ: Math.max(COMBAT_PANEL_LAYER_MIN, current - 1) });
  };

  const bringForward = () => {
    if (onLayerAdjust) {
      onLayerAdjust('forward');
      return;
    }
    onChange({ layerZ: Math.min(COMBAT_PANEL_LAYER_MAX, current + 1) });
  };

  return (
    <div className="combat-panel-layer-controls">
      <CombatPanelSettingFieldHead
        label="Stack order"
        meta={hasCustom ? `Layer ${current}` : `Layer ${current} · auto`}
        onAuto={() => onChange({ layerZ: undefined })}
        autoDisabled={disabled || !hasCustom}
      />
      <p className="combat-panel-color-hint">
        When panels overlap, higher layers sit on top. Hover the grip on the
        title bar to swap with a panel one layer away.
      </p>
      <div className="combat-panel-settings-chip-row">
        <CombatPanelSettingsChip disabled={disabled} onClick={sendBack}>
          Back
        </CombatPanelSettingsChip>
        <CombatPanelSettingsChip disabled={disabled} onClick={bringForward}>
          Forward
        </CombatPanelSettingsChip>
      </div>
    </div>
  );
}

export function CombatPanelSettingsSection({
  icon: Icon,
  title,
  children,
}: {
  icon: LucideIcon;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="combat-panel-settings-section">
      <h4 className="combat-panel-settings-section-title">
        <Icon className="size-3.5 shrink-0 opacity-70" aria-hidden />
        {title}
      </h4>
      {children}
    </section>
  );
}
