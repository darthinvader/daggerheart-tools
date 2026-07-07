/**
 * GM resources bar — environment + action-token controls.
 *
 * `EnvironmentCountdownControl`, `ActiveEnvironmentPanel`,
 * `EmptyEnvironmentPanel`, and `ActionTokenTracker`.
 */
import {
  CircleDot,
  Crosshair,
  Leaf,
  Minus,
  Pencil,
  Plus,
  RotateCcw,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import { useMemo, useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

import type { EnvironmentTracker, TrackerSelection } from './types';

type Selection = TrackerSelection | null;
type Spotlight = { id: string; kind: string } | null;

const ENVIRONMENT_TYPE_ICONS: Record<string, string> = {
  Exploration: '🗺️',
  Social: '💬',
  Event: '⚡',
  Traversal: '🚶',
};

interface EnvironmentCountdownControlProps {
  environment: EnvironmentTracker;
  onEnvironmentChange: (
    id: string,
    fn: (e: EnvironmentTracker) => EnvironmentTracker
  ) => void;
}

function EnvironmentCountdownControl({
  environment,
  onEnvironmentChange,
}: EnvironmentCountdownControlProps) {
  const countdown = environment.countdown ?? 0;
  const countdownEnabled = environment.countdownEnabled ?? false;
  const isZero = countdown === 0 && countdownEnabled;

  return (
    <div
      className={cn(
        'flex items-center gap-1 rounded-lg border px-1.5 py-0.5 transition-all',
        countdownEnabled
          ? 'border-emerald-300/50 bg-emerald-500/10'
          : 'border-muted bg-muted/30 opacity-50',
        isZero && 'animate-pulse border-amber-500 bg-amber-500/20'
      )}
    >
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              onClick={() =>
                onEnvironmentChange(environment.id, e => ({
                  ...e,
                  countdownEnabled: !e.countdownEnabled,
                }))
              }
              className={cn(
                'flex size-4 items-center justify-center rounded-sm border transition-colors',
                countdownEnabled
                  ? 'border-emerald-500 bg-emerald-500 text-white'
                  : 'border-muted-foreground'
              )}
            >
              {countdownEnabled && <span className="text-[10px]">✓</span>}
            </button>
          </TooltipTrigger>
          <TooltipContent>
            {countdownEnabled ? 'Disable countdown' : 'Enable countdown'}
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
      <Button
        size="icon"
        variant="ghost"
        className="size-5 hover:bg-emerald-500/20"
        disabled={!countdownEnabled}
        onClick={() =>
          onEnvironmentChange(environment.id, e => ({
            ...e,
            countdown: Math.max(0, (e.countdown ?? 0) - 1),
          }))
        }
        aria-label="Decrease countdown"
      >
        <Minus className="size-3" />
      </Button>
      <span
        className={cn(
          'min-w-[1.5ch] text-center text-sm font-medium',
          countdownEnabled
            ? 'text-emerald-700 dark:text-emerald-400'
            : 'text-muted-foreground',
          isZero && 'text-amber-500'
        )}
      >
        {countdown}
      </span>
      <Button
        size="icon"
        variant="ghost"
        className="size-5 hover:bg-emerald-500/20"
        disabled={!countdownEnabled}
        onClick={() =>
          onEnvironmentChange(environment.id, e => ({
            ...e,
            countdown: (e.countdown ?? 0) + 1,
          }))
        }
        aria-label="Increase countdown"
      >
        <Plus className="size-3" />
      </Button>
    </div>
  );
}

interface ActiveEnvironmentPanelProps {
  environment: EnvironmentTracker;
  selection: Selection | null;
  spotlight: Spotlight | null;
  onSelectEnvironment: (env: EnvironmentTracker) => void;
  onRemoveEnvironment: (env: EnvironmentTracker) => void;
  onSpotlightEnvironment: (env: EnvironmentTracker) => void;
  onEditEnvironment: (env: EnvironmentTracker) => void;
  onEnvironmentChange: (
    id: string,
    fn: (e: EnvironmentTracker) => EnvironmentTracker
  ) => void;
}

export function ActiveEnvironmentPanel({
  environment,
  selection,
  spotlight,
  onSelectEnvironment,
  onRemoveEnvironment,
  onSpotlightEnvironment,
  onEditEnvironment,
  onEnvironmentChange,
}: ActiveEnvironmentPanelProps) {
  return (
    <div
      className={cn(
        'flex min-h-[3.25rem] items-center gap-2 rounded-xl border-2 border-emerald-500/30 bg-gradient-to-r from-emerald-500/10 to-teal-500/10 px-2.5 py-2',
        spotlight?.id === environment.id && spotlight.kind === 'environment'
          ? 'ring-2 ring-amber-400'
          : '',
        selection?.id === environment.id && selection.kind === 'environment'
          ? 'ring-primary ring-2'
          : ''
      )}
    >
      <button
        onClick={() => onSelectEnvironment(environment)}
        className="flex items-center gap-1.5 text-left"
      >
        <span className="text-base">
          {ENVIRONMENT_TYPE_ICONS[environment.source.type] ?? '🌲'}
        </span>
        <div className="min-w-0">
          <p className="max-w-[7.5rem] truncate text-sm font-bold text-emerald-700 dark:text-emerald-400">
            {environment.source.name}
          </p>
          <div className="text-muted-foreground flex items-center gap-1.5 text-xs">
            <span>T{environment.source.tier}</span>
            <span>·</span>
            <Crosshair className="size-3" />
            <span>{environment.source.difficulty}</span>
            <span>·</span>
            <Zap className="size-3" />
            <span>
              {environment.features.filter(f => f.active).length}/
              {environment.features.length}
            </span>
          </div>
        </div>
      </button>
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="max-w-20 cursor-help text-[10px] text-emerald-600 dark:text-emerald-400">
              <p className="truncate italic">
                "{environment.source.impulses[0]}"
              </p>
            </div>
          </TooltipTrigger>
          <TooltipContent side="bottom" className="max-w-xs">
            <p className="mb-1 font-medium">Impulses:</p>
            <ul className="list-inside list-disc space-y-0.5 text-xs">
              {environment.source.impulses.map((imp, i) => (
                <li key={i}>{imp}</li>
              ))}
            </ul>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
      <div className="flex items-center gap-0.5">
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                size="icon"
                variant="ghost"
                className="size-6 text-amber-500 hover:text-amber-600"
                onClick={() => onSpotlightEnvironment(environment)}
              >
                <Sparkles className="size-3.5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Spotlight</TooltipContent>
          </Tooltip>
        </TooltipProvider>
        <Button
          size="icon"
          variant="ghost"
          className="text-muted-foreground hover:text-foreground size-6"
          onClick={() => onEditEnvironment(environment)}
        >
          <Pencil className="size-3.5" />
        </Button>
        <Button
          size="icon"
          variant="ghost"
          className="text-muted-foreground hover:text-destructive size-6"
          onClick={() => onRemoveEnvironment(environment)}
        >
          <X className="size-3.5" />
        </Button>
      </div>
      <EnvironmentCountdownControl
        environment={environment}
        onEnvironmentChange={onEnvironmentChange}
      />
    </div>
  );
}

export function EmptyEnvironmentPanel({
  onAddEnvironment,
}: {
  onAddEnvironment: () => void;
}) {
  return (
    <button
      className="flex min-h-[3.25rem] cursor-pointer items-center gap-2 rounded-xl border-2 border-dashed border-emerald-500/30 bg-gradient-to-r from-emerald-500/5 to-teal-500/5 px-2.5 py-2 transition-colors hover:bg-emerald-500/10"
      onClick={onAddEnvironment}
    >
      <div className="flex items-center gap-1">
        <Leaf className="size-4 text-emerald-500" />
        <span className="hidden text-sm font-bold text-emerald-600 md:inline dark:text-emerald-400">
          Environment
        </span>
      </div>
      <Badge variant="outline" className="border-emerald-300 text-emerald-600">
        <Plus className="mr-0.5 size-3" /> Add
      </Badge>
    </button>
  );
}

export function ActionTokenTracker({
  characterCount,
}: {
  characterCount: number;
}) {
  const [spentTokens, setSpentTokens] = useState<boolean[]>([]);

  const effectiveTokens = useMemo(() => {
    if (spentTokens.length === characterCount) return spentTokens;
    return Array.from(
      { length: characterCount },
      (_, i) => spentTokens[i] ?? false
    );
  }, [characterCount, spentTokens]);

  const allSpent =
    characterCount > 0 &&
    effectiveTokens.length === characterCount &&
    effectiveTokens.every(Boolean);
  const spentCount = effectiveTokens.filter(Boolean).length;

  const toggleToken = (index: number) => {
    setSpentTokens(
      Array.from({ length: characterCount }, (_, i) =>
        i === index ? !effectiveTokens[i] : (effectiveTokens[i] ?? false)
      )
    );
  };

  const resetTokens = () => {
    setSpentTokens(Array.from({ length: characterCount }, () => false));
  };

  if (characterCount === 0) return null;

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div
            className={cn(
              'flex min-h-[3.25rem] items-center gap-2 rounded-xl border-2 px-3 py-2 shadow-sm transition-all md:gap-3',
              allSpent
                ? 'animate-pulse border-amber-500/60 bg-gradient-to-r from-amber-600/20 via-yellow-500/15 to-amber-600/20 shadow-amber-500/15'
                : 'border-cyan-500/30 bg-gradient-to-r from-cyan-500/10 to-sky-500/10'
            )}
          >
            {/* Icon and Label */}
            <div className="flex items-center gap-2">
              <div
                className={cn(
                  'flex size-8 items-center justify-center rounded-lg',
                  allSpent ? 'bg-amber-500/25' : 'bg-cyan-500/15'
                )}
              >
                <CircleDot
                  className={cn(
                    'size-5',
                    allSpent ? 'text-amber-400' : 'text-cyan-500'
                  )}
                />
              </div>
              <span
                className={cn(
                  'hidden text-xs font-black tracking-wide md:inline',
                  allSpent
                    ? 'text-amber-400'
                    : 'text-cyan-600 dark:text-cyan-400'
                )}
              >
                TOKENS
              </span>
            </div>

            {/* Token Dots */}
            <div className="flex items-center gap-1 md:gap-1.5">
              {effectiveTokens.map((spent, i) => (
                <button
                  key={i}
                  onClick={e => {
                    e.stopPropagation();
                    toggleToken(i);
                  }}
                  className={cn(
                    'flex size-6 items-center justify-center rounded-full border-2 transition-all hover:scale-110 md:size-7',
                    spent
                      ? 'border-gray-500/40 bg-gray-500/15 text-gray-500'
                      : 'border-cyan-400/50 bg-cyan-500/15 text-cyan-400 shadow-sm shadow-cyan-500/15'
                  )}
                  aria-label={`Action token ${i + 1}: ${spent ? 'spent' : 'available'}`}
                >
                  <CircleDot
                    className={cn('size-3 md:size-4', spent && 'opacity-30')}
                  />
                </button>
              ))}
            </div>

            {/* Count */}
            <span
              className={cn(
                'hidden text-xs font-bold tabular-nums md:inline',
                allSpent ? 'text-amber-400' : 'text-cyan-600 dark:text-cyan-400'
              )}
            >
              {spentCount}/{characterCount}
            </span>

            {/* GM Turn Indicator */}
            {allSpent && (
              <Badge
                variant="outline"
                className="animate-bounce border-amber-400 bg-amber-500/20 text-xs font-bold text-amber-300"
              >
                GM Turn
              </Badge>
            )}

            {/* Reset Button */}
            <Button
              size="sm"
              variant="ghost"
              className={cn(
                'hidden h-7 gap-1 px-2 text-xs font-medium sm:inline-flex',
                allSpent
                  ? 'text-amber-400 hover:bg-amber-500/20 hover:text-amber-300'
                  : 'text-cyan-500 hover:bg-cyan-500/20 hover:text-cyan-400'
              )}
              onClick={e => {
                e.stopPropagation();
                resetTokens();
              }}
              disabled={spentCount === 0}
            >
              <RotateCcw className="size-3" />
              Reset
            </Button>
          </div>
        </TooltipTrigger>
        <TooltipContent
          side="bottom"
          className="bg-popover text-popover-foreground max-w-xs border-cyan-500/30 p-3"
        >
          <div className="space-y-2">
            <div className="flex items-center gap-2 border-b border-cyan-500/20 pb-2">
              <CircleDot className="size-4 text-cyan-500" />
              <span className="font-bold text-cyan-600 dark:text-cyan-400">
                Action Tokens
              </span>
            </div>
            <p className="text-sm">
              Click tokens to mark them as spent when players act.
            </p>
            <ul className="space-y-1 text-sm">
              <li className="flex items-start gap-1.5">
                <span className="mt-0.5 text-cyan-500">&bull;</span>
                <span>
                  One token per player character ({characterCount} total)
                </span>
              </li>
              <li className="flex items-start gap-1.5">
                <span className="mt-0.5 text-cyan-500">&bull;</span>
                <span>When a PC acts, spend their token</span>
              </li>
              <li className="flex items-start gap-1.5">
                <span className="mt-0.5 text-cyan-500">&bull;</span>
                <span>
                  When all tokens are spent, it's the{' '}
                  <strong>GM&apos;s turn</strong>
                </span>
              </li>
              <li className="flex items-start gap-1.5">
                <span className="mt-0.5 text-cyan-500">&bull;</span>
                <span>
                  After the GM acts, <strong>Reset</strong> the tokens
                </span>
              </li>
            </ul>
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
