/**
 * Roster cards — battle tracker character / adversary / environment cards.
 *
 * Thin shell: each exported card composes parts from roster-cards-parts and
 * feeds adversary roll state from use-adversary-roll-state. Pure dice helpers
 * live in roster-cards-dice.
 */
import {
  Check,
  Crosshair,
  Heart,
  Shield,
  Sparkles,
  Star,
  Zap,
} from 'lucide-react';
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
import {
  CardActions,
  EnvironmentFeaturesSummary,
  EnvironmentHeader,
  StatBadge,
  TIER_BORDER_COLORS,
} from './roster-cards-parts';
import { CountdownControl, StatMini } from './stat-controls';
import type {
  AdversaryTracker,
  CharacterTracker,
  EnvironmentTracker,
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
  onRemove,
  onSpotlight,
  onChange,
}: {
  character: CharacterTracker;
  isSelected: boolean;
  isSpotlight: boolean;
  useMassiveThreshold?: boolean;
  onSelect: (character: CharacterTracker) => void;
  onRemove: (character: CharacterTracker) => void;
  onSpotlight: (character: CharacterTracker) => void;
  onChange: (id: string, fn: (c: CharacterTracker) => CharacterTracker) => void;
}) {
  const isReadOnly = character.isLinkedCharacter === true;

  const handleSelectClick = useCallback(
    () => onSelect(character),
    [onSelect, character]
  );
  const handleRemoveClick = useCallback(
    () => onRemove(character),
    [onRemove, character]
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
    <div
      className={cn(
        'group bg-card relative overflow-hidden rounded-xl border p-3 transition-all duration-200',
        'hover:border-blue-500/30 hover:shadow-md',
        'border-l-4 border-l-blue-500',
        isSelected && 'ring-primary shadow-md ring-2',
        isSpotlight && 'shadow-lg ring-2 shadow-amber-400/10 ring-amber-400'
      )}
    >
      {isSpotlight && (
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-amber-400/5 to-transparent" />
      )}
      <div className="relative">
        <div className="mb-2.5 flex items-start justify-between gap-2">
          <button
            onClick={handleSelectClick}
            className="min-w-0 flex-1 text-left"
          >
            <div className="flex items-center gap-2">
              <div className="flex size-7 shrink-0 items-center justify-center rounded-md bg-blue-500/15 text-sm">
                {isReadOnly ? '👤' : '🧙'}
              </div>
              <p className="truncate font-semibold">{character.name}</p>
              {isReadOnly && (
                <Badge variant="secondary" className="text-[10px]">
                  Live
                </Badge>
              )}
              {isSpotlight && (
                <Badge className="border-amber-400/50 bg-amber-500/15 text-[10px] text-amber-600 dark:text-amber-400">
                  <Sparkles className="mr-0.5 size-3" />
                  Spotlight
                </Badge>
              )}
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-1">
              <StatBadge
                icon={<Shield className="size-3" />}
                value={character.evasion ?? '—'}
                tooltip="Evasion (Difficulty to hit)"
              />
              {character.armorScore !== undefined &&
                character.armorScore > 0 && (
                  <StatBadge
                    icon={<Shield className="size-3" />}
                    value={
                      character.armorSlots
                        ? `${character.armorSlots.current}/${character.armorSlots.max}`
                        : character.armorScore
                    }
                    tooltip="Armor Slots (Current / Max)"
                    className="border-yellow-500/40 text-yellow-600 dark:text-yellow-400"
                  />
                )}
              {character.thresholds && (
                <StatBadge
                  icon={<Crosshair className="size-3" />}
                  value={
                    <>
                      {character.thresholds.major}/{character.thresholds.severe}
                      {useMassiveThreshold &&
                        character.thresholds.massive &&
                        `/${character.thresholds.massive}`}
                    </>
                  }
                  tooltip={`Thresholds (Major / Severe${useMassiveThreshold ? ' / Massive' : ''})`}
                  className="border-orange-500/40 text-orange-600 dark:text-orange-400"
                />
              )}
              {character.hope && (
                <StatBadge
                  icon={<Star className="size-3" />}
                  value={`${character.hope.current}/${character.hope.max}`}
                  tooltip="Hope (Current / Max)"
                  className="border-amber-500/40 text-amber-600 dark:text-amber-400"
                />
              )}
            </div>
          </button>
          <CardActions
            isSpotlight={isSpotlight}
            onSpotlight={handleSpotlightClick}
            onRemove={handleRemoveClick}
          />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <StatMini
            label="HP"
            value={character.hp.current}
            max={character.hp.max}
            colorClass="text-red-600 dark:text-red-400"
            icon={<Heart className="size-3" />}
            readOnly={isReadOnly}
            onChange={handleHpChange}
          />
          <StatMini
            label="Stress"
            value={character.stress.current}
            max={character.stress.max}
            colorClass="text-purple-600 dark:text-purple-400"
            icon={<Zap className="size-3" />}
            readOnly={isReadOnly}
            onChange={handleStressChange}
          />
        </div>
      </div>
    </div>
  );
});

export const AdversaryCard = memo(function AdversaryCard({
  adversary,
  isSelected,
  isSpotlight,
  useMassiveThreshold,
  onSelect,
  onRemove,
  onSpotlight,
  onChange,
  onEdit,
}: {
  adversary: AdversaryTracker;
  isSelected: boolean;
  isSpotlight: boolean;
  useMassiveThreshold?: boolean;
  onSelect: (adversary: AdversaryTracker) => void;
  onRemove: (adversary: AdversaryTracker) => void;
  onSpotlight: (adversary: AdversaryTracker) => void;
  onChange: (id: string, fn: (a: AdversaryTracker) => AdversaryTracker) => void;
  onEdit?: (adversary: AdversaryTracker) => void;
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
  });

  const handleSelectClick = useCallback(
    () => onSelect(adversary),
    [onSelect, adversary]
  );
  const handleRemoveClick = useCallback(
    () => onRemove(adversary),
    [onRemove, adversary]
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
    (v: number) => onChange(adversary.id, a => ({ ...a, countdown: v })),
    [adversary.id, onChange]
  );

  const handleCountdownEnabledChange = useCallback(
    (enabled: boolean) =>
      onChange(adversary.id, a => ({ ...a, countdownEnabled: enabled })),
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

  const tierBorder = TIER_BORDER_COLORS[source.tier] ?? 'border-l-gray-500';

  return (
    <div
      className={cn(
        'group bg-card relative overflow-hidden rounded-xl border p-3 transition-all duration-200',
        'hover:shadow-md',
        'border-l-4',
        tierBorder,
        isSelected && 'ring-primary shadow-md ring-2',
        isSpotlight && 'shadow-lg ring-2 shadow-amber-400/10 ring-amber-400',
        adversary.hasActedThisRound && 'opacity-60 grayscale-[0.3]'
      )}
    >
      {isSpotlight && (
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-amber-400/5 to-transparent" />
      )}

      {adversary.hasActedThisRound && (
        <div className="pointer-events-none absolute top-3 right-3">
          <div className="flex size-8 items-center justify-center rounded-full bg-green-500/20">
            <Check className="size-5 text-green-500" />
          </div>
        </div>
      )}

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
          onRemove={handleRemoveClick}
          onEdit={onEdit ? handleEditClick : undefined}
        />
        <AdversaryStatsRow adversary={adversary} onChange={onChange} />
        <AdversaryAttackBar
          effectiveAttack={effectiveAttack}
          hasAttackOverride={hasAttackOverride}
          hasThresholdsOverride={hasThresholdsOverride}
          effectiveThresholds={effectiveThresholds}
          useMassiveThreshold={useMassiveThreshold}
          attackRoll={rollState.attackRoll}
          damageRoll={rollState.damageRoll}
          isRolling={rollState.isRolling}
          isDamageRolling={rollState.isDamageRolling}
          rollAttackAction={rollState.rollAttackAction}
          rollDamageAction={rollState.rollDamageAction}
          attackMod={rollState.attackMod}
        />
        <AdversaryFeaturesTooltip
          features={effectiveFeatures}
          hasOverride={hasFeaturesOverride}
        />
        <AdversaryActionFooter
          countdown={countdown}
          countdownEnabled={adversary.countdownEnabled ?? false}
          hasActedThisRound={adversary.hasActedThisRound ?? false}
          onCountdownChange={handleCountdownChange}
          onCountdownEnabledChange={handleCountdownEnabledChange}
          onToggleActed={handleToggleActed}
        />
      </div>
    </div>
  );
});

export const EnvironmentCard = memo(function EnvironmentCard({
  environment,
  isSelected,
  isSpotlight,
  onSelect,
  onRemove,
  onSpotlight,
  onChange,
  onEdit,
}: {
  environment: EnvironmentTracker;
  isSelected: boolean;
  isSpotlight: boolean;
  onSelect: () => void;
  onRemove: () => void;
  onSpotlight: () => void;
  onChange: (
    id: string,
    fn: (e: EnvironmentTracker) => EnvironmentTracker
  ) => void;
  onEdit?: () => void;
}) {
  const countdown = environment.countdown ?? 0;

  const handleCountdownChange = useCallback(
    (v: number) => onChange(environment.id, e => ({ ...e, countdown: v })),
    [environment.id, onChange]
  );

  const handleCountdownEnabledChange = useCallback(
    (enabled: boolean) =>
      onChange(environment.id, e => ({ ...e, countdownEnabled: enabled })),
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
          onRemove={onRemove}
          onEdit={onEdit}
        />
        <EnvironmentFeaturesSummary environment={environment} />
        <CountdownControl
          value={countdown}
          enabled={environment.countdownEnabled ?? false}
          onChange={handleCountdownChange}
          onEnabledChange={handleCountdownEnabledChange}
        />
      </div>
    </div>
  );
});
