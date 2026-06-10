import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

export function CombatPanelSettingsChip({
  active,
  disabled,
  onClick,
  children,
}: {
  active?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      className={cn(
        'combat-panel-settings-chip',
        active && 'combat-panel-settings-chip-active'
      )}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

export function CombatPanelSettingFieldHead({
  label,
  meta,
  onAuto,
  autoDisabled,
}: {
  label: string;
  meta?: string;
  onAuto?: () => void;
  autoDisabled?: boolean;
}) {
  return (
    <div className="combat-panel-setting-field-head">
      <div className="combat-panel-setting-field-title-row">
        <span className="combat-panel-chrome-label combat-panel-chrome-label-wide w-auto">
          {label}
        </span>
        {meta ? (
          <span className="combat-panel-setting-field-meta">{meta}</span>
        ) : null}
        {onAuto ? (
          <CombatPanelSettingsChip disabled={autoDisabled} onClick={onAuto}>
            Auto
          </CombatPanelSettingsChip>
        ) : null}
      </div>
    </div>
  );
}
