/**
 * Shared presentational primitives + character/environment card sections
 * for roster cards. Adversary-specific sections live in
 * adversary-card-parts.tsx.
 */
import {
  Crosshair,
  Heart,
  MapPin,
  Pencil,
  RotateCcw,
  Shield,
  Skull,
  Sparkles,
  Star,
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

import type { AttackRollResult, DamageRollResult } from './roster-cards-dice';
import { StatMini } from './stat-controls';
import type { CharacterTracker, EnvironmentTracker } from './types';
import { parseFearCost } from './utils';

// ============== Style Constants ==============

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

function StatBadge({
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

// ============== Character Card Body ==============

export function CharacterHeader({
  character,
  isSpotlight,
  isReadOnly,
  useMassiveThreshold,
  onSelect,
  onSpotlight,
  onDefeat,
}: {
  character: CharacterTracker;
  isSpotlight: boolean;
  isReadOnly: boolean;
  useMassiveThreshold?: boolean;
  onSelect: () => void;
  onSpotlight: () => void;
  onDefeat: () => void;
}) {
  return (
    <div className="mb-1 flex items-start justify-between gap-1">
      <button onClick={onSelect} className="min-w-0 flex-1 text-left">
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
        onSpotlight={onSpotlight}
        onDefeat={onDefeat}
      />
    </div>
  );
}

export function CharacterStatsGrid({
  character,
  isReadOnly,
  onHpChange,
  onStressChange,
}: {
  character: CharacterTracker;
  isReadOnly: boolean;
  onHpChange: (value: number) => void;
  onStressChange: (value: number) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-1">
      <StatMini
        label="HP"
        value={character.hp.current}
        max={character.hp.max}
        colorClass="text-red-600 dark:text-red-400"
        icon={<Heart className="size-2.5" />}
        readOnly={isReadOnly}
        variant="compact"
        onChange={onHpChange}
      />
      <StatMini
        label="Stress"
        value={character.stress.current}
        max={character.stress.max}
        colorClass="text-purple-600 dark:text-purple-400"
        icon={<Zap className="size-2.5" />}
        readOnly={isReadOnly}
        variant="compact"
        onChange={onStressChange}
      />
    </div>
  );
}
