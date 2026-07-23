/**
 * Shared presentational primitives + environment parts for roster cards.
 *
 * Adversary-specific sections live in adversary-card-parts.tsx; the character
 * card body is inlined into the roster-cards.tsx shell.
 */
import {
  MapPin,
  Pencil,
  RotateCcw,
  Shield,
  Skull,
  Sparkles,
  Trash2,
  TreePine,
  Zap,
} from 'lucide-react';
import type { ReactNode } from 'react';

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
import type { EnvironmentTracker } from './types';
import { parseFearCost } from './utils';

// ============== Style Constants ==============

export const TIER_BORDER_COLORS: Record<string, string> = {
  '1': 'border-l-emerald-500',
  '2': 'border-l-yellow-500',
  '3': 'border-l-orange-500',
  '4': 'border-l-red-500',
};

export const TIER_STRIPE_COLORS: Record<string, string> = {
  '1': 'bg-emerald-500',
  '2': 'bg-yellow-500',
  '3': 'bg-orange-500',
  '4': 'bg-red-500',
};

export function battleRosterCardClass({
  isSelected,
  isSpotlight,
  className,
}: {
  isSelected?: boolean;
  isSpotlight?: boolean;
  className?: string;
}) {
  return cn(
    'battle-roster-card group relative flex gap-1.5 rounded-lg p-2 transition-colors',
    isSelected && 'ring-primary/50 ring-1',
    isSpotlight && 'ring-1 ring-amber-400/60',
    className
  );
}

export function BattleRosterStripe({ className }: { className: string }) {
  return (
    <div
      className={cn(
        'battle-roster-card__stripe w-0.5 shrink-0 self-stretch rounded-full',
        className
      )}
      aria-hidden
    />
  );
}

export const TIER_BG_COLORS: Record<string, string> = {
  '1': 'bg-emerald-500/10',
  '2': 'bg-yellow-500/10',
  '3': 'bg-orange-500/10',
  '4': 'bg-red-500/10',
};

export const ROLE_ICONS: Record<string, string> = {
  Bruiser: '💪',
  Horde: '👥',
  Leader: '👑',
  Minion: '🐀',
  Ranged: '🎯',
  Skulk: '🥷',
  Social: '💬',
  Solo: '⭐',
  Standard: '⚔️',
  Support: '🛡️',
};

const TYPE_ICONS: Record<string, string> = {
  Wilderness: '🌲',
  Urban: '🏛️',
  Dungeon: '🏰',
  Supernatural: '✨',
  Aquatic: '🌊',
  Social: '💬',
};

const FEATURE_TYPE_STYLES: Record<string, string> = {
  Passive: 'bg-gray-500/15 text-gray-600 dark:text-gray-400',
  Action: 'bg-green-500/15 text-green-600 dark:text-green-400',
  Reaction: 'bg-blue-500/15 text-blue-600 dark:text-blue-400',
};

// ============== Dice Roll Display Components ==============

export function AttackRollDisplay({ result }: { result: AttackRollResult }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div
          className={cn(
            'flex h-7 min-w-[2.5rem] items-center justify-center rounded-md px-1.5 font-mono text-xs font-bold transition-all',
            result.roll === 20 && 'bg-green-500 text-white',
            result.roll === 1 && 'bg-red-500 text-white',
            result.roll !== 20 &&
              result.roll !== 1 &&
              'bg-primary/15 text-primary'
          )}
        >
          {result.total}
        </div>
      </TooltipTrigger>
      <TooltipContent>
        <div className="text-center">
          <div className="font-mono">
            🎲 {result.roll} ({result.modStr}) = {result.total}
          </div>
          {result.roll === 20 && (
            <div className="font-bold text-green-400">CRITICAL!</div>
          )}
          {result.roll === 1 && (
            <div className="font-bold text-red-400">Fumble!</div>
          )}
        </div>
      </TooltipContent>
    </Tooltip>
  );
}

export function DamageRollDisplay({ result }: { result: DamageRollResult }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div className="flex h-7 min-w-[2.5rem] items-center justify-center rounded-md bg-orange-500/15 px-1.5 font-mono text-xs font-bold text-orange-600 transition-all dark:text-orange-400">
          {result.total}
        </div>
      </TooltipTrigger>
      <TooltipContent>
        <div className="text-center">
          <div className="font-mono">
            🎲 [{result.rolls.join(', ')}]{' '}
            {result.bonus !== 0
              ? (result.bonus > 0 ? '+' : '') + result.bonus
              : ''}{' '}
            = {result.total}
          </div>
          <div className="text-xs text-orange-400">Damage ({result.dice})</div>
        </div>
      </TooltipContent>
    </Tooltip>
  );
}

// ============== Feature Item Display ==============

export function FeatureItem({
  feature,
}: {
  feature:
    | string
    | {
        name: string;
        type?: string;
        description?: string;
        id?: string;
        isCustom?: boolean;
      };
}) {
  const isString = typeof feature === 'string';
  const name = isString ? feature : feature.name;
  const type = isString ? null : feature.type;
  const description = isString ? '' : feature.description;
  const isCustom = !isString && 'isCustom' in feature && feature.isCustom;

  const fearCost = description ? parseFearCost(description) : 0;

  return (
    <div className="text-xs">
      <div className="flex items-center gap-1.5">
        <span
          className={cn(
            'rounded px-1 py-0.5 text-[10px] font-semibold tracking-wide uppercase',
            type
              ? FEATURE_TYPE_STYLES[type]
              : 'bg-purple-500/15 text-purple-600 dark:text-purple-400'
          )}
        >
          {type || 'Feature'}
        </span>
        <span className="font-semibold">{name}</span>
        {fearCost > 0 && (
          <span className="rounded bg-purple-600/15 px-1.5 py-0.5 text-[10px] font-medium text-purple-500">
            💀 {fearCost}
          </span>
        )}
        {isCustom && (
          <span className="rounded bg-blue-500/15 px-1.5 py-0.5 text-[10px] font-medium text-blue-600 dark:text-blue-400">
            Custom
          </span>
        )}
      </div>
      {description && (
        <p className="text-muted-foreground mt-0.5 leading-snug">
          {description}
        </p>
      )}
    </div>
  );
}

// ============== Shared Sub-Components ==============

export function StatBadge({
  icon,
  value,
  tooltip,
  className,
}: {
  icon: ReactNode;
  value: ReactNode;
  tooltip: ReactNode;
  className?: string;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Badge
          variant="outline"
          className={cn('h-5 gap-0.5 text-xs', className)}
        >
          {icon}
          {value}
        </Badge>
      </TooltipTrigger>
      <TooltipContent>{tooltip}</TooltipContent>
    </Tooltip>
  );
}

export function ThresholdsDisplay({
  thresholds,
  hasOverride,
  useMassive,
}: {
  thresholds: string | EffectiveThresholds;
  hasOverride: boolean;
  useMassive?: boolean;
}) {
  const isString = typeof thresholds === 'string';
  const formatValue = (value: number | null | undefined) => value ?? '—';
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div
          className={cn(
            'text-muted-foreground flex items-center gap-1 text-xs',
            hasOverride && 'text-blue-600 dark:text-blue-400'
          )}
        >
          <Shield className="size-3 shrink-0 text-blue-500" />
          <span className="hidden sm:inline">Thresholds:</span>
          <span className="text-yellow-600 dark:text-yellow-400">
            {isString ? thresholds : formatValue(thresholds.major)}
          </span>
          {!isString && (
            <>
              <span>/</span>
              <span className="text-red-600 dark:text-red-400">
                {formatValue(thresholds.severe)}
              </span>
              {useMassive && thresholds.massive != null && (
                <>
                  <span>/</span>
                  <span className="text-purple-600 dark:text-purple-400">
                    {formatValue(thresholds.massive)}
                  </span>
                </>
              )}
            </>
          )}
          {hasOverride && <span className="text-[10px]">*</span>}
        </div>
      </TooltipTrigger>
      <TooltipContent>
        Major / Severe
        {useMassive && !isString && thresholds.massive ? ' / Massive' : ''}{' '}
        damage thresholds
        {hasOverride && (
          <span className="block text-xs text-blue-400">Modified</span>
        )}
      </TooltipContent>
    </Tooltip>
  );
}

export function CardActions({
  isSpotlight,
  onSpotlight,
  onDefeat,
  onEdit,
  variant = 'active',
  onRevive,
  onPermanentlyRemove,
}: {
  isSpotlight: boolean;
  onSpotlight: () => void;
  onDefeat?: () => void;
  onEdit?: () => void;
  variant?: 'active' | 'graveyard';
  onRevive?: () => void;
  onPermanentlyRemove?: () => void;
}) {
  if (variant === 'graveyard') {
    return (
      <div className="flex items-center gap-0.5">
        <Button
          size="icon"
          variant="ghost"
          className="size-6 text-emerald-600 hover:bg-emerald-500/10"
          onClick={onRevive}
          title="Revive"
          aria-label="Revive"
        >
          <RotateCcw className="size-3.5" />
        </Button>
        <Button
          size="icon"
          variant="ghost"
          className="hover:bg-destructive/10 hover:text-destructive size-6"
          onClick={onPermanentlyRemove}
          title="Remove permanently"
          aria-label="Remove permanently"
        >
          <Trash2 className="size-3.5" />
        </Button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-0.5">
      <Button
        size="icon"
        variant="ghost"
        className={cn(
          'size-6 hover:bg-amber-500/10',
          isSpotlight && 'text-amber-500'
        )}
        onClick={onSpotlight}
        title="Set spotlight"
        aria-label="Set spotlight"
      >
        <Sparkles className="size-3.5" />
      </Button>
      {onEdit && (
        <Button
          size="icon"
          variant="ghost"
          className="hover:bg-muted size-6"
          onClick={onEdit}
          title="Edit"
          aria-label="Edit"
        >
          <Pencil className="size-3.5" />
        </Button>
      )}
      {onDefeat ? (
        <Button
          size="icon"
          variant="ghost"
          className="hover:bg-muted-foreground/15 size-6"
          onClick={onDefeat}
          title="Send to graveyard"
          aria-label="Send to graveyard"
        >
          <Skull className="size-3.5" />
        </Button>
      ) : null}
    </div>
  );
}

// ============== Environment Card Body ==============

export function EnvironmentHeader({
  source,
  isSpotlight,
  onSelect,
  onSpotlight,
  onDefeat,
  onEdit,
}: {
  source: EnvironmentTracker['source'];
  isSpotlight: boolean;
  onSelect: () => void;
  onSpotlight: () => void;
  onDefeat: () => void;
  onEdit?: () => void;
}) {
  return (
    <div className="mb-2.5 flex items-start justify-between gap-2">
      <button onClick={onSelect} className="min-w-0 flex-1 text-left">
        <div className="flex items-center gap-2">
          <div className="flex size-7 shrink-0 items-center justify-center rounded-md bg-emerald-500/15 text-sm">
            {TYPE_ICONS[source.type] ?? (
              <TreePine className="size-4 text-emerald-600 dark:text-emerald-400" />
            )}
          </div>
          <p className="truncate font-semibold">{source.name}</p>
          {isSpotlight && (
            <Badge className="border-amber-400/50 bg-amber-500/15 text-[10px] text-amber-600 dark:text-amber-400">
              <Sparkles className="mr-0.5 size-3" />
              Spotlight
            </Badge>
          )}
        </div>
        <div className="mt-1.5 flex flex-wrap items-center gap-1">
          <Badge variant="outline" className="h-5 text-xs">
            T{source.tier}
          </Badge>
          <Badge variant="outline" className="h-5 gap-0.5 text-xs">
            <MapPin className="size-3" />
            {source.type}
          </Badge>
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

export function EnvironmentFeaturesSummary({
  environment,
}: {
  environment: EnvironmentTracker;
}) {
  const source = environment.source;
  const activeFeatures = environment.features.filter(f => f.active).length;
  return (
    <div className="bg-muted/20 mb-2.5 space-y-1 rounded-lg border p-2 text-xs">
      <div className="text-muted-foreground flex items-center gap-1.5">
        <Zap className="size-3 shrink-0 text-purple-500" />
        <span className="text-foreground font-medium">
          {activeFeatures}/{environment.features.length}
        </span>
        <span>features active</span>
      </div>
      {source.impulses && source.impulses.length > 0 && (
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="text-muted-foreground flex items-center gap-1.5 truncate">
              <Sparkles className="size-3 shrink-0 text-amber-500" />
              <span className="truncate">
                {source.impulses.slice(0, 2).join(', ')}
              </span>
              {source.impulses.length > 2 && (
                <span>+{source.impulses.length - 2}</span>
              )}
            </div>
          </TooltipTrigger>
          <TooltipContent>
            Impulses: {source.impulses.join(', ')}
          </TooltipContent>
        </Tooltip>
      )}
    </div>
  );
}
