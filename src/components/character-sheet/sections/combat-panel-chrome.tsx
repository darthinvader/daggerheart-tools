import {
  GalleryHorizontal,
  Layers,
  LayoutGrid,
  List,
  Minus,
  Palette,
  PanelTop,
  Pipette,
  Ruler,
  Sparkles,
} from 'lucide-react';
import { type ReactNode, useEffect, useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Slider } from '@/components/ui/slider';
import { SmartTooltip } from '@/components/ui/smart-tooltip';
import {
  COMBAT_PANEL_LABELS,
  type CombatPanelId,
  combatPanelSupportsItemColors,
  combatPanelSupportsListLayout,
} from '@/lib/character-sheet/combat-grid-layout';
import {
  COMBAT_PANEL_ACCENT_COLORS,
  COMBAT_PANEL_CONTENT_GAP_DEFAULT,
  COMBAT_PANEL_CONTENT_GAP_MAX,
  COMBAT_PANEL_FONT_SIZE_DEFAULT,
  COMBAT_PANEL_HEADER_FONT_SIZE_DEFAULT,
  COMBAT_PANEL_LAYER_MAX,
  COMBAT_PANEL_LAYER_MIN,
  COMBAT_PANEL_PADDING_DEFAULT,
  COMBAT_PANEL_PADDING_MAX,
  COMBAT_PANEL_SPACING_PRESETS,
  type CombatGridChromeDefaults,
  type CombatGridPanelChromeEntry,
  type CombatPanelAccent,
  CombatPanelAccentSchema,
  type CombatPanelListLayout,
  resolvePanelContentGapPx,
  resolvePanelFontSizePx,
  resolvePanelHeaderFontSizePx,
  resolvePanelPaddingPx,
} from '@/lib/character-sheet/combat-grid-prefs';
import { cn } from '@/lib/utils';
import { CombatFontSizeControl } from './combat-font-size-control';
import {
  CombatPanelSettingFieldHead,
  CombatPanelSettingsChip,
} from './combat-panel-settings-parts';

const ACCENT_OPTIONS = CombatPanelAccentSchema.options;

function formatAccentLabel(accent: CombatPanelAccent): string {
  return accent.charAt(0).toUpperCase() + accent.slice(1);
}

type ChromeColorKey =
  | 'accent'
  | 'border'
  | 'titleBg'
  | 'contentBg'
  | 'itemAccent'
  | 'itemBg';

type ChromeHexKey =
  | 'accentHex'
  | 'borderHex'
  | 'titleBgHex'
  | 'contentBgHex'
  | 'itemAccentHex'
  | 'itemBgHex';

const CHROME_COLOR_FIELDS: Array<{
  key: ChromeColorKey;
  hexKey: ChromeHexKey;
  label: string;
  hint: string;
  itemsOnly?: boolean;
}> = [
  {
    key: 'accent',
    hexKey: 'accentHex',
    label: 'Header stripe',
    hint: 'Thin colored bar on the left edge of the panel title',
  },
  {
    key: 'border',
    hexKey: 'borderHex',
    label: 'Panel outline',
    hint: 'Edge around the whole subsection card',
  },
  {
    key: 'titleBg',
    hexKey: 'titleBgHex',
    label: 'Title bar',
    hint: 'Background behind the panel name and controls',
  },
  {
    key: 'contentBg',
    hexKey: 'contentBgHex',
    label: 'Body area',
    hint: 'Background inside the panel below the title',
  },
  {
    key: 'itemAccent',
    hexKey: 'itemAccentHex',
    label: 'List stripe',
    hint: 'Left accent bar on each row or card. Set separately from the title bar — Default follows the header stripe.',
    itemsOnly: true,
  },
  {
    key: 'itemBg',
    hexKey: 'itemBgHex',
    label: 'List row fill',
    hint: 'Background fill behind each card, chip, or row in this panel',
    itemsOnly: true,
  },
];

interface CombatPanelAccentPickerProps {
  value: CombatPanelAccent;
  customHex?: string;
  onChange: (accent: CombatPanelAccent) => void;
  onCustomHexChange: (hex: string | undefined) => void;
  disabled?: boolean;
  label?: string;
}

export function CombatPanelAccentPicker({
  value,
  customHex,
  onChange,
  onCustomHexChange,
  disabled,
  label = 'Panel color',
}: CombatPanelAccentPickerProps) {
  const customActive = Boolean(customHex);

  return (
    <div className="combat-accent-picker" role="group" aria-label={label}>
      {ACCENT_OPTIONS.map(option => {
        const color = COMBAT_PANEL_ACCENT_COLORS[option];
        return (
          <SmartTooltip key={option} content={option}>
            <button
              type="button"
              disabled={disabled}
              className={cn(
                'combat-accent-swatch',
                !customActive &&
                  value === option &&
                  'combat-accent-swatch-active',
                option === 'default' && 'combat-accent-swatch-default'
              )}
              style={color ? { background: color } : undefined}
              aria-pressed={!customActive && value === option}
              onClick={() => {
                onCustomHexChange(undefined);
                onChange(option);
              }}
            />
          </SmartTooltip>
        );
      })}
      <SmartTooltip content="Pick your own color">
        <label
          className={cn(
            'combat-accent-custom',
            customActive && 'combat-accent-swatch-active'
          )}
          style={
            customActive && customHex
              ? { background: customHex, borderStyle: 'solid' }
              : undefined
          }
        >
          <Pipette className="combat-accent-custom-icon" aria-hidden />
          <input
            type="color"
            className="combat-accent-custom-input"
            disabled={disabled}
            value={customHex ?? '#8b5cf6'}
            aria-label={`${label} — custom color`}
            onChange={event => onCustomHexChange(event.target.value)}
          />
        </label>
      </SmartTooltip>
    </div>
  );
}

interface CombatPanelColorFieldProps {
  label: string;
  hint: string;
  preset: CombatPanelAccent;
  customHex?: string;
  meta?: string;
  hasOverride?: boolean;
  onAuto?: () => void;
  onPresetChange: (accent: CombatPanelAccent) => void;
  onCustomHexChange: (hex: string | undefined) => void;
  disabled?: boolean;
}

function CombatPanelColorField({
  label,
  hint,
  preset,
  customHex,
  meta,
  hasOverride,
  onAuto,
  onPresetChange,
  onCustomHexChange,
  disabled,
}: CombatPanelColorFieldProps) {
  return (
    <div className="combat-panel-color-field">
      <CombatPanelSettingFieldHead
        label={label}
        meta={meta}
        onAuto={onAuto}
        autoDisabled={disabled || !hasOverride}
      />
      <p className="combat-panel-color-hint">{hint}</p>
      <CombatPanelAccentPicker
        value={preset}
        customHex={customHex}
        onChange={onPresetChange}
        onCustomHexChange={onCustomHexChange}
        disabled={disabled}
        label={label}
      />
    </div>
  );
}

/** Sheet customizer — default colors for all combat subsections. */
export function CombatGridChromeDefaultsCustomizer({
  value,
  onChange,
  disabled,
}: {
  value: Partial<CombatGridChromeDefaults>;
  onChange: (patch: Partial<CombatGridChromeDefaults>) => void;
  disabled?: boolean;
}) {
  return (
    <div className="combat-panel-chrome-customizer">
      {CHROME_COLOR_FIELDS.map(field => (
        <CombatPanelColorField
          key={field.key}
          label={field.label}
          hint={field.hint}
          preset={value[field.key] ?? 'default'}
          customHex={value[field.hexKey]}
          disabled={disabled}
          onPresetChange={accent =>
            onChange({ [field.key]: accent, [field.hexKey]: undefined })
          }
          onCustomHexChange={hex => onChange({ [field.hexKey]: hex })}
        />
      ))}
    </div>
  );
}

interface CombatPanelChromeCustomizerProps {
  panelId: CombatPanelId;
  value: CombatGridPanelChromeEntry;
  chromeDefaults?: Partial<CombatGridChromeDefaults>;
  onChange: (patch: Partial<CombatGridPanelChromeEntry>) => void;
  disabled?: boolean;
}

function resolveChromeFieldPreset(
  field: ChromeColorKey,
  value: Partial<CombatGridPanelChromeEntry>,
  chromeDefaults?: Partial<CombatGridChromeDefaults>
): CombatPanelAccent {
  return (value[field] ??
    chromeDefaults?.[field] ??
    'default') as CombatPanelAccent;
}

function resolveChromeFieldHex(
  field: ChromeHexKey,
  value: Partial<CombatGridPanelChromeEntry>,
  chromeDefaults?: Partial<CombatGridChromeDefaults>
): string | undefined {
  return value[field] ?? chromeDefaults?.[field];
}

export function CombatPanelChromeCustomizer({
  panelId,
  value,
  chromeDefaults,
  onChange,
  disabled,
}: CombatPanelChromeCustomizerProps) {
  const showItems = combatPanelSupportsItemColors(panelId);

  return (
    <div className="combat-panel-chrome-customizer">
      {CHROME_COLOR_FIELDS.filter(field => !field.itemsOnly || showItems).map(
        field => {
          const hasOverride =
            value[field.key] !== undefined || value[field.hexKey] !== undefined;
          const sheetPreset = (chromeDefaults?.[field.key] ??
            'default') as CombatPanelAccent;
          const resolvedPreset = resolveChromeFieldPreset(
            field.key,
            value,
            chromeDefaults
          );
          const meta = hasOverride
            ? value[field.hexKey]
              ? 'Custom color'
              : formatAccentLabel(resolvedPreset)
            : `Sheet · ${formatAccentLabel(sheetPreset)}`;

          return (
            <CombatPanelColorField
              key={field.key}
              label={field.label}
              hint={field.hint}
              preset={resolvedPreset}
              customHex={resolveChromeFieldHex(
                field.hexKey,
                value,
                chromeDefaults
              )}
              meta={meta}
              hasOverride={hasOverride}
              disabled={disabled}
              onAuto={() =>
                onChange({ [field.key]: undefined, [field.hexKey]: undefined })
              }
              onPresetChange={accent =>
                onChange({ [field.key]: accent, [field.hexKey]: undefined })
              }
              onCustomHexChange={hex => onChange({ [field.hexKey]: hex })}
            />
          );
        }
      )}
    </div>
  );
}

const LIST_LAYOUT_OPTIONS: Array<{
  id: CombatPanelListLayout;
  label: string;
  hint: string;
  icon: typeof LayoutGrid;
}> = [
  {
    id: 'auto',
    label: 'Auto',
    hint: 'Responsive card grid (2×2, etc.)',
    icon: LayoutGrid,
  },
  {
    id: 'row',
    label: 'Row',
    hint: 'One horizontal strip — scroll sideways',
    icon: GalleryHorizontal,
  },
  {
    id: 'column',
    label: 'Column',
    hint: 'One vertical stack — scroll down',
    icon: List,
  },
];

interface CombatPanelListLayoutCustomizerProps {
  value: CombatGridPanelChromeEntry;
  onChange: (patch: Partial<CombatGridPanelChromeEntry>) => void;
  disabled?: boolean;
}

function CombatPanelListLayoutCustomizer({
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

function CombatPanelSpacingCustomizer({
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

function CombatPanelLayerControls({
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

function CombatPanelSettingsSection({
  icon: Icon,
  title,
  children,
}: {
  icon: typeof Palette;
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

interface CombatPanelHeaderSettingsProps {
  panelId: CombatPanelId;
  value: CombatGridPanelChromeEntry;
  chromeDefaults?: Partial<CombatGridChromeDefaults>;
  globalFontSizePx?: number;
  globalHeaderFontSizePx?: number;
  autoLayerZ?: number;
  inheritedPanelFusion?: boolean;
  onChange: (patch: Partial<CombatGridPanelChromeEntry>) => void;
  onLayerAdjust?: (direction: 'forward' | 'back') => void;
  disabled?: boolean;
}

/** Inline colors + spacing — opens from the panel header. */
export function CombatPanelHeaderSettings({
  panelId,
  value,
  chromeDefaults,
  globalFontSizePx = COMBAT_PANEL_FONT_SIZE_DEFAULT,
  globalHeaderFontSizePx = COMBAT_PANEL_HEADER_FONT_SIZE_DEFAULT,
  autoLayerZ = 1,
  inheritedPanelFusion = false,
  onChange,
  onLayerAdjust,
  disabled,
}: CombatPanelHeaderSettingsProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const panel = triggerRef.current?.closest('.combat-grid-panel');
    if (!panel) return;
    if (open) {
      panel.setAttribute('data-panel-chrome-pinned', '');
    } else {
      panel.removeAttribute('data-panel-chrome-pinned');
    }
    return () => {
      panel.removeAttribute('data-panel-chrome-pinned');
    };
  }, [open]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          ref={triggerRef}
          type="button"
          variant="ghost"
          size="icon"
          className="combat-grid-panel-settings size-5 shrink-0"
          disabled={disabled}
          aria-label={`Customize ${COMBAT_PANEL_LABELS[panelId]} panel`}
          title="Colors, spacing, and stack order for this panel"
          onPointerDown={event => event.stopPropagation()}
          onMouseDown={event => event.stopPropagation()}
          onClick={event => event.stopPropagation()}
        >
          <Palette className="size-3" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="combat-panel-settings-popover w-[min(100vw-1.5rem,20rem)] p-0"
        align="end"
        side="bottom"
        onOpenAutoFocus={event => event.preventDefault()}
        onPointerDown={event => event.stopPropagation()}
      >
        <div className="combat-panel-settings-intro">
          <p className="combat-panel-settings-intro-title">
            {COMBAT_PANEL_LABELS[panelId]}
          </p>
          <p className="combat-panel-settings-intro-hint">
            Tweak how this subsection looks. Changes save with your character.
          </p>
        </div>
        <div className="combat-panel-settings-body">
          <CombatPanelSettingsSection icon={PanelTop} title="Chrome">
            <CombatPanelFusionCustomizer
              value={value.fusion}
              inheritedFusion={inheritedPanelFusion}
              disabled={disabled}
              onChange={fusion => onChange({ fusion })}
            />
          </CombatPanelSettingsSection>
          <CombatPanelSettingsSection icon={Sparkles} title="Colors">
            <CombatPanelChromeCustomizer
              panelId={panelId}
              value={value}
              chromeDefaults={chromeDefaults}
              onChange={onChange}
              disabled={disabled}
            />
          </CombatPanelSettingsSection>
          <CombatPanelSettingsSection icon={Ruler} title="Spacing & text">
            <CombatPanelSpacingCustomizer
              panelId={panelId}
              value={value}
              globalFontSizePx={globalFontSizePx}
              globalHeaderFontSizePx={globalHeaderFontSizePx}
              onChange={onChange}
              disabled={disabled}
            />
          </CombatPanelSettingsSection>
          {combatPanelSupportsListLayout(panelId) ? (
            <CombatPanelSettingsSection icon={LayoutGrid} title="List layout">
              <CombatPanelListLayoutCustomizer
                value={value}
                onChange={onChange}
                disabled={disabled}
              />
            </CombatPanelSettingsSection>
          ) : null}
          <CombatPanelSettingsSection icon={Layers} title="Overlap">
            <CombatPanelLayerControls
              value={value}
              autoLayerZ={autoLayerZ}
              onChange={onChange}
              onLayerAdjust={onLayerAdjust}
              disabled={disabled}
            />
          </CombatPanelSettingsSection>
        </div>
      </PopoverContent>
    </Popover>
  );
}

interface CombatPanelShelfButtonProps {
  onShelf: () => void;
  disabled?: boolean;
}

export function CombatPanelShelfButton({
  onShelf,
  disabled,
}: CombatPanelShelfButtonProps) {
  return (
    <SmartTooltip content="Hide this panel — restore from the Shelved strip in the header">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="combat-grid-panel-shelf size-5 shrink-0"
        disabled={disabled}
        onPointerDown={event => event.stopPropagation()}
        onMouseDown={event => event.stopPropagation()}
        onClick={event => {
          event.stopPropagation();
          onShelf();
        }}
        aria-label="Hide panel"
      >
        <Minus className="size-3" />
      </Button>
    </SmartTooltip>
  );
}
