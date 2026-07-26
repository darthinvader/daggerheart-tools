/**
 * Roster cards — battle tracker character / adversary / environment cards.
 *
 * Thin shell: each exported card composes parts from roster-cards-parts and
 * feeds adversary roll state from use-adversary-roll-state. Pure dice helpers
 * live in roster-cards-dice.
 */
import { memo, useCallback } from 'react';

import { cn } from '@/lib/utils';

import {
  AdversaryActionFooter,
  AdversaryAttackBar,
  AdversaryFeaturesTooltip,
  AdversaryHeader,
  AdversaryStatsRow,
} from './adversary-card-parts';
import { ROLE_CARD_COLORS } from './adversary-card-shared';
import { BattleUnitCardShell } from './battle-unit-card-shell';
import {
  CharacterHeader,
  CharacterStatsGrid,
  EnvironmentFeaturesSummary,
  EnvironmentHeader,
} from './roster-cards-parts';
import { CountdownControl } from './stat-controls';
import type {
  AdversaryTracker,
  CharacterTracker,
  EnvironmentTracker,
  RollHistoryEntry,
} from './types';
import {
  useAdversaryRollState,
  useEffectiveAdversaryValues,
} from './use-adversary-roll-state';

type CountdownFields = {
  countdown?: number;
  countdownEnabled?: boolean;
  countdownStart?: number;
  countdownLoop?: boolean;
};

function useCountdownHandlers<T extends CountdownFields>(
  id: string,
  onChange: (id: string, fn: (u: T) => T) => void
) {
  const handleCountdownChange = useCallback(
    (v: number) =>
      onChange(id, u => ({
        ...u,
        countdown: v,
        // Keep the reset target sensible when the GM raises it manually.
        countdownStart: v > (u.countdownStart ?? 0) ? v : u.countdownStart,
      })),
    [id, onChange]
  );

  const handleCountdownEnabledChange = useCallback(
    (enabled: boolean) =>
      onChange(id, u => ({
        ...u,
        countdownEnabled: enabled,
        countdownStart: enabled
          ? (u.countdownStart ?? u.countdown ?? 0)
          : u.countdownStart,
      })),
    [id, onChange]
  );

  const handleCountdownLoopChange = useCallback(
    (loop: boolean) => onChange(id, u => ({ ...u, countdownLoop: loop })),
    [id, onChange]
  );

  return {
    handleCountdownChange,
    handleCountdownEnabledChange,
    handleCountdownLoopChange,
  };
}

export const CharacterCard = memo(function CharacterCard({
  character,
  isSelected,
  isSpotlight,
  useMassiveThreshold,
  onSelect,
  onDefeat,
  onSpotlight,
  onChange,
}: {
  character: CharacterTracker;
  isSelected: boolean;
  isSpotlight: boolean;
  useMassiveThreshold?: boolean;
  onSelect: (character: CharacterTracker) => void;
  onDefeat: (character: CharacterTracker) => void;
  onSpotlight: (character: CharacterTracker) => void;
  onChange: (id: string, fn: (c: CharacterTracker) => CharacterTracker) => void;
}) {
  const isReadOnly = character.isLinkedCharacter === true;

  const handleSelectClick = useCallback(
    () => onSelect(character),
    [onSelect, character]
  );
  const handleDefeatClick = useCallback(
    () => onDefeat(character),
    [onDefeat, character]
  );
  const handleSpotlightClick = useCallback(
    () => onSpotlight(character),
    [onSpotlight, character]
  );

  const handleHpChange = useCallback(
    (v: number) =>
      onChange(character.id, c => ({ ...c, hp: { ...c.hp, current: v } })),
    [character.id, onChange]
  );

  const handleStressChange = useCallback(
    (v: number) =>
      onChange(character.id, c => ({
        ...c,
        stress: { ...c.stress, current: v },
      })),
    [character.id, onChange]
  );

  return (
    <BattleUnitCardShell
      borderClass="border-l-blue-500"
      bgClass="bg-blue-500/5"
      isSelected={isSelected}
      isSpotlight={isSpotlight}
    >
      <CharacterHeader
        character={character}
        isSpotlight={isSpotlight}
        isReadOnly={isReadOnly}
        useMassiveThreshold={useMassiveThreshold}
        onSelect={handleSelectClick}
        onSpotlight={handleSpotlightClick}
        onDefeat={handleDefeatClick}
      />
      <CharacterStatsGrid
        character={character}
        isReadOnly={isReadOnly}
        onHpChange={handleHpChange}
        onStressChange={handleStressChange}
      />
    </BattleUnitCardShell>
  );
});

export const AdversaryCard = memo(function AdversaryCard({
  adversary,
  isSelected,
  isSpotlight,
  useMassiveThreshold,
  onSelect,
  onDefeat,
  onSpotlight,
  onChange,
  onEdit,
  currentRound,
  onRecordRoll,
}: {
  adversary: AdversaryTracker;
  isSelected: boolean;
  isSpotlight: boolean;
  useMassiveThreshold?: boolean;
  onSelect: (adversary: AdversaryTracker) => void;
  onDefeat: (adversary: AdversaryTracker) => void;
  onSpotlight: (adversary: AdversaryTracker) => void;
  onChange: (id: string, fn: (a: AdversaryTracker) => AdversaryTracker) => void;
  onEdit?: (adversary: AdversaryTracker) => void;
  currentRound?: number;
  onRecordRoll?: (entry: Omit<RollHistoryEntry, 'id'>) => void;
}) {
  const source = adversary.source;
  const countdown = adversary.countdown ?? 0;
  const {
    difficulty: effectiveDifficulty,
    hasDifficultyOverride,
    attack: effectiveAttack,
    hasAttackOverride,
    thresholds: effectiveThresholds,
    hasThresholdsOverride,
    features: effectiveFeatures,
    hasFeaturesOverride,
  } = useEffectiveAdversaryValues(adversary);
  const rollState = useAdversaryRollState({
    adversary,
    effectiveAttack,
    sourceAttackModifier: source.attack.modifier,
    onChange,
    entityName: source.name,
    currentRound,
    onRecordRoll,
  });

  const handleSelectClick = useCallback(
    () => onSelect(adversary),
    [onSelect, adversary]
  );
  const handleDefeatClick = useCallback(
    () => onDefeat(adversary),
    [onDefeat, adversary]
  );
  const handleSpotlightClick = useCallback(
    () => onSpotlight(adversary),
    [onSpotlight, adversary]
  );
  const handleEditClick = useCallback(
    () => onEdit?.(adversary),
    [onEdit, adversary]
  );

  const {
    handleCountdownChange,
    handleCountdownEnabledChange,
    handleCountdownLoopChange,
  } = useCountdownHandlers(adversary.id, onChange);

  const handleToggleActed = useCallback(
    () =>
      onChange(adversary.id, a => ({
        ...a,
        hasActedThisRound: !a.hasActedThisRound,
      })),
    [adversary.id, onChange]
  );

  const roleColors = ROLE_CARD_COLORS[source.role] ?? ROLE_CARD_COLORS.Standard;

  return (
    <BattleUnitCardShell
      borderClass={roleColors.border}
      bgClass={roleColors.bg}
      isSelected={isSelected}
      isSpotlight={isSpotlight}
      isDimmed={adversary.hasActedThisRound}
    >
      <div className="relative">
        <AdversaryHeader
          source={source}
          isSpotlight={isSpotlight}
          effectiveDifficulty={effectiveDifficulty}
          hasDifficultyOverride={hasDifficultyOverride}
          effectiveThresholds={effectiveThresholds}
          hasThresholdsOverride={hasThresholdsOverride}
          useMassiveThreshold={useMassiveThreshold}
          onSelect={handleSelectClick}
          onSpotlight={handleSpotlightClick}
          onDefeat={handleDefeatClick}
          onEdit={onEdit ? handleEditClick : undefined}
        />
        <AdversaryStatsRow adversary={adversary} onChange={onChange} />
        <AdversaryAttackBar
          effectiveAttack={effectiveAttack}
          hasAttackOverride={hasAttackOverride}
          attackRoll={rollState.attackRoll}
          damageRoll={rollState.damageRoll}
          isRolling={rollState.isRolling}
          isDamageRolling={rollState.isDamageRolling}
          rollAttackAction={rollState.rollAttackAction}
          rollDamageAction={rollState.rollDamageAction}
          attackMod={rollState.attackMod}
        />
        <div className="flex items-center gap-1">
          <AdversaryFeaturesTooltip
            features={effectiveFeatures}
            hasOverride={hasFeaturesOverride}
          />
          <AdversaryActionFooter
            countdown={countdown}
            countdownEnabled={adversary.countdownEnabled ?? false}
            countdownStart={adversary.countdownStart}
            countdownLoop={adversary.countdownLoop}
            countdownLabel={adversary.countdownLabel}
            countdownAdvancement={adversary.countdownAdvancement}
            hasActedThisRound={adversary.hasActedThisRound ?? false}
            onCountdownChange={handleCountdownChange}
            onCountdownEnabledChange={handleCountdownEnabledChange}
            onCountdownLoopChange={handleCountdownLoopChange}
            onToggleActed={handleToggleActed}
          />
        </div>
      </div>
    </BattleUnitCardShell>
  );
});

export const EnvironmentCard = memo(function EnvironmentCard({
  environment,
  isSelected,
  isSpotlight,
  onSelect,
  onDefeat,
  onSpotlight,
  onChange,
  onEdit,
}: {
  environment: EnvironmentTracker;
  isSelected: boolean;
  isSpotlight: boolean;
  onSelect: () => void;
  onDefeat: () => void;
  onSpotlight: () => void;
  onChange: (
    id: string,
    fn: (e: EnvironmentTracker) => EnvironmentTracker
  ) => void;
  onEdit?: () => void;
}) {
  const countdown = environment.countdown ?? 0;

  const {
    handleCountdownChange,
    handleCountdownEnabledChange,
    handleCountdownLoopChange,
  } = useCountdownHandlers(environment.id, onChange);

  return (
    <div
      className={cn(
        'group bg-card relative overflow-hidden rounded-xl border p-3 transition-all duration-200',
        'hover:shadow-md',
        'border-l-4 border-l-emerald-500',
        isSelected && 'ring-primary shadow-md ring-2',
        isSpotlight && 'shadow-lg ring-2 shadow-amber-400/10 ring-amber-400'
      )}
    >
      {isSpotlight && (
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-amber-400/5 to-transparent" />
      )}

      <div className="relative">
        <EnvironmentHeader
          source={environment.source}
          isSpotlight={isSpotlight}
          onSelect={onSelect}
          onSpotlight={onSpotlight}
          onDefeat={onDefeat}
          onEdit={onEdit}
        />
        <EnvironmentFeaturesSummary environment={environment} />
        <CountdownControl
          value={countdown}
          enabled={environment.countdownEnabled ?? false}
          start={environment.countdownStart}
          loop={environment.countdownLoop}
          label={environment.countdownLabel}
          advancement={environment.countdownAdvancement}
          onChange={handleCountdownChange}
          onEnabledChange={handleCountdownEnabledChange}
          onLoopChange={handleCountdownLoopChange}
        />
      </div>
    </div>
  );
});
