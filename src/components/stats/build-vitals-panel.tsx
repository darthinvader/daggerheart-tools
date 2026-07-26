import { Heart, HeartCrack, Shield, ShieldOff, Sparkles } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';

import {
  CombatInlineStepper,
  CombatPanel,
} from '@/components/character-sheet/sections/combat-panel-ui';
import {
  getHpFillClass,
  getHpIconClass,
} from '@/components/character-sheet/sections/combat-vitals-panel';
import { CharacterDeathMoveSubsection } from '@/components/character-sheet/sections/shared';
import type { TabProps } from '@/components/character-sheet/types';
import {
  shouldShowDeathSubsection,
  syncDeathStateForHpChange,
} from '@/components/death-move';
import {
  computeAutoResources,
  handleAutoToggleUpdate,
  updateResourceValue,
} from '@/components/resources/resources-utils';
import type { AutoCalculateContext } from '@/components/resources/types';
import type { HopeWithScarsState } from '@/components/scars/hope-types';
import type { Scar } from '@/lib/schemas/session-state';
import { cn, generateId } from '@/lib/utils';

import { StatsAutoChip } from './stats-studio-parts';
import { getVitalDisplayState, type VitalTone } from './vital-display-state';
import {
  ScarScratchMark,
  VitalsScratchOverlay,
} from './vitals-scratch-overlay';

const SRD_HOPE_SLOTS = 6;

function computeAutoHopeMax(
  hope: HopeWithScarsState,
  bonusHopeSlots: number
): number {
  const base =
    SRD_HOPE_SLOTS -
    hope.scars.length +
    (hope.extraSlots ?? 0) +
    bonusHopeSlots;
  return Math.max(0, base);
}

interface BuildVitalCardProps {
  icon: LucideIcon;
  label: string;
  tone: VitalTone;
  current: number;
  max: number;
  onCurrentChange: (value: number) => void;
  onMaxChange?: (value: number) => void;
  maxLocked?: boolean;
  autoId?: string;
  autoChecked?: boolean;
  onAutoToggle?: () => void;
  autoTooltip?: string;
  className?: string;
}

type VitalDisplay = ReturnType<typeof getVitalDisplayState>;

interface VitalCardHeaderProps {
  icon: LucideIcon;
  label: string;
  tone: VitalTone;
  current: number;
  max: number;
  display: VitalDisplay;
  autoId?: string;
  autoChecked?: boolean;
  onAutoToggle?: () => void;
  autoTooltip?: string;
}

function VitalCardHeader({
  icon: Icon,
  label,
  tone,
  current,
  max,
  display,
  autoId,
  autoChecked,
  onAutoToggle,
  autoTooltip,
}: VitalCardHeaderProps) {
  const {
    isCriticalHp,
    isStressMaxed,
    isHopeMaxed,
    isArmorEmpty,
    isArmorBroken,
    isLow,
  } = display;
  const hpIconClass = tone === 'hp' ? getHpIconClass(current, max) : undefined;
  const ActiveIcon = tone === 'armor' && isArmorBroken ? ShieldOff : Icon;

  return (
    <header className="build-vital-card-head">
      <ActiveIcon
        className={cn(
          'build-vital-card-icon',
          hpIconClass,
          isCriticalHp && 'combat-vital-row-icon-hp-critical',
          isStressMaxed && 'combat-vital-row-icon-stress-maxed',
          isHopeMaxed && 'combat-vital-row-icon-hope-maxed',
          isArmorBroken && 'combat-vital-row-icon-armor-broken',
          isArmorEmpty && 'build-vital-card-icon-armor-empty',
          isLow && 'animate-pulse'
        )}
        aria-hidden
      />
      <div className="build-vital-card-title">
        <span className="build-vital-card-label">{label}</span>
        <span
          className={cn(
            'build-vital-card-reading',
            isCriticalHp && 'combat-vital-row-reading-hp-critical',
            isHopeMaxed && 'combat-vital-row-reading-hope-maxed',
            isArmorBroken && 'combat-vital-row-reading-armor-broken',
            isArmorEmpty && 'build-vital-card-reading-armor-empty'
          )}
        >
          {current}
          <span className="build-vital-card-max">/{max}</span>
        </span>
      </div>
      {autoId && onAutoToggle ? (
        <StatsAutoChip
          id={autoId}
          checked={autoChecked ?? false}
          onToggle={onAutoToggle}
          label="Auto"
          tooltip={autoTooltip ?? 'Use calculated value'}
        />
      ) : null}
    </header>
  );
}

interface VitalCardBarProps {
  label: string;
  tone: VitalTone;
  current: number;
  max: number;
  display: VitalDisplay;
}

function VitalCardBar({
  label,
  tone,
  current,
  max,
  display,
}: VitalCardBarProps) {
  const {
    percent,
    isCriticalHp,
    isStressMaxed,
    isHopeMaxed,
    isArmorEmpty,
    isArmorBroken,
    isLow,
  } = display;
  const hpFillClass =
    tone === 'hp'
      ? getHpFillClass(current, max)
      : `build-vital-card-fill-${tone}`;

  return (
    <div
      className={cn(
        'build-vital-card-bar',
        isCriticalHp && 'combat-vital-row-bar-hp-critical',
        isStressMaxed && 'combat-vital-row-bar-stress-maxed',
        isHopeMaxed && 'combat-vital-row-bar-hope-maxed',
        isArmorBroken && 'combat-vital-row-bar-armor-broken',
        isArmorEmpty && 'build-vital-card-bar-armor-empty'
      )}
      role="meter"
      aria-label={label}
      aria-valuenow={current}
      aria-valuemin={0}
      aria-valuemax={max}
    >
      <div
        className={cn(
          'build-vital-card-fill combat-vital-row-fill',
          hpFillClass,
          tone === 'stress' && 'combat-vital-row-fill-stress',
          tone === 'armor' &&
            !isArmorEmpty &&
            !isArmorBroken &&
            'combat-vital-row-fill-armor',
          tone === 'hope' && 'combat-vital-row-fill-hope',
          isHopeMaxed && 'combat-vital-row-fill-hope-maxed',
          isArmorBroken && 'combat-vital-row-fill-armor-broken',
          isArmorEmpty && 'build-vital-card-fill-armor-empty',
          isCriticalHp && 'combat-vital-row-fill-hp-critical',
          isLow && !isCriticalHp && tone === 'hp' && 'animate-pulse'
        )}
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}

function VitalCardControls({
  current,
  max,
  onCurrentChange,
  onMaxChange,
  maxLocked,
}: Pick<
  BuildVitalCardProps,
  'current' | 'max' | 'onCurrentChange' | 'onMaxChange' | 'maxLocked'
>) {
  return (
    <div className="build-vital-card-controls">
      <div className="build-vital-card-field">
        <span className="build-vital-card-field-label">Cur</span>
        <CombatInlineStepper
          value={current}
          onChange={onCurrentChange}
          min={0}
          max={max}
          compact
        />
      </div>
      {!maxLocked && onMaxChange ? (
        <div className="build-vital-card-field">
          <span className="build-vital-card-field-label">Max</span>
          <CombatInlineStepper
            value={max}
            onChange={onMaxChange}
            min={1}
            compact
          />
        </div>
      ) : null}
    </div>
  );
}

function BuildVitalCard(props: BuildVitalCardProps) {
  const { icon, label, tone, current, max, className } = props;
  const display = getVitalDisplayState(tone, current, max);

  return (
    <article
      className={cn(
        'build-vital-card',
        `build-vital-card-${tone}`,
        display.isArmorBroken && 'build-vital-card-armor-broken',
        className
      )}
    >
      <VitalCardHeader
        icon={icon}
        label={label}
        tone={tone}
        current={current}
        max={max}
        display={display}
        autoId={props.autoId}
        autoChecked={props.autoChecked}
        onAutoToggle={props.onAutoToggle}
        autoTooltip={props.autoTooltip}
      />
      <VitalCardBar
        label={label}
        tone={tone}
        current={current}
        max={max}
        display={display}
      />
      <VitalCardControls
        current={current}
        max={max}
        onCurrentChange={props.onCurrentChange}
        onMaxChange={props.onMaxChange}
        maxLocked={props.maxLocked}
      />
    </article>
  );
}

function BuildScarsPanel({
  state,
  onChange,
  onScratch,
}: {
  state: HopeWithScarsState;
  onChange: (state: HopeWithScarsState) => void;
  onScratch?: () => void;
}) {
  const [description, setDescription] = useState('');
  const totalSlots = 6 + (state.extraSlots ?? 0);
  const availableSlots = Array.from({ length: totalSlots }, (_, i) => i).filter(
    idx => !state.scars.some(s => s.hopeSlotIndex === idx)
  );

  const addScar = () => {
    if (availableSlots.length === 0 || !description.trim()) return;
    const hopeSlotIndex = availableSlots[availableSlots.length - 1];
    const newScar: Scar = {
      id: generateId(),
      description: description.trim(),
      hopeSlotIndex,
    };
    const nextScars = [...state.scars, newScar];
    const autoMax =
      state.autoCalculateMax !== false
        ? Math.max(
            0,
            SRD_HOPE_SLOTS - nextScars.length + (state.extraSlots ?? 0)
          )
        : Math.max(0, state.max - 1);
    onChange({
      ...state,
      max: autoMax,
      current: Math.min(state.current, autoMax),
      scars: nextScars,
    });
    setDescription('');
    onScratch?.();
  };

  const removeScar = (scarId: string) => {
    const nextScars = state.scars.filter(s => s.id !== scarId);
    const autoMax =
      state.autoCalculateMax !== false
        ? Math.max(
            0,
            SRD_HOPE_SLOTS - nextScars.length + (state.extraSlots ?? 0)
          )
        : Math.min(6, state.max + 1);
    onChange({
      ...state,
      max: autoMax,
      scars: nextScars,
    });
  };

  return (
    <section className="build-vital-scars" aria-label="Scars">
      <div className="build-vital-scars-head">
        <span className="build-vital-scars-title">
          Scars ({state.scars.length})
        </span>
      </div>
      {state.scars.length > 0 ? (
        <ul className="build-vital-scars-list">
          {state.scars.map(scar => (
            <li key={scar.id} className="build-vital-scar-row">
              <ScarScratchMark />
              <span className="build-vital-scar-copy">{scar.description}</span>
              <button
                type="button"
                className="build-vital-scar-remove"
                onClick={() => removeScar(scar.id)}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="build-vital-scars-empty">No scars yet.</p>
      )}
      {availableSlots.length > 0 ? (
        <div className="build-vital-scar-add">
          <input
            type="text"
            className="build-vital-scar-input"
            value={description}
            placeholder="Scar description…"
            onChange={e => setDescription(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && addScar()}
          />
          <button
            type="button"
            className="build-vital-scar-add-btn"
            disabled={!description.trim()}
            onClick={addScar}
          >
            Add scar
          </button>
        </div>
      ) : null}
    </section>
  );
}

export function BuildVitalsPanel({
  state,
  handlers,
  autoContext,
  bonusHopeSlots = 0,
}: Pick<TabProps, 'state' | 'handlers'> & {
  autoContext?: AutoCalculateContext;
  bonusHopeSlots?: number;
}) {
  const [scratchPulse, setScratchPulse] = useState(false);
  const { resources } = state;
  const autoValues = useMemo(
    () => computeAutoResources(autoContext ?? {}),
    [autoContext]
  );
  const hope = state.hopeWithScars;
  const isAutoHope = hope.autoCalculateMax !== false;
  const autoHopeMax = computeAutoHopeMax(hope, bonusHopeSlots);
  const poolMax = isAutoHope
    ? autoHopeMax
    : hope.max + (hope.extraSlots ?? 0) + bonusHopeSlots;

  const isAutoHp = resources.autoCalculateHp !== false;
  const isAutoArmor =
    (resources.autoCalculateArmorScore ?? resources.autoCalculateArmor) !==
    false;
  const isAutoStress = resources.autoCalculateStress !== false;

  const handleHopeAutoToggle = () => {
    const nextAuto = !isAutoHope;
    const nextBaseMax = nextAuto
      ? Math.max(0, SRD_HOPE_SLOTS - hope.scars.length + (hope.extraSlots ?? 0))
      : hope.max;
    handlers.setHopeWithScars({
      ...hope,
      autoCalculateMax: nextAuto,
      max: nextBaseMax,
      current: Math.min(
        hope.current,
        nextAuto
          ? computeAutoHopeMax(hope, bonusHopeSlots)
          : nextBaseMax + bonusHopeSlots
      ),
    });
  };

  const updateResource = (
    key: 'hp' | 'stress' | 'armorScore',
    current: number,
    max?: number
  ) => {
    const prevHp = resources.hp.current;
    const next = updateResourceValue(resources, key, current, max);
    handlers.setResources(next);
    if (key === 'hp') {
      const nextDeathState = syncDeathStateForHpChange(
        prevHp,
        next.hp.current,
        state.deathState
      );
      if (nextDeathState) {
        handlers.setDeathState(nextDeathState);
      }
    }
  };

  const handleAutoToggle = (
    field: 'autoCalculateHp' | 'autoCalculateArmorScore' | 'autoCalculateStress'
  ) => {
    handlers.setResources(handleAutoToggleUpdate(resources, field, autoValues));
  };

  const triggerScratch = useCallback(() => {
    setScratchPulse(true);
    window.setTimeout(() => setScratchPulse(false), 920);
  }, []);

  const showDeathSubsection = shouldShowDeathSubsection(
    resources.hp.current,
    state.deathState
  );

  if (showDeathSubsection) {
    return (
      <CombatPanel className="build-vitals-panel build-vitals-panel-death">
        <CharacterDeathMoveSubsection state={state} handlers={handlers} />
      </CombatPanel>
    );
  }

  return (
    <CombatPanel className="build-vitals-panel">
      <VitalsScratchOverlay active={scratchPulse} />
      <div className="build-vitals-grid">
        <BuildVitalCard
          icon={Heart}
          label="HP"
          tone="hp"
          current={resources.hp.current}
          max={resources.hp.max}
          onCurrentChange={val => updateResource('hp', val)}
          onMaxChange={
            isAutoHp
              ? undefined
              : val => updateResource('hp', resources.hp.current, val)
          }
          maxLocked={isAutoHp}
          autoId="build-auto-hp"
          autoChecked={isAutoHp}
          onAutoToggle={() => handleAutoToggle('autoCalculateHp')}
          autoTooltip={`Auto max HP: ${autoValues.maxHp}`}
        />
        <BuildVitalCard
          icon={Shield}
          label="Armor"
          tone="armor"
          current={resources.armorScore.current}
          max={resources.armorScore.max}
          onCurrentChange={val => updateResource('armorScore', val)}
          onMaxChange={
            isAutoArmor
              ? undefined
              : val =>
                  updateResource(
                    'armorScore',
                    resources.armorScore.current,
                    val
                  )
          }
          maxLocked={isAutoArmor}
          autoId="build-auto-armor"
          autoChecked={isAutoArmor}
          onAutoToggle={() => handleAutoToggle('autoCalculateArmorScore')}
          autoTooltip={`Auto armor max: ${autoValues.armorScore}`}
        />
        <BuildVitalCard
          icon={HeartCrack}
          label="Stress"
          tone="stress"
          current={resources.stress.current}
          max={resources.stress.max}
          onCurrentChange={val => updateResource('stress', val)}
          onMaxChange={
            isAutoStress
              ? undefined
              : val => updateResource('stress', resources.stress.current, val)
          }
          maxLocked={isAutoStress}
          autoId="build-auto-stress"
          autoChecked={isAutoStress}
          onAutoToggle={() => handleAutoToggle('autoCalculateStress')}
          autoTooltip={`Auto stress max: ${autoValues.maxStress}`}
        />
        <BuildVitalCard
          icon={Sparkles}
          label="Hope"
          tone="hope"
          current={hope.current}
          max={poolMax}
          onCurrentChange={current =>
            handlers.setHopeWithScars({
              ...hope,
              current: Math.min(poolMax, Math.max(0, current)),
            })
          }
          onMaxChange={
            isAutoHope
              ? undefined
              : max =>
                  handlers.setHopeWithScars({
                    ...hope,
                    max: Math.max(0, Math.min(6, max)),
                    current: Math.min(hope.current, max + bonusHopeSlots),
                  })
          }
          maxLocked={isAutoHope}
          autoId="build-auto-hope"
          autoChecked={isAutoHope}
          onAutoToggle={handleHopeAutoToggle}
          autoTooltip={`SRD pool: ${autoHopeMax} (${SRD_HOPE_SLOTS} − ${hope.scars.length} scars)`}
        />
      </div>
      <BuildScarsPanel
        state={hope}
        onChange={handlers.setHopeWithScars}
        onScratch={triggerScratch}
      />
    </CombatPanel>
  );
}
