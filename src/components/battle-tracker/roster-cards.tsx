/**
 * Roster cards — battle tracker character / adversary / environment cards.
 *
 * Thin shell: each exported card composes parts from roster-cards-parts and
 * feeds adversary roll state from use-adversary-roll-state. Pure dice helpers
 * live in roster-cards-dice.
 */
import { Crosshair, Heart, Shield, Sparkles, Star, Zap } from 'lucide-react';
import { memo, useCallback } from 'react';

import { Badge } from '@/components/ui/badge';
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
  CardActions,
  EnvironmentFeaturesSummary,
  EnvironmentHeader,
  StatBadge,
} from './roster-cards-parts';
import { CountdownControl, StatMini } from './stat-controls';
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
      <div className="mb-1 flex items-start justify-between gap-1">
        <button
          onClick={handleSelectClick}
          className="min-w-0 flex-1 text-left"
        >
          <div className="flex items-center gap-1">
            <div className="flex size-5 shrink-0 items-center justify-center rounded bg-blue-500/15 text-[10px]">
              {isReadOnly ? '👤' : '🧙'}
            </div>
            <p className="truncate text-xs font-semibold">{character.name}</p>
            {isReadOnly ? (
              <Badge variant="secondary" className="h-4 px-1 text-[9px]">
                Live
              </Badge>
            ) : null}
            {isSpotlight ? (
              <Badge className="h-4 border-amber-400/50 bg-amber-500/15 px-1 text-[9px] text-amber-600 dark:text-amber-400">
                <Sparkles className="mr-0.5 size-2.5" />
              </Badge>
            ) : null}
          </div>
          <div className="mt-0.5 flex flex-wrap items-center gap-0.5">
            <StatBadge
              icon={<Shield className="size-2.5" />}
              value={character.evasion ?? '—'}
              tooltip="Evasion"
            />
            {character.armorScore !== undefined && character.armorScore > 0 ? (
              <StatBadge
                icon={<Shield className="size-2.5" />}
                value={
                  character.armorSlots
                    ? `${character.armorSlots.current}/${character.armorSlots.max}`
                    : character.armorScore
                }
                tooltip="Armor"
                className="border-yellow-500/40 text-yellow-600 dark:text-yellow-400"
              />
            ) : null}
            {character.thresholds ? (
              <StatBadge
                icon={<Crosshair className="size-2.5" />}
                value={
                  <>
                    {character.thresholds.major}/{character.thresholds.severe}
                    {useMassiveThreshold && character.thresholds.massive
                      ? `/${character.thresholds.massive}`
                      : ''}
                  </>
                }
                tooltip="Thresholds"
                className="border-orange-500/40 text-orange-600 dark:text-orange-400"
              />
            ) : null}
            {character.hope ? (
              <StatBadge
                icon={<Star className="size-2.5" />}
                value={`${character.hope.current}/${character.hope.max}`}
                tooltip="Hope"
                className="border-amber-500/40 text-amber-600 dark:text-amber-400"
              />
            ) : null}
          </div>
        </button>
        <CardActions
          isSpotlight={isSpotlight}
          onSpotlight={handleSpotlightClick}
          onDefeat={handleDefeatClick}
        />
      </div>
      <div className="grid grid-cols-2 gap-1">
        <StatMini
          label="HP"
          value={character.hp.current}
          max={character.hp.max}
          colorClass="text-red-600 dark:text-red-400"
          icon={<Heart className="size-2.5" />}
          readOnly={isReadOnly}
          variant="compact"
          onChange={handleHpChange}
        />
        <StatMini
          label="Stress"
          value={character.stress.current}
          max={character.stress.max}
          colorClass="text-purple-600 dark:text-purple-400"
          icon={<Zap className="size-2.5" />}
          readOnly={isReadOnly}
          variant="compact"
          onChange={handleStressChange}
        />
      </div>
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

  const handleCountdownChange = useCallback(
    (v: number) =>
      onChange(adversary.id, a => ({
        ...a,
        countdown: v,
        // Keep the reset target sensible when the GM raises it manually.
        countdownStart: v > (a.countdownStart ?? 0) ? v : a.countdownStart,
      })),
    [adversary.id, onChange]
  );

  const handleCountdownEnabledChange = useCallback(
    (enabled: boolean) =>
      onChange(adversary.id, a => ({
        ...a,
        countdownEnabled: enabled,
        countdownStart: enabled
          ? (a.countdownStart ?? a.countdown ?? 0)
          : a.countdownStart,
      })),
    [adversary.id, onChange]
  );

  const handleCountdownLoopChange = useCallback(
    (loop: boolean) =>
      onChange(adversary.id, a => ({ ...a, countdownLoop: loop })),
    [adversary.id, onChange]
  );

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

  const handleCountdownChange = useCallback(
    (v: number) =>
      onChange(environment.id, e => ({
        ...e,
        countdown: v,
        // Keep the reset target sensible when the GM raises it manually.
        countdownStart: v > (e.countdownStart ?? 0) ? v : e.countdownStart,
      })),
    [environment.id, onChange]
  );

  const handleCountdownEnabledChange = useCallback(
    (enabled: boolean) =>
      onChange(environment.id, e => ({
        ...e,
        countdownEnabled: enabled,
        countdownStart: enabled
          ? (e.countdownStart ?? e.countdown ?? 0)
          : e.countdownStart,
      })),
    [environment.id, onChange]
  );

  const handleCountdownLoopChange = useCallback(
    (loop: boolean) =>
      onChange(environment.id, e => ({ ...e, countdownLoop: loop })),
    [environment.id, onChange]
  );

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
