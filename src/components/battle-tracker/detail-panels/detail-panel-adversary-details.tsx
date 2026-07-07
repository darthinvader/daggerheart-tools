/**
 * Battle tracker detail panel — Adversary details.
 *
 * Header (tier/role/difficulty), massive-threshold notice, and the
 * AdversaryDetails orchestrator composing the shared adversary blocks.
 */
import { Crosshair, Target } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

import { AdversaryFeatureList } from '../adversary-card-shared';
import { getAdversaryEffectiveValues } from '../adversary-effective-values';
import type { AdversaryTracker } from '../types';
import {
  AdversaryAttackInfo,
  AdversaryStatGrid,
  AdversaryThresholdsDisplay,
} from './detail-panel-adversary-blocks';
import { NotesField } from './detail-panel-shared';
import { ROLE_ICONS, TIER_COLORS } from './detail-panel-styles';

export function AdversaryDetails({
  item,
  useMassiveThreshold,
  onChange,
  fearPool,
  onSpendFear,
}: {
  item: AdversaryTracker;
  useMassiveThreshold?: boolean;
  onChange: (id: string, fn: (a: AdversaryTracker) => AdversaryTracker) => void;
  fearPool?: number;
  onSpendFear?: (cost: number, featureName: string) => void;
}) {
  const {
    effectiveAttack,
    effectiveThresholds,
    effectiveFeatures,
    effectiveDifficulty,
    hasModifications,
  } = getAdversaryEffectiveValues(item);

  // Get massive threshold value for display
  const massiveThreshold =
    typeof effectiveThresholds === 'string'
      ? null
      : effectiveThresholds.massive;

  return (
    <div className="space-y-4">
      <AdversaryHeaderSection
        item={item}
        effectiveDifficulty={effectiveDifficulty}
        hasModifications={hasModifications}
      />

      <AdversaryStatGrid hp={item.hp} stress={item.stress} />
      <AdversaryAttackInfo
        attack={effectiveAttack}
        isModified={!!item.attackOverride}
      />
      <AdversaryThresholdsDisplay
        thresholds={effectiveThresholds}
        isModified={!!item.thresholdsOverride}
        useMassiveThreshold={useMassiveThreshold}
      />
      <AdversaryMassiveThresholdNotice
        massiveThreshold={massiveThreshold}
        useMassiveThreshold={useMassiveThreshold}
      />
      <AdversaryFeatureList
        features={effectiveFeatures}
        isModified={!!item.featuresOverride}
        fearPool={fearPool}
        onSpendFear={onSpendFear}
      />

      <NotesField
        value={item.notes}
        onChange={v => onChange(item.id, a => ({ ...a, notes: v }))}
      />
    </div>
  );
}

function AdversaryMassiveThresholdNotice({
  massiveThreshold,
  useMassiveThreshold,
}: {
  massiveThreshold?: number | null;
  useMassiveThreshold?: boolean;
}) {
  if (!useMassiveThreshold || massiveThreshold == null) return null;
  return (
    <div className="flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-2">
      <Target className="size-4 text-red-500" />
      <div>
        <p className="text-sm font-medium text-red-600 dark:text-red-400">
          Massive Threshold Active
        </p>
        <p className="text-muted-foreground text-xs">
          {massiveThreshold}+ damage = mark 4 HP
        </p>
      </div>
    </div>
  );
}

function AdversaryHeaderSection({
  item,
  effectiveDifficulty,
  hasModifications,
}: {
  item: AdversaryTracker;
  effectiveDifficulty: number;
  hasModifications: boolean;
}) {
  return (
    <div className="flex items-start gap-3">
      <div
        className={cn(
          'flex size-10 items-center justify-center rounded-full text-lg',
          TIER_COLORS[item.source.tier] ?? 'bg-muted'
        )}
      >
        {ROLE_ICONS[item.source.role] ?? '⚔️'}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <h3 className="truncate text-lg font-semibold">{item.source.name}</h3>
          {hasModifications && (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Badge
                    variant="secondary"
                    className="bg-blue-500/20 text-xs text-blue-600"
                  >
                    Modified
                  </Badge>
                </TooltipTrigger>
                <TooltipContent>
                  <p>This adversary has been customized</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )}
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-2">
          <Badge className={TIER_COLORS[item.source.tier]}>
            T{item.source.tier}
          </Badge>
          <Badge variant="outline">{item.source.role}</Badge>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Badge
                  variant="outline"
                  className="flex cursor-help items-center gap-1"
                >
                  <Crosshair className="size-3" />
                  {effectiveDifficulty}
                  {item.difficultyOverride && (
                    <span className="text-blue-500">*</span>
                  )}
                </Badge>
              </TooltipTrigger>
              <TooltipContent>
                <p>Difficulty to hit</p>
                {item.difficultyOverride && (
                  <p className="text-blue-400">
                    Modified from {item.source.difficulty}
                  </p>
                )}
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </div>
    </div>
  );
}
