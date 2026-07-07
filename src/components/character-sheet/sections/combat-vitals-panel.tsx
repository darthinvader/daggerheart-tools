import {
  Heart,
  HeartCrack,
  type LucideIcon,
  Minus,
  Plus,
  Shield,
  ShieldOff,
  Sparkles,
} from 'lucide-react';
import { useCallback } from 'react';
import { CharacterDeathMoveSubsection } from '@/components/character-sheet/sections/shared';
import type { TabProps } from '@/components/character-sheet/types';
import type { ConditionsState } from '@/components/conditions/conditions-display';
import {
  shouldShowDeathSubsection,
  syncDeathStateForHpChange,
} from '@/components/death-move';
import type { ResourcesState } from '@/components/resources';
import type { HopeWithScarsState } from '@/components/scars/hope-with-scars-display';
import {
  applyStressWithOverflow,
  shouldAddVulnerableFromStress,
} from '@/lib/mechanics/stress-hp-utils';
import { cn } from '@/lib/utils';

import { CombatChip, CombatPanel, CombatTrack } from './combat-panel-ui';

interface CombatVitalsPanelProps extends Pick<TabProps, 'state' | 'handlers'> {
  resources: ResourcesState;
  hopeState: HopeWithScarsState;
  onResourcesChange?: (resources: ResourcesState) => void;
  onHopeChange?: (state: HopeWithScarsState) => void;
  bonusHopeSlots?: number;
  conditions?: ConditionsState;
  onConditionsChange?: (conditions: ConditionsState) => void;
  className?: string;
}

type VitalTone = 'hp' | 'armor' | 'stress' | 'hope';

interface CombatVitalRowProps {
  icon: LucideIcon;
  label: string;
  current: number;
  max: number;
  tone: VitalTone;
  fillClassName?: string;
  iconClassName?: string;
  onChange?: (value: number) => void;
}

export function getHpFillClass(current: number, max: number) {
  if (current === 1 && max > 0) return 'combat-vital-row-fill-hp-critical';
  const percent = max > 0 ? current / max : 1;
  if (percent <= 0.25) return 'combat-vital-row-fill-hp-low';
  if (percent <= 0.5) return 'combat-vital-row-fill-hp-mid';
  return 'combat-vital-row-fill-hp-high';
}

export function getHpIconClass(current: number, max: number) {
  if (current === 1 && max > 0) return 'combat-vital-row-icon-hp-critical';
  const percent = max > 0 ? current / max : 1;
  if (percent <= 0.25) return 'text-red-500';
  if (percent <= 0.5) return 'text-amber-500';
  return 'text-emerald-500';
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

function CombatVitalRow({
  icon: Icon,
  label,
  current,
  max,
  tone,
  fillClassName,
  iconClassName,
  onChange,
}: CombatVitalRowProps) {
  const percent = max > 0 ? Math.min((current / max) * 100, 100) : 0;
  const isCriticalHp = tone === 'hp' && current === 1 && max > 0;
  const isStressMaxed = tone === 'stress' && max > 0 && current >= max;
  const isHopeMaxed = tone === 'hope' && max > 0 && current >= max;
  const isArmorBroken = tone === 'armor' && max > 0 && current === 0;
  const isLow =
    max > 0 && current <= Math.ceil(max * 0.25) && current > 0 && !isCriticalHp;

  return (
    <div className="combat-vital-row">
      <span className="combat-vital-row-label">{label}</span>
      <div className="combat-vital-row-body">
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
      </div>
    </div>
  );
}

/** Fight vitals — compact vertical-bar rows. */
export function CombatVitalsPanel({
  state,
  handlers,
  resources,
  hopeState,
  onResourcesChange,
  onHopeChange,
  bonusHopeSlots = 0,
  conditions,
  onConditionsChange,
  className,
}: CombatVitalsPanelProps) {
  const extraSlots = hopeState.extraSlots ?? 0;
  const effectiveMax = hopeState.max + extraSlots;
  const scars = hopeState.scars ?? [];
  const companionHopeFilled = hopeState.companionHopeFilled ?? false;

  const handleHpChange = useCallback(
    (value: number) => {
      const prevHp = resources.hp.current;
      const next = {
        ...resources,
        hp: { ...resources.hp, current: value },
      };
      onResourcesChange?.(next);
      if (!handlers) return;
      const nextDeathState = syncDeathStateForHpChange(
        prevHp,
        value,
        state.deathState
      );
      if (nextDeathState) {
        handlers.setDeathState(nextDeathState);
      }
    },
    [resources, onResourcesChange, handlers, state.deathState]
  );

  const handleArmorChange = useCallback(
    (value: number) => {
      onResourcesChange?.({
        ...resources,
        armorScore: { ...resources.armorScore, current: value },
      });
    },
    [resources, onResourcesChange]
  );

  const handleStressChange = useCallback(
    (value: number) => {
      if (!onResourcesChange) return;

      const result = applyStressWithOverflow(
        resources.stress.current,
        resources.stress.max,
        resources.hp.current,
        value
      );

      onResourcesChange({
        ...resources,
        stress: { ...resources.stress, current: result.newStress },
        hp: { ...resources.hp, current: result.newHp },
      });

      if (
        result.shouldBecomeVulnerable &&
        conditions &&
        onConditionsChange &&
        shouldAddVulnerableFromStress(
          result.newStress,
          resources.stress.max,
          conditions.items
        )
      ) {
        onConditionsChange({
          ...conditions,
          items: [...conditions.items, 'Vulnerable'],
        });
      }
    },
    [resources, onResourcesChange, conditions, onConditionsChange]
  );

  const handleHopeChange = useCallback(
    (value: number) => {
      onHopeChange?.({ ...hopeState, current: value });
    },
    [hopeState, onHopeChange]
  );

  const handleCompanionHopeToggle = useCallback(() => {
    if (!onHopeChange || bonusHopeSlots === 0) return;
    onHopeChange({
      ...hopeState,
      companionHopeFilled: !companionHopeFilled,
    });
  }, [hopeState, onHopeChange, bonusHopeSlots, companionHopeFilled]);

  const hpFillClass = getHpFillClass(resources.hp.current, resources.hp.max);
  const hpIconClass = getHpIconClass(resources.hp.current, resources.hp.max);

  const showDeathSubsection = shouldShowDeathSubsection(
    resources.hp.current,
    state.deathState
  );

  if (showDeathSubsection) {
    return (
      <CombatPanel
        className={cn(
          'combat-vitals-panel combat-vitals-panel-death',
          className
        )}
      >
        <CharacterDeathMoveSubsection state={state} handlers={handlers} />
      </CombatPanel>
    );
  }

  return (
    <CombatPanel className={cn('combat-vitals-panel', className)}>
      <div className="combat-vitals-grid">
        <CombatVitalRow
          icon={Heart}
          label="HP"
          current={resources.hp.current}
          max={resources.hp.max}
          tone="hp"
          fillClassName={hpFillClass}
          iconClassName={hpIconClass}
          onChange={onResourcesChange ? handleHpChange : undefined}
        />
        <CombatVitalRow
          icon={
            resources.armorScore.max > 0 && resources.armorScore.current === 0
              ? ShieldOff
              : Shield
          }
          label="Armor"
          current={resources.armorScore.current}
          max={resources.armorScore.max}
          tone="armor"
          iconClassName={
            resources.armorScore.max > 0 && resources.armorScore.current === 0
              ? undefined
              : 'text-primary'
          }
          onChange={onResourcesChange ? handleArmorChange : undefined}
        />
        <CombatVitalRow
          icon={HeartCrack}
          label="Stress"
          current={resources.stress.current}
          max={resources.stress.max}
          tone="stress"
          iconClassName="text-amber-500"
          onChange={onResourcesChange ? handleStressChange : undefined}
        />
        <CombatVitalRow
          icon={Sparkles}
          label="Hope"
          current={hopeState.current}
          max={effectiveMax}
          tone="hope"
          iconClassName={
            effectiveMax > 0 && hopeState.current >= effectiveMax
              ? undefined
              : 'text-violet-500'
          }
          onChange={onHopeChange ? handleHopeChange : undefined}
        />
      </div>

      {bonusHopeSlots > 0 ? (
        <CombatTrack className="combat-vitals-companion">
          <CombatChip
            label="Companion hope"
            detail={companionHopeFilled ? 'filled' : 'empty'}
            tone="hope"
            active={companionHopeFilled}
            onClick={handleCompanionHopeToggle}
          />
        </CombatTrack>
      ) : null}

      {scars.length > 0 ? (
        <CombatTrack className="combat-vitals-scars">
          {scars.map(scar => (
            <CombatChip
              key={scar.id}
              label={scar.description}
              tone="hp"
              active
            />
          ))}
        </CombatTrack>
      ) : null}
    </CombatPanel>
  );
}
