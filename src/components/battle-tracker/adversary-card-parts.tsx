/**
 * Adversary card presentational sections.
 *
 * Split from roster-cards-parts.tsx so each file stays a small, scannable
 * bite: shared primitives + environment/character bodies live in
 * roster-cards-parts.tsx; the adversary-specific sections live here.
 */
import {
  Check,
  Crosshair,
  Dices,
  Heart,
  Shield,
  Sparkles,
  Swords,
  Zap,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

import type { EffectiveThresholds } from './adversary-effective-values';
import type { AttackRollResult, DamageRollResult } from './roster-cards-dice';
import {
  AttackRollDisplay,
  CardActions,
  DamageRollDisplay,
  FeatureItem,
  ROLE_ICONS,
  ThresholdsDisplay,
  TIER_BG_COLORS,
} from './roster-cards-parts';
import { CountdownControl, StatMini } from './stat-controls';
import type { AdversaryTracker } from './types';

export function AdversaryHeader({
  source,
  isSpotlight,
  effectiveDifficulty,
  hasDifficultyOverride,
  effectiveThresholds,
  hasThresholdsOverride,
  useMassiveThreshold,
  onSelect,
  onSpotlight,
  onDefeat,
  onEdit,
}: {
  source: AdversaryTracker['source'];
  isSpotlight: boolean;
  effectiveDifficulty: number;
  hasDifficultyOverride: boolean;
  effectiveThresholds: string | EffectiveThresholds;
  hasThresholdsOverride: boolean;
  useMassiveThreshold?: boolean;
  onSelect: () => void;
  onSpotlight: () => void;
  onDefeat: () => void;
  onEdit?: () => void;
}) {
  const formatThreshold = (value: number | null | undefined) => value ?? '—';
  const isStringThresholds = typeof effectiveThresholds === 'string';

  return (
    <div className="mb-1 flex items-start justify-between gap-1.5">
      <button onClick={onSelect} className="min-w-0 flex-1 text-left">
        <div className="flex items-center gap-1.5">
          <div
            className={cn(
              'flex size-6 shrink-0 items-center justify-center rounded text-xs',
              TIER_BG_COLORS[source.tier] ?? 'bg-muted'
            )}
            title={source.role}
          >
            {ROLE_ICONS[source.role] ?? '⚔️'}
          </div>
          <p className="truncate text-xs font-semibold">{source.name}</p>
          {isSpotlight && (
            <Badge className="h-4 border-amber-400/50 bg-amber-500/15 px-1 text-[9px] text-amber-600 dark:text-amber-400">
              <Sparkles className="mr-0.5 size-2.5" />
            </Badge>
          )}
        </div>
        <div className="mt-0.5 flex flex-wrap items-center gap-0.5">
          <Badge variant="outline" className="h-4 gap-0.5 px-1 text-[9px]">
            T{source.tier} {source.role}
          </Badge>
          <Tooltip>
            <TooltipTrigger asChild>
              <Badge
                variant="outline"
                className={cn(
                  'h-4 gap-0.5 px-1 text-[9px]',
                  hasDifficultyOverride &&
                    'bg-blue-500/15 text-blue-600 dark:text-blue-400'
                )}
              >
                <Crosshair className="size-2.5" />
                {effectiveDifficulty}
                {hasDifficultyOverride && (
                  <span className="text-[10px]">*</span>
                )}
              </Badge>
            </TooltipTrigger>
            <TooltipContent>
              Difficulty to hit
              {hasDifficultyOverride && ` (modified from ${source.difficulty})`}
            </TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Badge
                variant="outline"
                className={cn(
                  'h-4 gap-0.5 border-orange-500/40 px-1 text-[9px] text-orange-600 dark:text-orange-400',
                  hasThresholdsOverride && 'bg-blue-500/15'
                )}
              >
                <Shield className="size-2.5" />
                {isStringThresholds
                  ? effectiveThresholds
                  : `${formatThreshold(effectiveThresholds.major)}/${formatThreshold(effectiveThresholds.severe)}${useMassiveThreshold && effectiveThresholds.massive != null ? `/${formatThreshold(effectiveThresholds.massive)}` : ''}`}
                {hasThresholdsOverride && (
                  <span className="text-[10px]">*</span>
                )}
              </Badge>
            </TooltipTrigger>
            <TooltipContent>
              Thresholds (Major / Severe
              {useMassiveThreshold ? ' / Massive' : ''})
              {hasThresholdsOverride && (
                <span className="block text-xs text-blue-400">Modified</span>
              )}
            </TooltipContent>
          </Tooltip>
        </div>
      </button>
      <CardActions
        isSpotlight={isSpotlight}
        onSpotlight={onSpotlight}
        onDefeat={onDefeat}
        onEdit={onEdit}
      />
    </div>
  );
}

export function AdversaryStatsRow({
  adversary,
  onChange,
}: {
  adversary: AdversaryTracker;
  onChange: (id: string, fn: (a: AdversaryTracker) => AdversaryTracker) => void;
}) {
  return (
    <div className="mb-1 grid grid-cols-2 gap-1">
      <StatMini
        label="HP"
        value={adversary.hp.current}
        max={adversary.hp.max}
        colorClass="text-red-600 dark:text-red-400"
        icon={<Heart className="size-3" />}
        onChange={v =>
          onChange(adversary.id, a => ({
            ...a,
            hp: { ...a.hp, current: v },
          }))
        }
      />
      <StatMini
        label="Stress"
        value={adversary.stress.current}
        max={adversary.stress.max}
        colorClass="text-purple-600 dark:text-purple-400"
        icon={<Zap className="size-3" />}
        onChange={v =>
          onChange(adversary.id, a => ({
            ...a,
            stress: { ...a.stress, current: v },
          }))
        }
      />
    </div>
  );
}

export function AdversaryAttackBar({
  effectiveAttack,
  hasAttackOverride,
  hasThresholdsOverride,
  effectiveThresholds,
  useMassiveThreshold,
  attackRoll,
  damageRoll,
  isRolling,
  isDamageRolling,
  rollAttackAction,
  rollDamageAction,
  attackMod,
}: {
  effectiveAttack: AdversaryTracker['source']['attack'];
  hasAttackOverride: boolean;
  hasThresholdsOverride: boolean;
  effectiveThresholds: AdversaryTracker['source']['thresholds'];
  useMassiveThreshold?: boolean;
  attackRoll: AttackRollResult | null;
  damageRoll: DamageRollResult | null;
  isRolling: boolean;
  isDamageRolling: boolean;
  rollAttackAction: () => void;
  rollDamageAction: () => void;
  attackMod: number;
}) {
  return (
    <div className="bg-muted/20 mb-1 space-y-1 rounded border p-1.5 text-[10px]">
      <div className="flex items-center justify-between gap-2">
        <Tooltip>
          <TooltipTrigger asChild>
            <div
              className={cn(
                'text-muted-foreground flex min-w-0 flex-1 items-center gap-1',
                hasAttackOverride && 'text-blue-600 dark:text-blue-400'
              )}
            >
              <Swords className="size-3 shrink-0 text-red-500" />
              <span className="text-foreground truncate font-medium">
                {effectiveAttack.name}
              </span>
              {hasAttackOverride && <span className="text-[10px]">*</span>}
            </div>
          </TooltipTrigger>
          <TooltipContent>
            Attack: {effectiveAttack.name} ({effectiveAttack.modifier},{' '}
            {effectiveAttack.range}, {effectiveAttack.damage})
            {hasAttackOverride && (
              <span className="block text-xs text-blue-400">Modified</span>
            )}
          </TooltipContent>
        </Tooltip>

        <div className="flex shrink-0 items-center gap-1">
          <span className="text-muted-foreground hidden sm:inline">
            {effectiveAttack.modifier}
          </span>
          <span className="text-muted-foreground hidden sm:inline">·</span>
          <span className="text-muted-foreground hidden sm:inline">
            {effectiveAttack.range}
          </span>
          <span className="text-muted-foreground hidden sm:inline">·</span>
          <span className="shrink-0 font-medium text-red-600 dark:text-red-400">
            {effectiveAttack.damage}
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2">
        <ThresholdsDisplay
          thresholds={effectiveThresholds}
          hasOverride={hasThresholdsOverride}
          useMassive={useMassiveThreshold}
        />

        <div className="flex shrink-0 items-center gap-1">
          {attackRoll && !isRolling && (
            <AttackRollDisplay result={attackRoll} />
          )}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                size="sm"
                variant="ghost"
                className="hover:bg-primary/10 h-7 w-7 p-0"
                onClick={rollAttackAction}
                disabled={isRolling}
              >
                <Dices
                  className={cn(
                    'size-4 text-red-500',
                    isRolling && 'animate-spin'
                  )}
                />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              Roll attack (d20{attackMod >= 0 ? '+' : ''}
              {attackMod})
            </TooltipContent>
          </Tooltip>

          {damageRoll && !isDamageRolling && (
            <DamageRollDisplay result={damageRoll} />
          )}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                size="sm"
                variant="ghost"
                className="h-7 w-7 p-0 hover:bg-orange-500/10"
                onClick={rollDamageAction}
                disabled={isDamageRolling}
              >
                <Dices
                  className={cn(
                    'size-4 text-orange-500',
                    isDamageRolling && 'animate-spin'
                  )}
                />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              Roll damage ({effectiveAttack.damage})
            </TooltipContent>
          </Tooltip>
        </div>
      </div>
    </div>
  );
}

export function AdversaryFeaturesTooltip({
  features,
  hasOverride,
}: {
  features: AdversaryTracker['source']['features'];
  hasOverride: boolean;
}) {
  if (features.length === 0) return null;
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div
          className={cn(
            'mb-2 cursor-help rounded-lg border border-purple-500/15 bg-purple-500/5 p-2 text-xs',
            hasOverride && 'border-blue-500/30'
          )}
        >
          <div className="flex items-center gap-1 text-purple-700 dark:text-purple-400">
            <Zap className="size-3" />
            <span className="font-medium">{features.length} Features</span>
            {hasOverride && (
              <span className="text-[10px] text-blue-400">*</span>
            )}
            <span className="text-muted-foreground ml-1 text-[10px]">
              hover for details
            </span>
          </div>
        </div>
      </TooltipTrigger>
      <TooltipContent side="right" className="max-w-sm p-3">
        <div className="space-y-2">
          {features.map((feature, idx) => (
            <FeatureItem key={idx} feature={feature} />
          ))}
        </div>
      </TooltipContent>
    </Tooltip>
  );
}

export function AdversaryActionFooter({
  countdown,
  countdownEnabled,
  hasActedThisRound,
  onCountdownChange,
  onCountdownEnabledChange,
  onToggleActed,
}: {
  countdown: number;
  countdownEnabled: boolean;
  hasActedThisRound: boolean;
  onCountdownChange: (v: number) => void;
  onCountdownEnabledChange: (enabled: boolean) => void;
  onToggleActed: () => void;
}) {
  return (
    <>
      <CountdownControl
        value={countdown}
        enabled={countdownEnabled}
        onChange={onCountdownChange}
        onEnabledChange={onCountdownEnabledChange}
      />
      <div className="mt-2 flex items-center">
        <Button
          size="sm"
          variant={hasActedThisRound ? 'default' : 'outline'}
          className={cn(
            'h-7 gap-1.5 text-xs transition-all',
            hasActedThisRound &&
              'border-green-500/50 bg-green-500/15 text-green-700 hover:bg-green-500/25 hover:text-green-800 dark:text-green-400'
          )}
          onClick={onToggleActed}
        >
          <Check className="size-3" />
          {hasActedThisRound ? 'Acted' : 'Mark acted'}
        </Button>
      </div>
    </>
  );
}
