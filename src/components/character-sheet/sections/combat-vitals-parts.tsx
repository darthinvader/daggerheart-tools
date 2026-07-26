import { type LucideIcon, Minus, Plus } from 'lucide-react';

import { cn } from '@/lib/utils';

export type VitalTone = 'hp' | 'armor' | 'stress' | 'hope';

export interface VitalFlags {
  isCriticalHp: boolean;
  isStressMaxed: boolean;
  isHopeMaxed: boolean;
  isArmorBroken: boolean;
  isLow: boolean;
}

export function resolveVitalFlags(
  tone: VitalTone,
  current: number,
  max: number
): VitalFlags {
  const isCriticalHp = tone === 'hp' && current === 1 && max > 0;
  const isStressMaxed = tone === 'stress' && max > 0 && current >= max;
  const isHopeMaxed = tone === 'hope' && max > 0 && current >= max;
  const isArmorBroken = tone === 'armor' && max > 0 && current === 0;
  const isLow =
    max > 0 && current <= Math.ceil(max * 0.25) && current > 0 && !isCriticalHp;
  return { isCriticalHp, isStressMaxed, isHopeMaxed, isArmorBroken, isLow };
}

function CombatVitalStep({
  direction,
  label,
  disabled,
  onClick,
}: {
  direction: 'up' | 'down';
  label: string;
  disabled?: boolean;
  onClick: () => void;
}) {
  const StepIcon = direction === 'up' ? Plus : Minus;
  return (
    <button
      type="button"
      className="combat-vital-row-step"
      disabled={disabled}
      aria-label={label}
      onClick={onClick}
    >
      <StepIcon className="combat-vital-row-step-icon" aria-hidden />
    </button>
  );
}

interface CombatVitalIdentityProps {
  icon: LucideIcon;
  iconClassName?: string;
  current: number;
  max: number;
  flags: VitalFlags;
}

export function CombatVitalIdentity({
  icon: Icon,
  iconClassName,
  current,
  max,
  flags,
}: CombatVitalIdentityProps) {
  const { isCriticalHp, isStressMaxed, isHopeMaxed, isArmorBroken, isLow } =
    flags;
  return (
    <div
      className={cn(
        'combat-vital-row-identity',
        isArmorBroken && 'combat-vital-row-identity-armor-broken'
      )}
    >
      <Icon
        className={cn(
          'combat-vital-row-icon',
          iconClassName,
          isStressMaxed && 'combat-vital-row-icon-stress-maxed',
          isHopeMaxed && 'combat-vital-row-icon-hope-maxed',
          isArmorBroken && 'combat-vital-row-icon-armor-broken',
          isLow && 'animate-pulse'
        )}
        aria-hidden
      />
      <span
        className={cn(
          'combat-vital-row-reading',
          isCriticalHp && 'combat-vital-row-reading-hp-critical',
          isHopeMaxed && 'combat-vital-row-reading-hope-maxed',
          isArmorBroken && 'combat-vital-row-reading-armor-broken'
        )}
      >
        {current}
        <span className="combat-vital-row-max">/{max}</span>
      </span>
    </div>
  );
}

interface CombatVitalMeterProps {
  label: string;
  current: number;
  max: number;
  tone: VitalTone;
  fillClassName?: string;
  flags: VitalFlags;
  onChange?: (value: number) => void;
}

export function CombatVitalMeter({
  label,
  current,
  max,
  tone,
  fillClassName,
  flags,
  onChange,
}: CombatVitalMeterProps) {
  const { isCriticalHp, isStressMaxed, isHopeMaxed, isArmorBroken, isLow } =
    flags;
  const percent = max > 0 ? Math.min((current / max) * 100, 100) : 0;
  return (
    <div
      className={cn(
        'combat-vital-row-meter',
        !onChange && 'combat-vital-row-meter-readonly'
      )}
    >
      <div className="combat-vital-row-bar-track">
        <div
          className={cn(
            'combat-vital-row-bar',
            isCriticalHp && 'combat-vital-row-bar-hp-critical',
            isStressMaxed && 'combat-vital-row-bar-stress-maxed',
            isHopeMaxed && 'combat-vital-row-bar-hope-maxed',
            isArmorBroken && 'combat-vital-row-bar-armor-broken'
          )}
          role="meter"
          aria-label={label}
          aria-valuenow={current}
          aria-valuemin={0}
          aria-valuemax={max}
        >
          <div
            className={cn(
              'combat-vital-row-fill',
              `combat-vital-row-fill-${tone}`,
              fillClassName,
              isHopeMaxed && 'combat-vital-row-fill-hope-maxed',
              isArmorBroken && 'combat-vital-row-fill-armor-broken',
              isLow && 'animate-pulse'
            )}
            style={{ height: `${percent}%` }}
          />
        </div>
      </div>
      {onChange ? (
        <div className="combat-vital-row-steps">
          <CombatVitalStep
            direction="up"
            label={`Increase ${label}`}
            disabled={current >= max}
            onClick={() => onChange(Math.min(max, current + 1))}
          />
          <CombatVitalStep
            direction="down"
            label={`Decrease ${label}`}
            disabled={current <= 0}
            onClick={() => onChange(Math.max(0, current - 1))}
          />
        </div>
      ) : null}
    </div>
  );
}
