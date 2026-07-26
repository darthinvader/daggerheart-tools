/**
 * GM resources bar — environment + action-token controls.
 *
 * `ActiveEnvironmentPanel`, `EmptyEnvironmentPanel`, and `ActionTokenTracker`.
 * Countdowns use the shared `CountdownControl` from `stat-controls`.
 */
import {
  CircleDot,
  Crosshair,
  Leaf,
  Lightbulb,
  Pencil,
  Plus,
  RotateCcw,
  Skull,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import { useMemo, useState } from 'react';

import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

import {
  getRelativeStrengthDifficulty,
  matchPotentialAdversaries,
} from './environment-synergy';
import { ToolsSegment, toolsSegmentLabelClass } from './gm-tools-segment';
import { CountdownControl } from './stat-controls';
import type {
  AdversaryTracker,
  EnvironmentTracker,
  TrackerSelection,
} from './types';

type Selection = TrackerSelection | null;
type Spotlight = { id: string; kind: string } | null;

const ENVIRONMENT_TYPE_ICONS: Record<string, string> = {
  Exploration: '🗺️',
  Social: '💬',
  Event: '⚡',
  Traversal: '🚶',
};

interface ActiveEnvironmentPanelProps {
  environment: EnvironmentTracker;
  adversaries?: AdversaryTracker[];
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

interface EnvironmentHeaderButtonProps {
  environment: EnvironmentTracker;
  relativeDifficulty: number | null;
  onSelectEnvironment: (env: EnvironmentTracker) => void;
}

function EnvironmentHeaderButton({
  environment,
  relativeDifficulty,
  onSelectEnvironment,
}: EnvironmentHeaderButtonProps) {
  return (
    <button
      onClick={() => onSelectEnvironment(environment)}
      className="flex min-w-0 items-center gap-1.5 text-left"
    >
      <span className="text-sm">
        {ENVIRONMENT_TYPE_ICONS[environment.source.type] ?? '🌲'}
      </span>
      <span className="max-w-48 truncate text-xs font-bold text-emerald-700 dark:text-emerald-400">
        {environment.source.name}
      </span>
      <span className="text-muted-foreground flex shrink-0 items-center gap-1 text-[10px]">
        <span>T{environment.source.tier}</span>
        <span>·</span>
        <Crosshair className="size-2.5" />
        {relativeDifficulty !== null ? (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="cursor-help font-bold text-emerald-600 dark:text-emerald-400">
                  {relativeDifficulty}*
                </span>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="max-w-xs text-xs">
                Relative Strength (SRD): this environment&apos;s Difficulty
                equals the highest-Difficulty adversary in play — currently{' '}
                {relativeDifficulty}.
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        ) : (
          <span>{environment.source.difficulty}</span>
        )}
        <span>·</span>
        <Zap className="size-2.5" />
        <span>
          {environment.features.filter(f => f.active).length}/
          {environment.features.length}
        </span>
      </span>
    </button>
  );
}

function PotentialAdversariesBadge({
  potentialMatches,
  potentialInBattle,
}: {
  potentialMatches: ReturnType<typeof matchPotentialAdversaries>;
  potentialInBattle: number;
}) {
  if (potentialMatches.length === 0) return null;
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div
            className={cn(
              'flex shrink-0 cursor-help items-center gap-0.5 text-[10px] font-bold tabular-nums',
              potentialInBattle > 0 ? 'text-red-500' : 'text-muted-foreground'
            )}
          >
            <Skull className="size-3" />
            {potentialInBattle}/{potentialMatches.length}
          </div>
        </TooltipTrigger>
        <TooltipContent side="bottom" className="max-w-xs">
          <p className="mb-1 text-xs font-medium">
            Potential adversaries (SRD) — {potentialInBattle} in play:
          </p>
          <ul className="space-y-0.5 text-xs">
            {potentialMatches.map(m => (
              <li
                key={m.entry}
                className={cn(
                  'flex items-center gap-1.5',
                  m.inBattle
                    ? 'font-bold text-red-500'
                    : 'text-muted-foreground'
                )}
              >
                <Skull className="size-2.5 shrink-0" />
                {m.entry}
                {m.inBattle && <span>— in play</span>}
              </li>
            ))}
          </ul>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

function ImpulsesTooltip({ impulses }: { impulses: string[] }) {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="text-muted-foreground flex min-w-0 flex-1 cursor-help items-center gap-1 text-[10px] italic">
            <Lightbulb className="size-3 shrink-0 text-emerald-500" />
            <span className="truncate">{impulses.join(' · ')}</span>
          </div>
        </TooltipTrigger>
        <TooltipContent side="bottom" className="max-w-xs">
          <p className="mb-1 font-medium">Impulses:</p>
          <ul className="list-inside list-disc space-y-0.5 text-xs">
            {impulses.map((imp, i) => (
              <li key={i}>{imp}</li>
            ))}
          </ul>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

function EnvironmentCountdown({
  environment,
  onEnvironmentChange,
}: {
  environment: EnvironmentTracker;
  onEnvironmentChange: ActiveEnvironmentPanelProps['onEnvironmentChange'];
}) {
  return (
    <CountdownControl
      value={environment.countdown ?? 0}
      enabled={environment.countdownEnabled ?? false}
      start={environment.countdownStart}
      loop={environment.countdownLoop}
      label={environment.countdownLabel}
      advancement={environment.countdownAdvancement}
      compact
      onChange={v =>
        onEnvironmentChange(environment.id, e => ({
          ...e,
          countdown: v,
          countdownStart: v > (e.countdownStart ?? 0) ? v : e.countdownStart,
        }))
      }
      onEnabledChange={enabled =>
        onEnvironmentChange(environment.id, e => ({
          ...e,
          countdownEnabled: enabled,
          countdownStart: enabled
            ? (e.countdownStart ?? e.countdown ?? 0)
            : e.countdownStart,
        }))
      }
      onLoopChange={loop =>
        onEnvironmentChange(environment.id, e => ({
          ...e,
          countdownLoop: loop,
        }))
      }
    />
  );
}

function EnvironmentActions({
  environment,
  onSpotlightEnvironment,
  onEditEnvironment,
  onRemoveEnvironment,
}: {
  environment: EnvironmentTracker;
  onSpotlightEnvironment: (env: EnvironmentTracker) => void;
  onEditEnvironment: (env: EnvironmentTracker) => void;
  onRemoveEnvironment: (env: EnvironmentTracker) => void;
}) {
  return (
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
  );
}

export function ActiveEnvironmentPanel({
  environment,
  adversaries = [],
  selection,
  spotlight,
  onSelectEnvironment,
  onRemoveEnvironment,
  onSpotlightEnvironment,
  onEditEnvironment,
  onEnvironmentChange,
}: ActiveEnvironmentPanelProps) {
  // SRD synergies: "Special" difficulties follow the strongest foe in play
  // (Relative Strength), and potential adversaries light up when present.
  const relativeDifficulty = getRelativeStrengthDifficulty(
    environment.source,
    adversaries.map(a => a.source.difficulty)
  );
  const potentialMatches = matchPotentialAdversaries(
    environment.source,
    adversaries.map(a => a.source.name)
  );
  const potentialInBattle = potentialMatches.filter(m => m.inBattle).length;

  return (
    <ToolsSegment
      className={cn(
        'w-full gap-2 px-2.5',
        spotlight?.id === environment.id && spotlight.kind === 'environment'
          ? 'ring-2 ring-amber-400'
          : '',
        selection?.id === environment.id && selection.kind === 'environment'
          ? 'ring-primary ring-2'
          : ''
      )}
    >
      <EnvironmentHeaderButton
        environment={environment}
        relativeDifficulty={relativeDifficulty}
        onSelectEnvironment={onSelectEnvironment}
      />
      <PotentialAdversariesBadge
        potentialMatches={potentialMatches}
        potentialInBattle={potentialInBattle}
      />
      <ImpulsesTooltip impulses={environment.source.impulses} />
      <div className="ml-auto flex shrink-0 items-center gap-1.5">
        <EnvironmentCountdown
          environment={environment}
          onEnvironmentChange={onEnvironmentChange}
        />
        <EnvironmentActions
          environment={environment}
          onSpotlightEnvironment={onSpotlightEnvironment}
          onEditEnvironment={onEditEnvironment}
          onRemoveEnvironment={onRemoveEnvironment}
        />
      </div>
    </ToolsSegment>
  );
}

export function EmptyEnvironmentPanel({
  onAddEnvironment,
}: {
  onAddEnvironment: () => void;
}) {
  return (
    <button
      className="border-muted-foreground/30 text-muted-foreground hover:bg-muted/60 hover:text-foreground flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-dashed px-2.5 transition-colors"
      onClick={onAddEnvironment}
    >
      <Leaf className="size-4 text-emerald-500" />
      <span className={toolsSegmentLabelClass}>Environment</span>
      <Plus className="size-3.5" />
    </button>
  );
}

function ActionTokensTooltipContent({
  characterCount,
}: {
  characterCount: number;
}) {
  return (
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
          <span>One token per player character ({characterCount} total)</span>
        </li>
        <li className="flex items-start gap-1.5">
          <span className="mt-0.5 text-cyan-500">&bull;</span>
          <span>When a PC acts, spend their token</span>
        </li>
        <li className="flex items-start gap-1.5">
          <span className="mt-0.5 text-cyan-500">&bull;</span>
          <span>
            When all tokens are spent, it's the <strong>GM&apos;s turn</strong>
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
  );
}

function TokenDots({
  tokens,
  onToggle,
}: {
  tokens: boolean[];
  onToggle: (index: number) => void;
}) {
  return (
    <div className="flex items-center gap-1">
      {tokens.map((spent, i) => (
        <button
          key={i}
          onClick={e => {
            e.stopPropagation();
            onToggle(i);
          }}
          className={cn(
            'flex size-5 items-center justify-center rounded-full border transition-all hover:scale-110',
            spent
              ? 'border-muted-foreground/20 bg-muted/60 text-muted-foreground/40'
              : 'border-cyan-500/50 bg-cyan-500/10 text-cyan-500'
          )}
          aria-label={`Action token ${i + 1}: ${spent ? 'spent' : 'available'}`}
        >
          <CircleDot className={cn('size-3', spent && 'opacity-30')} />
        </button>
      ))}
    </div>
  );
}

interface ActionTokenSegmentProps {
  characterCount: number;
  tokens: boolean[];
  allSpent: boolean;
  spentCount: number;
  onToggle: (index: number) => void;
  onReset: () => void;
}

function ActionTokenSegment({
  characterCount,
  tokens,
  allSpent,
  spentCount,
  onToggle,
  onReset,
}: ActionTokenSegmentProps) {
  return (
    <ToolsSegment
      className={cn(
        'gap-2 px-2.5 transition-colors',
        allSpent && 'border-amber-500/50 bg-amber-500/5'
      )}
    >
      {/* Icon and Label — label flips to GM TURN when all spent */}
      <div className="flex items-center gap-1">
        <CircleDot
          className={cn(
            'size-4',
            allSpent ? 'text-amber-400' : 'text-cyan-500'
          )}
        />
        <span
          className={cn(
            toolsSegmentLabelClass,
            allSpent && 'font-bold text-amber-500'
          )}
        >
          {allSpent ? 'GM Turn' : 'Tokens'}
        </span>
      </div>

      {/* Token Dots */}
      <TokenDots tokens={tokens} onToggle={onToggle} />

      {/* Count */}
      <span
        className={cn(
          'text-[10px] font-bold tabular-nums',
          allSpent ? 'text-amber-400' : 'text-muted-foreground'
        )}
      >
        {spentCount}/{characterCount}
      </span>

      {/* Reset Button */}
      <Button
        size="icon"
        variant="ghost"
        className={cn(
          'size-6',
          allSpent
            ? 'text-amber-400 hover:bg-amber-500/20 hover:text-amber-300'
            : 'text-muted-foreground hover:bg-cyan-500/15 hover:text-cyan-500'
        )}
        onClick={e => {
          e.stopPropagation();
          onReset();
        }}
        disabled={spentCount === 0}
        aria-label="Reset action tokens"
      >
        <RotateCcw className="size-3" />
      </Button>
    </ToolsSegment>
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
          <ActionTokenSegment
            characterCount={characterCount}
            tokens={effectiveTokens}
            allSpent={allSpent}
            spentCount={spentCount}
            onToggle={toggleToken}
            onReset={resetTokens}
          />
        </TooltipTrigger>
        <TooltipContent
          side="bottom"
          className="bg-popover text-popover-foreground max-w-xs border-cyan-500/30 p-3"
        >
          <ActionTokensTooltipContent characterCount={characterCount} />
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
