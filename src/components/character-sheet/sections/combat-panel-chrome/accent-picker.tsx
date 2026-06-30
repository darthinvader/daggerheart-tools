import { Pipette } from 'lucide-react';

import { SmartTooltip } from '@/components/ui/smart-tooltip';
import {
  COMBAT_PANEL_ACCENT_COLORS,
  type CombatPanelAccent,
} from '@/lib/character-sheet/combat-grid-prefs';
import { cn } from '@/lib/utils';

import { CombatPanelSettingFieldHead } from '../combat-panel-settings-parts';
import { ACCENT_OPTIONS } from './shared';

interface CombatPanelAccentPickerProps {
  value: CombatPanelAccent;
  customHex?: string;
  onChange: (accent: CombatPanelAccent) => void;
  onCustomHexChange: (hex: string | undefined) => void;
  disabled?: boolean;
  label?: string;
}

function CombatPanelAccentPicker({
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

export function CombatPanelColorField({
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
