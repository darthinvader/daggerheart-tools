import {
  Heart,
  HeartCrack,
  type LucideIcon,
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
import type { HopeWithScarsState } from '@/components/scars/hope-types';
import {
  applyStressWithOverflow,
  shouldAddVulnerableFromStress,
} from '@/lib/mechanics/stress-hp-utils';
import { cn } from '@/lib/utils';

import { CombatChip, CombatPanel, CombatTrack } from './combat-panel-ui';
import {
  CombatVitalIdentity,
  CombatVitalMeter,
  resolveVitalFlags,
  type VitalTone,
} from './combat-vitals-parts';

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

function CombatVitalRow({
  icon,
  label,
  current,
  max,
  tone,
  fillClassName,
  iconClassName,
  onChange,
}: CombatVitalRowProps) {
  const flags = resolveVitalFlags(tone, current, max);

  return (
    <div className="combat-vital-row">
      <span className="combat-vital-row-label">{label}</span>
      <div className="combat-vital-row-body">
        <CombatVitalIdentity
          icon={icon}
          iconClassName={iconClassName}
          current={current}
          max={max}
          flags={flags}
        />
        <CombatVitalMeter
          label={label}
          current={current}
          max={max}
          tone={tone}
          fillClassName={fillClassName}
          flags={flags}
          onChange={onChange}
        />
      </div>
    </div>
  );
}

function useCombatVitalsHandlers({
  state,
  handlers,
  resources,
  hopeState,
  onResourcesChange,
  onHopeChange,
  bonusHopeSlots,
  conditions,
  onConditionsChange,
  companionHopeFilled,
}: Pick<
  CombatVitalsPanelProps,
  | 'state'
  | 'handlers'
  | 'resources'
  | 'hopeState'
  | 'onResourcesChange'
  | 'onHopeChange'
  | 'bonusHopeSlots'
  | 'conditions'
  | 'onConditionsChange'
> & { companionHopeFilled: boolean }) {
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

  return {
    handleHpChange,
    handleArmorChange,
    handleStressChange,
    handleHopeChange,
    handleCompanionHopeToggle,
  };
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

  const {
    handleHpChange,
    handleArmorChange,
    handleStressChange,
    handleHopeChange,
    handleCompanionHopeToggle,
  } = useCombatVitalsHandlers({
    state,
    handlers,
    resources,
    hopeState,
    onResourcesChange,
    onHopeChange,
    bonusHopeSlots,
    conditions,
    onConditionsChange,
    companionHopeFilled,
  });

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
      <CombatVitalsBody
        resources={resources}
        hopeState={hopeState}
        effectiveMax={effectiveMax}
        scars={scars}
        companionHopeFilled={companionHopeFilled}
        bonusHopeSlots={bonusHopeSlots}
        hpFillClass={hpFillClass}
        hpIconClass={hpIconClass}
        onHpChange={onResourcesChange ? handleHpChange : undefined}
        onArmorChange={onResourcesChange ? handleArmorChange : undefined}
        onStressChange={onResourcesChange ? handleStressChange : undefined}
        onHopeChange={onHopeChange ? handleHopeChange : undefined}
        onCompanionHopeToggle={handleCompanionHopeToggle}
      />
    </CombatPanel>
  );
}

interface CombatVitalsBodyProps {
  resources: ResourcesState;
  hopeState: HopeWithScarsState;
  effectiveMax: number;
  scars: NonNullable<HopeWithScarsState['scars']>;
  companionHopeFilled: boolean;
  bonusHopeSlots: number;
  hpFillClass: string;
  hpIconClass: string;
  onHpChange?: (value: number) => void;
  onArmorChange?: (value: number) => void;
  onStressChange?: (value: number) => void;
  onHopeChange?: (value: number) => void;
  onCompanionHopeToggle: () => void;
}

function CombatVitalsBody({
  resources,
  hopeState,
  effectiveMax,
  scars,
  companionHopeFilled,
  bonusHopeSlots,
  hpFillClass,
  hpIconClass,
  onHpChange,
  onArmorChange,
  onStressChange,
  onHopeChange,
  onCompanionHopeToggle,
}: CombatVitalsBodyProps) {
  const armorBroken =
    resources.armorScore.max > 0 && resources.armorScore.current === 0;
  const hopeMaxed = effectiveMax > 0 && hopeState.current >= effectiveMax;

  return (
    <>
      <div className="combat-vitals-grid">
        <CombatVitalRow
          icon={Heart}
          label="HP"
          current={resources.hp.current}
          max={resources.hp.max}
          tone="hp"
          fillClassName={hpFillClass}
          iconClassName={hpIconClass}
          onChange={onHpChange}
        />
        <CombatVitalRow
          icon={armorBroken ? ShieldOff : Shield}
          label="Armor"
          current={resources.armorScore.current}
          max={resources.armorScore.max}
          tone="armor"
          iconClassName={armorBroken ? undefined : 'text-primary'}
          onChange={onArmorChange}
        />
        <CombatVitalRow
          icon={HeartCrack}
          label="Stress"
          current={resources.stress.current}
          max={resources.stress.max}
          tone="stress"
          iconClassName="text-amber-500"
          onChange={onStressChange}
        />
        <CombatVitalRow
          icon={Sparkles}
          label="Hope"
          current={hopeState.current}
          max={effectiveMax}
          tone="hope"
          iconClassName={hopeMaxed ? undefined : 'text-violet-500'}
          onChange={onHopeChange}
        />
      </div>

      {bonusHopeSlots > 0 ? (
        <CombatTrack className="combat-vitals-companion">
          <CombatChip
            label="Companion hope"
            detail={companionHopeFilled ? 'filled' : 'empty'}
            tone="hope"
            active={companionHopeFilled}
            onClick={onCompanionHopeToggle}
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
    </>
  );
}
