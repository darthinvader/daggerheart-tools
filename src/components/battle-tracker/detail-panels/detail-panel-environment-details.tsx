/**
 * Battle tracker detail panel — Environment details.
 *
 * Header, description, impulses, the toggleable features list (with Fear
 * spending), and the EnvironmentDetails orchestrator.
 */
import { Crosshair, Sparkles, Zap } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

import type { EnvironmentTracker } from '../types';
import { parseFearCost } from '../utils';
import { NotesField } from './detail-panel-shared';
import { TIER_COLORS, TYPE_ICONS } from './detail-panel-styles';

export function EnvironmentDetails({
  item,
  onChange,
  fearPool,
  onSpendFear,
}: {
  item: EnvironmentTracker;
  onChange: (
    id: string,
    fn: (e: EnvironmentTracker) => EnvironmentTracker
  ) => void;
  fearPool?: number;
  onSpendFear?: (cost: number, featureName: string) => void;
}) {
  const activeCount = item.features.filter(f => f.active).length;

  return (
    <div className="space-y-4">
      <EnvironmentHeader item={item} />
      <EnvironmentDescription description={item.source.description} />
      <EnvironmentImpulses impulses={item.source.impulses} />
      <EnvironmentFeaturesList
        item={item}
        activeCount={activeCount}
        onChange={onChange}
        fearPool={fearPool}
        onSpendFear={onSpendFear}
      />

      <NotesField
        value={item.notes}
        onChange={v => onChange(item.id, env => ({ ...env, notes: v }))}
      />
    </div>
  );
}

function EnvironmentHeader({ item }: { item: EnvironmentTracker }) {
  return (
    <div className="flex items-start gap-3">
      <div className="rounded-full bg-emerald-500/20 p-2 text-lg">
        {TYPE_ICONS[item.source.type] ?? '🌲'}
      </div>
      <div className="min-w-0 flex-1">
        <h3 className="truncate text-lg font-semibold">{item.source.name}</h3>
        <div className="mt-1 flex flex-wrap items-center gap-2">
          <Badge className={TIER_COLORS[item.source.tier]}>
            T{item.source.tier}
          </Badge>
          <Badge
            variant="outline"
            className="border-emerald-500/30 bg-emerald-500/10 text-emerald-600"
          >
            {item.source.type}
          </Badge>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Badge
                  variant="outline"
                  className="flex cursor-help items-center gap-1"
                >
                  <Crosshair className="size-3" />
                  {item.source.difficulty}
                </Badge>
              </TooltipTrigger>
              <TooltipContent>
                <p>Difficulty for environment checks</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </div>
    </div>
  );
}

function EnvironmentDescription({ description }: { description: string }) {
  return (
    <div className="bg-muted/50 rounded-lg p-3">
      <p className="text-muted-foreground text-sm italic">{description}</p>
    </div>
  );
}

function EnvironmentImpulses({ impulses }: { impulses: string[] }) {
  return (
    <div className="space-y-2 rounded-lg border-2 border-amber-500/20 bg-gradient-to-r from-amber-500/5 to-yellow-500/5 p-3">
      <div className="flex items-center gap-2">
        <Zap className="size-4 text-amber-500" />
        <span className="font-semibold text-amber-600 dark:text-amber-400">
          Impulses
        </span>
        <Badge variant="secondary" className="text-xs">
          {impulses.length}
        </Badge>
      </div>
      <div className="flex flex-wrap gap-2">
        {impulses.map(imp => (
          <TooltipProvider key={imp}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Badge
                  variant="secondary"
                  className="cursor-help border-amber-500/30 bg-amber-500/20 text-amber-700 dark:text-amber-400"
                >
                  {imp}
                </Badge>
              </TooltipTrigger>
              <TooltipContent>
                <p>Environmental impulse - use to guide narration</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        ))}
      </div>
    </div>
  );
}

function EnvironmentFeaturesList({
  item,
  activeCount,
  onChange,
  fearPool,
  onSpendFear,
}: {
  item: EnvironmentTracker;
  activeCount: number;
  onChange: (
    id: string,
    fn: (e: EnvironmentTracker) => EnvironmentTracker
  ) => void;
  fearPool?: number;
  onSpendFear?: (cost: number, featureName: string) => void;
}) {
  return (
    <div className="space-y-2 rounded-lg border-2 border-emerald-500/20 bg-gradient-to-r from-emerald-500/5 to-teal-500/5 p-3">
      <div className="flex items-center gap-2">
        <Sparkles className="size-4 text-emerald-500" />
        <span className="font-semibold text-emerald-600 dark:text-emerald-400">
          Features
        </span>
        <Badge
          variant="secondary"
          className={cn(
            'text-xs',
            activeCount === item.features.length &&
              'bg-emerald-500/20 text-emerald-600'
          )}
        >
          {activeCount}/{item.features.length} active
        </Badge>
      </div>
      <div className="space-y-2">
        {item.features.map(f => {
          const fearCost = parseFearCost(f.description);
          const canAfford =
            fearCost > 0 && fearPool !== undefined && fearPool >= fearCost;
          const isClickable = fearCost > 0 && onSpendFear;

          return (
            <TooltipProvider key={f.id}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <label
                    className={cn(
                      'flex cursor-pointer items-start gap-3 rounded-lg border-2 p-3 text-sm transition-all',
                      f.active
                        ? 'border-emerald-400 bg-emerald-500/10 shadow-sm'
                        : 'border-muted-foreground/20 hover:border-emerald-400/50',
                      isClickable &&
                        !canAfford &&
                        'cursor-not-allowed opacity-50'
                    )}
                  >
                    <input
                      type="checkbox"
                      checked={f.active}
                      onChange={e =>
                        onChange(item.id, env => ({
                          ...env,
                          features: env.features.map(ef =>
                            ef.id === f.id
                              ? { ...ef, active: e.target.checked }
                              : ef
                          ),
                        }))
                      }
                      className="mt-1 accent-emerald-500"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p
                          className={cn(
                            'font-medium',
                            f.active && 'text-emerald-700 dark:text-emerald-400'
                          )}
                        >
                          {f.name}
                        </p>
                        {fearCost > 0 && (
                          <Badge
                            variant="outline"
                            className={cn(
                              'border-purple-500/40 bg-purple-500/20 text-[10px] text-purple-600 dark:text-purple-400',
                              isClickable &&
                                canAfford &&
                                'cursor-pointer hover:bg-purple-500/30'
                            )}
                            onClick={
                              isClickable && canAfford
                                ? e => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    onSpendFear(fearCost, f.name);
                                  }
                                : undefined
                            }
                          >
                            💀 {fearCost}
                          </Badge>
                        )}
                        {f.active && (
                          <Badge className="bg-emerald-500/30 text-[10px] text-emerald-700 dark:text-emerald-400">
                            Active
                          </Badge>
                        )}
                      </div>
                      <p className="text-muted-foreground mt-1 text-xs">
                        {f.description}
                      </p>
                    </div>
                  </label>
                </TooltipTrigger>
                <TooltipContent side="left">
                  <p>
                    Click to {f.active ? 'deactivate' : 'activate'} this feature
                  </p>
                  {fearCost > 0 && (
                    <p className="text-purple-400">
                      Click 💀 badge to spend {fearCost} Fear
                    </p>
                  )}
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          );
        })}
      </div>
    </div>
  );
}
