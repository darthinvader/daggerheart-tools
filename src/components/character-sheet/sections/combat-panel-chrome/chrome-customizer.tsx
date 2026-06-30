import { combatPanelSupportsItemColors } from '@/lib/character-sheet/combat-grid-layout';
import {
  type CombatGridChromeDefaults,
  type CombatGridPanelChromeEntry,
  type CombatPanelAccent,
} from '@/lib/character-sheet/combat-grid-prefs';

import { CombatPanelColorField } from './accent-picker';
import {
  CHROME_COLOR_FIELDS,
  type CombatPanelId,
  formatAccentLabel,
  resolveChromeFieldHex,
  resolveChromeFieldPreset,
} from './shared';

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
