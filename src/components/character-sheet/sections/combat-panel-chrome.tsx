import { Layers, Minus, Palette, Pipette, Ruler, Sparkles } from 'lucide-react';
import type { ReactNode } from 'react';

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
} from '@/lib/character-sheet/combat-grid-layout';
import {
  COMBAT_FONT_SIZE_PRESETS,
  COMBAT_PANEL_ACCENT_COLORS,
  COMBAT_PANEL_CONTENT_GAP_DEFAULT,
  COMBAT_PANEL_CONTENT_GAP_MAX,
  COMBAT_PANEL_FONT_SIZE_DEFAULT,
  COMBAT_PANEL_FONT_SIZE_MAX,
  COMBAT_PANEL_FONT_SIZE_MIN,
  COMBAT_PANEL_LAYER_MAX,
  COMBAT_PANEL_LAYER_MIN,
  COMBAT_PANEL_PADDING_DEFAULT,
  COMBAT_PANEL_PADDING_MAX,
  COMBAT_PANEL_SPACING_PRESETS,
  type CombatGridPanelChromeEntry,
  type CombatPanelAccent,
  CombatPanelAccentSchema,
  resolvePanelContentGapPx,
  resolvePanelFontSizePx,
  resolvePanelPaddingPx,
} from '@/lib/character-sheet/combat-grid-prefs';
import { cn } from '@/lib/utils';

const ACCENT_OPTIONS = CombatPanelAccentSchema.options;

type ChromeColorKey = 'accent' | 'border' | 'titleBg' | 'contentBg' | 'itemBg';

type ChromeHexKey =
  | 'accentHex'
  | 'borderHex'
  | 'titleBgHex'
  | 'contentBgHex'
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
    key: 'itemBg',
    hexKey: 'itemBgHex',
    label: 'List rows',
    hint: 'Background on individual cards, chips, and rows in this panel',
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
  onPresetChange: (accent: CombatPanelAccent) => void;
  onCustomHexChange: (hex: string | undefined) => void;
  disabled?: boolean;
}

function CombatPanelColorField({
  label,
  hint,
  preset,
  customHex,
  onPresetChange,
  onCustomHexChange,
  disabled,
}: CombatPanelColorFieldProps) {
  return (
    <div className="combat-panel-color-field">
      <div className="combat-panel-color-field-head">
        <span className="combat-panel-chrome-label combat-panel-chrome-label-wide">
          {label}
        </span>
        <p className="combat-panel-color-hint">{hint}</p>
      </div>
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

interface CombatPanelChromeCustomizerProps {
  panelId: CombatPanelId;
  value: CombatGridPanelChromeEntry;
  onChange: (patch: Partial<CombatGridPanelChromeEntry>) => void;
  disabled?: boolean;
}

export function CombatPanelChromeCustomizer({
  panelId,
  value,
  onChange,
  disabled,
}: CombatPanelChromeCustomizerProps) {
  const showItems = combatPanelSupportsItemColors(panelId);

  return (
    <div className="combat-panel-chrome-customizer">
      {CHROME_COLOR_FIELDS.filter(field => !field.itemsOnly || showItems).map(
        field => (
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
        )
      )}
    </div>
  );
}

interface CombatPanelSpacingCustomizerProps {
  panelId: CombatPanelId;
  value: CombatGridPanelChromeEntry;
  globalFontSizePx: number;
  onChange: (patch: Partial<CombatGridPanelChromeEntry>) => void;
  disabled?: boolean;
}

function CombatPanelSpacingCustomizer({
  panelId,
  value,
  globalFontSizePx,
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
  const hasCustomFont = typeof value.fontSizePx === 'number';

  return (
    <div className="combat-panel-spacing-customizer space-y-3">
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="combat-panel-chrome-label combat-panel-chrome-label-wide w-auto">
            Text size
          </span>
          <span className="text-muted-foreground text-[10px] tabular-nums">
            {fontSizePx}px
            {!hasCustomFont ? ' (sheet default)' : ''}
          </span>
        </div>
        <p className="combat-panel-color-hint">
          How large text appears inside this panel only.
        </p>
        <Slider
          min={COMBAT_PANEL_FONT_SIZE_MIN}
          max={COMBAT_PANEL_FONT_SIZE_MAX}
          step={1}
          value={[fontSizePx]}
          disabled={disabled}
          onValueChange={([next]) =>
            onChange({ fontSizePx: next ?? COMBAT_PANEL_FONT_SIZE_DEFAULT })
          }
          aria-label="Panel font size"
        />
        <div className="flex flex-wrap gap-1.5">
          {COMBAT_FONT_SIZE_PRESETS.map(preset => (
            <Button
              key={preset.label}
              type="button"
              size="sm"
              variant={fontSizePx === preset.px ? 'default' : 'outline'}
              className="h-6 px-2 text-[10px]"
              disabled={disabled}
              onClick={() => onChange({ fontSizePx: preset.px })}
            >
              {preset.label}
            </Button>
          ))}
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="h-6 px-2 text-[10px]"
            disabled={disabled || !hasCustomFont}
            onClick={() => onChange({ fontSizePx: undefined })}
          >
            Match sheet
          </Button>
        </div>
      </div>
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="combat-panel-chrome-label combat-panel-chrome-label-wide w-auto">
            Inner padding
          </span>
          <span className="text-muted-foreground text-[10px] tabular-nums">
            {paddingPx}px
          </span>
        </div>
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
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="combat-panel-chrome-label combat-panel-chrome-label-wide w-auto">
            Item spacing
          </span>
          <span className="text-muted-foreground text-[10px] tabular-nums">
            {contentGapPx}px
          </span>
        </div>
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
      </div>
      <div className="flex flex-wrap gap-1.5">
        {COMBAT_PANEL_SPACING_PRESETS.map(preset => (
          <Button
            key={preset.label}
            type="button"
            size="sm"
            variant={
              paddingPx === preset.paddingPx &&
              contentGapPx === preset.contentGapPx
                ? 'default'
                : 'outline'
            }
            className="h-6 px-2 text-[10px]"
            disabled={disabled}
            onClick={() =>
              onChange({
                paddingPx: preset.paddingPx,
                contentGapPx: preset.contentGapPx,
              })
            }
          >
            {preset.label}
          </Button>
        ))}
        <Button
          type="button"
          size="sm"
          variant="ghost"
          className="h-6 px-2 text-[10px]"
          disabled={disabled}
          onClick={() =>
            onChange({
              paddingPx: COMBAT_PANEL_PADDING_DEFAULT,
              contentGapPx: COMBAT_PANEL_CONTENT_GAP_DEFAULT,
            })
          }
        >
          Reset spacing
        </Button>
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
    <div className="combat-panel-layer-controls space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="combat-panel-chrome-label combat-panel-chrome-label-wide w-auto">
          Stack order
        </span>
        <span className="text-muted-foreground text-[10px] tabular-nums">
          Layer {current}
          {!hasCustom ? ' (auto)' : ''}
        </span>
      </div>
      <p className="combat-panel-color-hint">
        When panels overlap, higher layers sit on top. Hover the grip on the
        title bar to swap with a panel one layer away.
      </p>
      <div className="flex flex-wrap gap-1.5">
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="h-6 px-2 text-[10px]"
          disabled={disabled}
          onClick={sendBack}
        >
          Send back
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="h-6 px-2 text-[10px]"
          disabled={disabled}
          onClick={bringForward}
        >
          Bring forward
        </Button>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          className="h-6 px-2 text-[10px]"
          disabled={disabled || !hasCustom}
          onClick={() => onChange({ layerZ: undefined })}
        >
          Auto
        </Button>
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
  globalFontSizePx?: number;
  autoLayerZ?: number;
  onChange: (patch: Partial<CombatGridPanelChromeEntry>) => void;
  onLayerAdjust?: (direction: 'forward' | 'back') => void;
  disabled?: boolean;
}

/** Inline colors + spacing — opens from the panel header. */
export function CombatPanelHeaderSettings({
  panelId,
  value,
  globalFontSizePx = COMBAT_PANEL_FONT_SIZE_DEFAULT,
  autoLayerZ = 1,
  onChange,
  onLayerAdjust,
  disabled,
}: CombatPanelHeaderSettingsProps) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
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
          <CombatPanelSettingsSection icon={Sparkles} title="Colors">
            <CombatPanelChromeCustomizer
              panelId={panelId}
              value={value}
              onChange={onChange}
              disabled={disabled}
            />
          </CombatPanelSettingsSection>
          <CombatPanelSettingsSection icon={Ruler} title="Spacing & text">
            <CombatPanelSpacingCustomizer
              panelId={panelId}
              value={value}
              globalFontSizePx={globalFontSizePx}
              onChange={onChange}
              disabled={disabled}
            />
          </CombatPanelSettingsSection>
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
