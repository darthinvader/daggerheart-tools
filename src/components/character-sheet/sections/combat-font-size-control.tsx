import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import {
  COMBAT_FONT_SIZE_PRESETS,
  COMBAT_PANEL_FONT_SIZE_DEFAULT,
  COMBAT_PANEL_FONT_SIZE_MAX,
  COMBAT_PANEL_FONT_SIZE_MIN,
} from '@/lib/character-sheet/combat-grid-prefs';

import {
  CombatPanelSettingFieldHead,
  CombatPanelSettingsChip,
} from './combat-panel-settings-parts';

export interface CombatFontSizeControlProps {
  label: string;
  hint?: string;
  value: number;
  /** Sheet default — shown in panel meta when not overridden */
  sheetValue?: number;
  customOverride?: boolean;
  onChange: (px: number) => void;
  onReset?: () => void;
  disabled?: boolean;
  ariaLabel: string;
  variant?: 'panel' | 'sheet';
}

/** Shared px font slider + presets for combat body/header text. */
export function CombatFontSizeControl({
  label,
  hint,
  value,
  sheetValue,
  customOverride = false,
  onChange,
  onReset,
  disabled,
  ariaLabel,
  variant = 'panel',
}: CombatFontSizeControlProps) {
  const meta =
    variant === 'panel' && onReset
      ? customOverride
        ? `${value}px`
        : `${sheetValue ?? value}px · sheet`
      : `${value}px`;

  if (variant === 'sheet') {
    return (
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-medium">{label}</span>
          <span className="text-muted-foreground text-xs tabular-nums">
            {value}px
          </span>
        </div>
        {hint ? <p className="text-muted-foreground text-xs">{hint}</p> : null}
        <Slider
          min={COMBAT_PANEL_FONT_SIZE_MIN}
          max={COMBAT_PANEL_FONT_SIZE_MAX}
          step={1}
          value={[value]}
          disabled={disabled}
          onValueChange={([next]) =>
            onChange(next ?? COMBAT_PANEL_FONT_SIZE_DEFAULT)
          }
          aria-label={ariaLabel}
        />
        <div className="flex flex-wrap gap-2">
          {COMBAT_FONT_SIZE_PRESETS.map(preset => (
            <Button
              key={preset.label}
              type="button"
              size="sm"
              variant={value === preset.px ? 'default' : 'outline'}
              disabled={disabled}
              onClick={() => onChange(preset.px)}
            >
              {preset.label}
            </Button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="combat-panel-setting-field">
      <CombatPanelSettingFieldHead
        label={label}
        meta={meta}
        onAuto={onReset}
        autoDisabled={disabled || !customOverride}
      />
      {hint ? <p className="combat-panel-color-hint">{hint}</p> : null}
      <Slider
        min={COMBAT_PANEL_FONT_SIZE_MIN}
        max={COMBAT_PANEL_FONT_SIZE_MAX}
        step={1}
        value={[value]}
        disabled={disabled}
        onValueChange={([next]) =>
          onChange(next ?? COMBAT_PANEL_FONT_SIZE_DEFAULT)
        }
        aria-label={ariaLabel}
      />
      <div className="combat-panel-settings-chip-row">
        {COMBAT_FONT_SIZE_PRESETS.map(preset => (
          <CombatPanelSettingsChip
            key={preset.label}
            active={value === preset.px}
            disabled={disabled}
            onClick={() => onChange(preset.px)}
          >
            {preset.label}
          </CombatPanelSettingsChip>
        ))}
      </div>
    </div>
  );
}
