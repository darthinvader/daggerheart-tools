/**
 * Shared adversary card components and constants used by both
 * the Add Adversary Dialog and Fight Builder Wizard
 */
import {
  Crosshair,
  Heart,
  Minus,
  Plus,
  Shield,
  Sparkles,
  Swords,
  Zap,
} from 'lucide-react';
import { memo, useCallback } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { SmartTooltip } from '@/components/ui/smart-tooltip';
import { useCoarsePointer } from '@/hooks/use-mobile';
import type { Adversary } from '@/lib/schemas/adversaries';
import { cn } from '@/lib/utils';

import { BattleUnitCardShell } from './battle-unit-card-shell';
import { TIER_BG_COLORS } from './roster-cards-parts';
import { parseFearCost } from './utils';

// ============== Constants ==============

export const TIER_COLORS: Record<string, string> = {
  '1': 'bg-green-500/20 text-green-700 dark:text-green-400',
  '2': 'bg-yellow-500/20 text-yellow-700 dark:text-yellow-400',
  '3': 'bg-orange-500/20 text-orange-700 dark:text-orange-400',
  '4': 'bg-red-500/20 text-red-700 dark:text-red-400',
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

export const ROLE_CARD_COLORS: Record<
  string,
  { border: string; bg: string; badge: string }
> = {
  Solo: {
    border: 'border-l-amber-500',
    bg: 'bg-amber-500/5',
    badge: 'bg-amber-500/20 text-amber-700 dark:text-amber-400',
  },
  Leader: {
    border: 'border-l-purple-500',
    bg: 'bg-purple-500/5',
    badge: 'bg-purple-500/20 text-purple-700 dark:text-purple-400',
  },
  Bruiser: {
    border: 'border-l-red-500',
    bg: 'bg-red-500/5',
    badge: 'bg-red-500/20 text-red-700 dark:text-red-400',
  },
  Standard: {
    border: 'border-l-blue-500',
    bg: 'bg-blue-500/5',
    badge: 'bg-blue-500/20 text-blue-700 dark:text-blue-400',
  },
  Support: {
    border: 'border-l-green-500',
    bg: 'bg-green-500/5',
    badge: 'bg-green-500/20 text-green-700 dark:text-green-400',
  },
  Ranged: {
    border: 'border-l-cyan-500',
    bg: 'bg-cyan-500/5',
    badge: 'bg-cyan-500/20 text-cyan-700 dark:text-cyan-400',
  },
  Skulk: {
    border: 'border-l-slate-500',
    bg: 'bg-slate-500/5',
    badge: 'bg-slate-500/20 text-slate-700 dark:text-slate-400',
  },
  Social: {
    border: 'border-l-pink-500',
    bg: 'bg-pink-500/5',
    badge: 'bg-pink-500/20 text-pink-700 dark:text-pink-400',
  },
  Horde: {
    border: 'border-l-orange-500',
    bg: 'bg-orange-500/5',
    badge: 'bg-orange-500/20 text-orange-700 dark:text-orange-400',
  },
  Minion: {
    border: 'border-l-stone-500',
    bg: 'bg-stone-500/5',
    badge: 'bg-stone-500/20 text-stone-700 dark:text-stone-400',
  },
};

const DEFAULT_ROLE_COLORS = {
  border: 'border-l-gray-500',
  bg: 'bg-gray-500/5',
  badge: 'bg-gray-500/20 text-gray-700 dark:text-gray-400',
};

export const ROLE_POINT_COSTS: Record<string, number> = {
  Solo: 4,
  Leader: 3,
  Bruiser: 2,
  Standard: 2,
  Support: 2,
  Ranged: 2,
  Skulk: 2,
  Social: 2,
  Horde: 1,
  Minion: 1,
};

// ============== Utility Functions ==============

function getPointCost(role: string): number {
  return ROLE_POINT_COSTS[role] ?? 2;
}

function getThresholdDisplay(thresholds: Adversary['thresholds']): string {
  if (typeof thresholds === 'string') return thresholds;
  return `${thresholds.major}/${thresholds.severe}${thresholds.massive ? `/${thresholds.massive}` : ''}`;
}

// ============== Helper Components ==============

const FEATURE_TYPE_STYLES: Record<string, string> = {
  Passive: 'bg-gray-500/20 text-gray-600',
  Action: 'bg-green-500/20 text-green-600',
  Reaction: 'bg-blue-500/20 text-blue-600',
};

export type AdversaryFeature =
  | string
  | { name: string; type?: string; description?: string; isCustom?: boolean };

function parseFeature(feature: AdversaryFeature): {
  name: string;
  type: string | undefined;
  description: string | undefined;
  isCustom: boolean;
} {
  if (typeof feature === 'string') {
    return {
      name: feature.split(':')[0].trim(),
      type: undefined,
      description: feature.includes(':')
        ? feature.split(':').slice(1).join(':').trim()
        : '',
      isCustom: false,
    };
  }
  return {
    name: feature.name,
    type: feature.type,
    description: feature.description,
    isCustom: 'isCustom' in feature && Boolean(feature.isCustom),
  };
}

function FeatureBadges({
  type,
  fearCost,
  isCustom,
}: {
  type?: string;
  fearCost: number;
  isCustom: boolean;
}) {
  return (
    <>
      {type && (
        <Badge
          variant="outline"
          className={cn('text-[10px]', FEATURE_TYPE_STYLES[type])}
        >
          {type}
        </Badge>
      )}
      {fearCost > 0 && (
        <Badge
          variant="outline"
          className="border-purple-500/40 bg-purple-500/20 text-[10px] text-purple-600 dark:text-purple-400"
        >
          💀 {fearCost}
        </Badge>
      )}
      {isCustom && (
        <Badge
          variant="outline"
          className="bg-blue-500/20 text-[10px] text-blue-600"
        >
          Custom
        </Badge>
      )}
    </>
  );
}

function getInteractiveLiProps({
  isClickable,
  canAfford,
  fearCost,
  name,
  onClick,
  onKeyDown,
}: {
  isClickable: boolean;
  canAfford: boolean;
  fearCost: number;
  name: string;
  onClick: () => void;
  onKeyDown: (e: React.KeyboardEvent) => void;
}) {
  const active = isClickable && canAfford;
  return {
    className: cn(
      'bg-background/50 rounded p-2 text-sm',
      isClickable &&
        (canAfford
          ? 'cursor-pointer transition-colors hover:bg-purple-500/10'
          : 'cursor-not-allowed opacity-50')
    ),
    role: isClickable ? 'button' : undefined,
    tabIndex: isClickable ? 0 : undefined,
    'aria-disabled': isClickable && !canAfford ? true : undefined,
    'aria-label': isClickable
      ? `Spend ${fearCost} fear to activate ${name}`
      : undefined,
    onClick: active ? onClick : undefined,
    onKeyDown: active ? onKeyDown : undefined,
  };
}

function AdversaryFeatureItem({
  feature,
  fearPool,
  onSpendFear,
}: {
  feature: AdversaryFeature;
  fearPool?: number;
  onSpendFear?: (cost: number, featureName: string) => void;
}) {
  const { name, type, description, isCustom } = parseFeature(feature);
  const fearCost = description ? parseFearCost(description) : 0;
  const canAfford =
    fearCost > 0 && fearPool !== undefined && fearPool >= fearCost;
  const isClickable = fearCost > 0 && onSpendFear;

  const handleClick = useCallback(() => {
    if (isClickable && canAfford) {
      onSpendFear(fearCost, name);
    }
  }, [isClickable, canAfford, onSpendFear, fearCost, name]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (isClickable && canAfford && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        onSpendFear(fearCost, name);
      }
    },
    [isClickable, canAfford, onSpendFear, fearCost, name]
  );

  return (
    <li
      {...getInteractiveLiProps({
        isClickable: Boolean(isClickable),
        canAfford,
        fearCost,
        name,
        onClick: handleClick,
        onKeyDown: handleKeyDown,
      })}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-medium">{name}</span>
        <FeatureBadges type={type} fearCost={fearCost} isCustom={isCustom} />
      </div>
      {description && (
        <p className="text-muted-foreground mt-1 text-xs">{description}</p>
      )}
    </li>
  );
}

export function AdversaryFeatureList({
  features,
  isModified,
  fearPool,
  onSpendFear,
}: {
  features: AdversaryFeature[];
  isModified: boolean;
  fearPool?: number;
  onSpendFear?: (cost: number, featureName: string) => void;
}) {
  if (features.length === 0) return null;
  return (
    <div className="space-y-2 rounded-lg border-2 border-purple-500/20 bg-gradient-to-r from-purple-500/5 to-violet-500/5 p-3">
      <div className="flex items-center gap-2">
        <Sparkles className="size-4 text-purple-500" />
        <span className="font-semibold text-purple-600 dark:text-purple-400">
          Features
        </span>
        <Badge variant="secondary" className="text-xs">
          {features.length}
        </Badge>
        {isModified && (
          <Badge
            variant="secondary"
            className="bg-blue-500/20 text-[10px] text-blue-600"
          >
            Modified
          </Badge>
        )}
      </div>
      <ul className="space-y-2">
        {features.map((f, i) => (
          <AdversaryFeatureItem
            key={i}
            feature={f}
            fearPool={fearPool}
            onSpendFear={onSpendFear}
          />
        ))}
      </ul>
    </div>
  );
}

// ============== Quantity Controls ==============

function QuantityControls({
  selectedCount,
  canAfford,
  onIncrement,
  onDecrement,
}: {
  selectedCount: number;
  canAfford: boolean;
  onIncrement: () => void;
  onDecrement: () => void;
}) {
  const isSelected = selectedCount > 0;

  if (isSelected) {
    return (
      <div className="flex shrink-0 items-center gap-1">
        <Button
          size="icon"
          variant="outline"
          onClick={e => {
            e.stopPropagation();
            onDecrement();
          }}
          className="size-6"
        >
          <Minus className="size-2.5" />
        </Button>
        <span className="bg-primary text-primary-foreground min-w-[1.25rem] rounded px-0.5 text-center text-[10px] font-bold">
          {selectedCount}
        </span>
        <Button
          size="icon"
          variant="outline"
          onClick={e => {
            e.stopPropagation();
            onIncrement();
          }}
          className="size-6"
          disabled={!canAfford}
        >
          <Plus className="size-2.5" />
        </Button>
      </div>
    );
  }

  return (
    <div className="flex shrink-0 items-center gap-1">
      <Button
        size="icon"
        onClick={e => {
          e.stopPropagation();
          onIncrement();
        }}
        className="size-7 shrink-0"
        disabled={!canAfford}
      >
        <Plus className="size-3.5" />
      </Button>
    </div>
  );
}

// ============== Quick Stats Row ==============

/** Roster-attack-bar style stat strip; native titles keep picker tiles cheap. */
function AdversaryQuickStats({
  adversary,
  thresholdDisplay,
}: {
  adversary: Adversary;
  thresholdDisplay: string;
}) {
  return (
    <div className="bg-muted/20 flex h-7 items-center gap-1.5 overflow-hidden rounded border px-1.5 text-[10px]">
      <span
        title="HP"
        className="flex items-center gap-0.5 font-medium text-red-600 dark:text-red-400"
      >
        <Heart className="size-2.5" />
        {adversary.hp}
      </span>
      <span
        title="Stress"
        className="flex items-center gap-0.5 font-medium text-purple-600 dark:text-purple-400"
      >
        <Zap className="size-2.5" />
        {adversary.stress}
      </span>
      <span
        title="Difficulty to hit"
        className="text-muted-foreground flex items-center gap-0.5"
      >
        <Crosshair className="size-2.5" />
        {adversary.difficulty}
      </span>
      <span
        title="Thresholds (Major/Severe)"
        className="flex items-center gap-0.5 text-amber-600 dark:text-amber-400"
      >
        <Shield className="size-2.5" />
        {thresholdDisplay}
      </span>
      <span
        title={`${adversary.attack.name} (${adversary.attack.modifier}, ${adversary.attack.range})`}
        className="ml-auto flex min-w-0 items-center gap-0.5 text-orange-600 dark:text-orange-400"
      >
        <Swords className="size-2.5 shrink-0" />
        <span className="truncate">{adversary.attack.damage}</span>
      </span>
    </div>
  );
}

// ============== Card Preview Tooltip ==============

/** Hover preview so GMs can compare adversaries without opening the detail panel. */
function AdversaryCardPreview({
  adversary,
  pointCost,
  thresholdDisplay,
}: {
  adversary: Adversary;
  pointCost: number;
  thresholdDisplay: string;
}) {
  const featureNames = adversary.features
    .slice(0, 3)
    .map(f => parseFeature(f).name);
  const extraFeatures = adversary.features.length - featureNames.length;
  const experiences = adversary.experiences
    .slice(0, 2)
    .map(exp =>
      typeof exp === 'string'
        ? exp
        : `${exp.name} ${exp.bonus >= 0 ? `+${exp.bonus}` : exp.bonus}`
    );

  return (
    <div className="space-y-1.5">
      <div>
        <p className="text-[11px] font-semibold">{adversary.name}</p>
        <p className="opacity-70">
          Tier {adversary.tier} · {adversary.role} · {pointCost} BP
        </p>
      </div>
      {adversary.description ? (
        <p className="line-clamp-4 opacity-90">{adversary.description}</p>
      ) : null}
      <p>
        <span className="font-medium">Attack:</span> {adversary.attack.name} —{' '}
        {adversary.attack.modifier} · {adversary.attack.range} ·{' '}
        {adversary.attack.damage}
      </p>
      <p>
        <span className="font-medium">Thresholds:</span> {thresholdDisplay}
      </p>
      {adversary.motivesAndTactics ? (
        <p className="line-clamp-2">
          <span className="font-medium">Motives:</span>{' '}
          {adversary.motivesAndTactics}
        </p>
      ) : null}
      {experiences.length > 0 ? (
        <p>
          <span className="font-medium">Experiences:</span>{' '}
          {experiences.join(', ')}
        </p>
      ) : null}
      {featureNames.length > 0 ? (
        <p className="line-clamp-2">
          <span className="font-medium">Features:</span>{' '}
          {featureNames.join(', ')}
          {extraFeatures > 0 ? ` +${extraFeatures} more` : ''}
        </p>
      ) : null}
      <p className="opacity-60">Click for full details</p>
    </div>
  );
}

// ============== Main Card Component ==============

interface AdversarySelectCardProps {
  adversary: Adversary;
  selectedCount: number;
  canAfford?: boolean;
  showPointCost?: boolean;
  onIncrement: () => void;
  onDecrement: () => void;
}

/** Picker tile — same chrome as the roster AdversaryCard (battle-unit shell). */
export const AdversarySelectCard = memo(function AdversarySelectCard({
  adversary,
  selectedCount,
  canAfford = true,
  showPointCost = true,
  onIncrement,
  onDecrement,
}: AdversarySelectCardProps) {
  const isTouch = useCoarsePointer();
  const isSelected = selectedCount > 0;
  const roleColors = ROLE_CARD_COLORS[adversary.role] ?? DEFAULT_ROLE_COLORS;
  const pointCost = getPointCost(adversary.role);
  const thresholdDisplay = getThresholdDisplay(adversary.thresholds);

  const card = (
    <BattleUnitCardShell
      borderClass={roleColors.border}
      bgClass={roleColors.bg}
      isSelected={isSelected}
      className={cn(
        'adversary-select-card h-full',
        !canAfford && !isSelected && 'opacity-50'
      )}
    >
      <div className="mb-1 flex items-start justify-between gap-1.5">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <div
              className={cn(
                'flex size-6 shrink-0 items-center justify-center rounded text-xs',
                TIER_BG_COLORS[adversary.tier] ?? 'bg-muted'
              )}
              title={adversary.role}
            >
              {ROLE_ICONS[adversary.role] ?? '⚔️'}
            </div>
            <p className="truncate text-xs font-semibold">{adversary.name}</p>
          </div>
          <div className="mt-0.5 flex flex-wrap items-center gap-0.5">
            <Badge variant="outline" className="h-4 gap-0.5 px-1 text-[9px]">
              T{adversary.tier} {adversary.role}
            </Badge>
            {showPointCost ? (
              <Badge variant="secondary" className="h-4 px-1 text-[9px]">
                {pointCost}pt
              </Badge>
            ) : null}
          </div>
        </div>
        <QuantityControls
          selectedCount={selectedCount}
          canAfford={canAfford}
          onIncrement={onIncrement}
          onDecrement={onDecrement}
        />
      </div>
      <AdversaryQuickStats
        adversary={adversary}
        thresholdDisplay={thresholdDisplay}
      />
    </BattleUnitCardShell>
  );

  // Touch devices tap straight through to the detail panel; hover preview is desktop-only.
  if (isTouch) return card;

  return (
    <SmartTooltip
      side="right"
      className="max-w-72 p-2.5"
      content={
        <AdversaryCardPreview
          adversary={adversary}
          pointCost={pointCost}
          thresholdDisplay={thresholdDisplay}
        />
      }
    >
      <div className="h-full">{card}</div>
    </SmartTooltip>
  );
});
