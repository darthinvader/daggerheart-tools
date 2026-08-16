/**
 * GM resources bar — counter / roller / toggle parts.
 *
 * `FearCounter`, `GmDieRoller`, `MassiveToggle`, `DifficultyReference`,
 * `CountdownTickButton`, and `PartyRestButton`. All parts render inside the
 * shared `ToolsSegment` chrome.
 */
import {
  Dices,
  Flame,
  Gauge,
  Minus,
  Moon,
  Plus,
  RotateCcw,
  Skull,
  Timer,
} from 'lucide-react';
import { useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Switch } from '@/components/ui/switch';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { DIFFICULTY_LEVELS } from '@/lib/data/core/difficulty';
import { cn } from '@/lib/utils';

import { ToolsSegment, toolsSegmentLabelClass } from './gm-tools-segment';

const MAX_FEAR_PIPS = 12;

interface FearCounterProps {
  fearPool: number;
  maxFear: number;
  characterCount: number;
  onFearChange: (value: number) => void;
}

interface FearPipsProps {
  fearPool: number;
  onPipClick: (index: number) => void;
}

function FearPips({ fearPool, onPipClick }: FearPipsProps) {
  // Fixed pip row (12 = SRD Fear cap) so the segment never changes width and
  // shoves the neighboring controls around as Fear rises and falls.
  const overflow = fearPool - MAX_FEAR_PIPS;
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: MAX_FEAR_PIPS }, (_, i) => {
        const filled = i < fearPool;
        return (
          <button
            key={i}
            type="button"
            onClick={e => {
              e.stopPropagation();
              onPipClick(i);
            }}
            className="flex size-5 items-center justify-center rounded-sm transition-transform hover:scale-110"
            aria-label={`Set fear to ${fearPool === i + 1 ? i : i + 1}`}
          >
            <Skull
              className={cn(
                'size-3.5 transition-colors',
                filled
                  ? 'fill-purple-500/25 text-purple-500'
                  : 'text-muted-foreground/30 hover:text-purple-400/70'
              )}
            />
          </button>
        );
      })}
      {/* Overflow slot — fixed width so it never shifts layout */}
      <span className="w-6 shrink-0 pl-0.5 text-[10px] font-bold text-purple-500 tabular-nums">
        {overflow > 0 ? `+${overflow}` : ''}
      </span>
    </div>
  );
}

function FearTooltipContent({
  characterCount,
  maxFear,
}: {
  characterCount: number;
  maxFear: number;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 border-b border-purple-500/20 pb-2">
        <Skull className="size-4 text-purple-500" />
        <span className="font-bold text-purple-600 dark:text-purple-400">
          Fear Pool
        </span>
      </div>
      <p className="text-sm">
        Click a pip to set Fear. Gain 1 Fear whenever a PC rolls with Fear.
        Spend Fear to empower adversaries:
      </p>
      <ul className="space-y-1 text-sm">
        <li className="flex items-start gap-1.5">
          <span className="mt-0.5 text-purple-500">•</span>
          <span>
            <strong>+1 Experience</strong> to an adversary roll per Fear
          </span>
        </li>
        <li className="flex items-start gap-1.5">
          <span className="mt-0.5 text-purple-500">•</span>
          <span>
            <strong>Activate Fear Features</strong> on adversaries and
            environments
          </span>
        </li>
        <li className="flex items-start gap-1.5">
          <span className="mt-0.5 text-purple-500">•</span>
          <span>
            <strong>Spotlight</strong> an extra adversary or make a GM move
          </span>
        </li>
      </ul>
      <p className="border-t border-purple-500/20 pt-2 text-xs">
        Starting Fear = PC count ({characterCount}). Max {maxFear} Fear (SRD cap
        12; some environments raise it). Short rests: +1d4. Long rests: +1d4 +
        PC count. Shortcuts: <strong>F</strong> +1, <strong>Shift+F</strong> −1.
      </p>
    </div>
  );
}

function FearSteppers({
  fearPool,
  maxFear,
  onFearChange,
}: {
  fearPool: number;
  maxFear: number;
  onFearChange: (value: number) => void;
}) {
  return (
    <div className="flex items-center gap-0.5">
      <Button
        size="icon"
        variant="ghost"
        className="size-5 hover:bg-purple-500/15 hover:text-purple-500"
        onClick={e => {
          e.stopPropagation();
          onFearChange(Math.max(0, fearPool - 1));
        }}
        disabled={fearPool <= 0}
        aria-label="Decrease fear"
      >
        <Minus className="size-3" />
      </Button>
      <Button
        size="icon"
        variant="ghost"
        className="size-5 hover:bg-purple-500/15 hover:text-purple-500"
        onClick={e => {
          e.stopPropagation();
          onFearChange(Math.min(maxFear, fearPool + 1));
        }}
        disabled={fearPool >= maxFear}
        aria-label="Increase fear"
      >
        <Plus className="size-3" />
      </Button>
    </div>
  );
}

function FearHeader({
  fearPool,
  hasSubstantialFear,
}: {
  fearPool: number;
  hasSubstantialFear: boolean;
}) {
  return (
    <div className="flex items-center gap-1">
      <Skull
        className={cn(
          'size-4',
          hasSubstantialFear ? 'text-purple-400' : 'text-purple-500'
        )}
      />
      <span className={toolsSegmentLabelClass}>Fear</span>
      <span
        className={cn(
          'min-w-[2ch] text-right text-xs font-bold tabular-nums',
          hasSubstantialFear
            ? 'text-purple-400'
            : 'text-purple-600 dark:text-purple-400'
        )}
      >
        {fearPool}
      </span>
    </div>
  );
}

export function FearCounter({
  fearPool,
  maxFear,
  characterCount,
  onFearChange,
}: FearCounterProps) {
  const hasSubstantialFear = fearPool >= 3;

  const handlePipClick = (index: number) => {
    // Clicking the top filled pip toggles it off, otherwise set to pip value.
    const next = fearPool === index + 1 ? index : index + 1;
    onFearChange(Math.min(maxFear, Math.max(0, next)));
  };

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <ToolsSegment
            className={cn(
              'gap-2 px-2.5 transition-colors',
              hasSubstantialFear && 'border-purple-500/40 bg-purple-500/5'
            )}
          >
            <FearHeader
              fearPool={fearPool}
              hasSubstantialFear={hasSubstantialFear}
            />

            {/* Pip tokens — click pip N to set fear to N */}
            <FearPips fearPool={fearPool} onPipClick={handlePipClick} />

            {/* Steppers (for values beyond the pip row) */}
            <FearSteppers
              fearPool={fearPool}
              maxFear={maxFear}
              onFearChange={onFearChange}
            />

            <Button
              size="icon"
              variant="ghost"
              className="text-muted-foreground size-6 hover:bg-purple-500/15 hover:text-purple-500"
              onClick={e => {
                e.stopPropagation();
                onFearChange(characterCount);
              }}
              aria-label={`Reset fear to PC count (${characterCount})`}
            >
              <RotateCcw className="size-3" />
            </Button>
          </ToolsSegment>
        </TooltipTrigger>
        <TooltipContent
          side="bottom"
          className="bg-popover text-popover-foreground max-w-xs border-purple-500/30 p-3"
        >
          <FearTooltipContent
            characterCount={characterCount}
            maxFear={maxFear}
          />
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

interface GmDieRollerProps {
  gmDieResult: number | null;
  isRolling: boolean;
  onRoll: () => void;
}

export function GmDieRoller({
  gmDieResult,
  isRolling,
  onRoll,
}: GmDieRollerProps) {
  return (
    <ToolsSegment>
      <Dices className="size-4 text-blue-500" />
      <span className={toolsSegmentLabelClass}>GM Die</span>
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              size="sm"
              variant="ghost"
              className={cn(
                'h-6 min-w-[2.5rem] px-1.5 hover:bg-blue-500/15',
                isRolling && 'animate-pulse'
              )}
              onClick={onRoll}
              disabled={isRolling}
            >
              {gmDieResult !== null ? (
                <span
                  className={cn(
                    'text-sm font-bold tabular-nums',
                    gmDieResult === 20
                      ? 'text-green-500'
                      : gmDieResult === 1
                        ? 'text-red-500'
                        : 'text-blue-600 dark:text-blue-400'
                  )}
                >
                  {gmDieResult}
                </span>
              ) : (
                <span className="text-muted-foreground text-xs">d20</span>
              )}
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>Roll the GM's d20 for adversary attacks</p>
            {gmDieResult === 20 && (
              <p className="font-bold text-green-500">Critical Success!</p>
            )}
            {gmDieResult === 1 && (
              <p className="text-red-500">Critical Failure</p>
            )}
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </ToolsSegment>
  );
}

interface MassiveToggleProps {
  useMassiveThreshold: boolean;
  onUseMassiveThresholdChange: (value: boolean) => void;
}

export function MassiveToggle({
  useMassiveThreshold,
  onUseMassiveThresholdChange,
}: MassiveToggleProps) {
  return (
    <ToolsSegment>
      <Flame className="size-4 text-red-500" />
      <Label
        htmlFor="massive-toggle"
        className={cn(toolsSegmentLabelClass, 'cursor-pointer')}
      >
        Massive
      </Label>
      <Switch
        id="massive-toggle"
        checked={useMassiveThreshold}
        onCheckedChange={onUseMassiveThresholdChange}
      />
    </ToolsSegment>
  );
}

export function DifficultyReference({
  currentValue,
  onSelect,
}: {
  /** Current table DC — the matching tier row is highlighted. */
  currentValue?: number;
  /** Clicking a tier sets the table DC and closes the popover. */
  onSelect?: (value: number) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="bg-muted/40 hover:bg-muted h-9 gap-1.5 rounded-lg border px-2"
        >
          <Gauge className="size-4 text-sky-500" />
          <span className={toolsSegmentLabelClass}>Difficulty</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-72 p-0" align="start">
        <div className="border-b px-3 py-2">
          <h4 className="flex items-center gap-1.5 text-sm font-semibold text-sky-700 dark:text-sky-300">
            <Gauge className="size-4" />
            Difficulty Quick Reference
          </h4>
          <p className="text-muted-foreground text-[10px]">
            SRD ladder for action rolls — values between steps work fine.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-1 p-2">
          {DIFFICULTY_LEVELS.map(level => (
            <button
              key={level.value}
              type="button"
              onClick={() => {
                onSelect?.(level.value);
                setOpen(false);
              }}
              className={cn(
                'hover:bg-muted/50 flex items-center gap-2 rounded-md px-2 py-1.5 text-left transition-colors',
                currentValue === level.value &&
                  'bg-sky-500/10 ring-1 ring-sky-500/50'
              )}
              title={level.description}
              aria-label={`Set DC to ${level.value} (${level.name})`}
              aria-pressed={currentValue === level.value}
            >
              <span
                className={cn(
                  'flex size-7 shrink-0 items-center justify-center rounded-md text-xs font-bold tabular-nums',
                  level.value <= 10
                    ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400'
                    : level.value <= 15
                      ? 'bg-sky-500/20 text-sky-600 dark:text-sky-400'
                      : level.value <= 20
                        ? 'bg-amber-500/20 text-amber-600 dark:text-amber-400'
                        : level.value <= 25
                          ? 'bg-orange-500/20 text-orange-600 dark:text-orange-400'
                          : 'bg-red-500/20 text-red-600 dark:text-red-400'
                )}
              >
                {level.value}
              </span>
              <span
                className={cn(
                  'text-xs leading-tight font-medium',
                  level.colorClass
                )}
              >
                {level.name}
              </span>
            </button>
          ))}
        </div>
        <div className="border-t px-3 py-1.5">
          <p className="text-muted-foreground text-[10px] leading-tight">
            Click a tier to set the table DC. Let Experiences lower effective
            Difficulty when applicable.
          </p>
        </div>
      </PopoverContent>
    </Popover>
  );
}

export interface CountdownEntry {
  name: string;
  label?: string;
  value: number;
  start?: number;
  loop: boolean;
}

function CountdownTickTooltipContent({
  activeCountdowns,
  triggeredCount,
}: {
  activeCountdowns: CountdownEntry[];
  triggeredCount: number;
}) {
  return (
    <div className="space-y-1.5">
      <p className="font-medium">
        Tick all countdowns −1 (SRD: standard countdowns tick on every PC action
        roll). Shortcut: <strong>T</strong>
      </p>
      <ul className="space-y-0.5 text-xs">
        {activeCountdowns.map((c, i) => (
          <li key={i} className="flex items-center gap-1.5">
            <span
              className={cn(
                'font-bold tabular-nums',
                c.value === 0 ? 'text-amber-500' : 'text-muted-foreground'
              )}
            >
              {c.value}
              {c.start !== undefined ? `/${c.start}` : ''}
            </span>
            <span className="truncate">
              {c.name}
              {c.label ? ` — ${c.label}` : ''}
              {c.loop ? ' (loop)' : ''}
            </span>
            {c.value === 0 && (
              <span className="font-bold text-amber-500">⚡</span>
            )}
          </li>
        ))}
      </ul>
      {triggeredCount > 0 && (
        <p className="border-t pt-1.5 text-xs font-medium text-amber-500">
          {triggeredCount} triggered — apply effects, then reset loops on the
          cards.
        </p>
      )}
    </div>
  );
}

interface CountdownTickButtonProps {
  activeCountdowns: CountdownEntry[];
  onReduceAllCountdowns: () => void;
}

export function CountdownTickButton({
  activeCountdowns,
  onReduceAllCountdowns,
}: CountdownTickButtonProps) {
  const enabledCountdowns = activeCountdowns.length;
  const triggeredCount = activeCountdowns.filter(c => c.value === 0).length;

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className={cn(
              'bg-muted/40 hover:bg-muted h-9 min-h-0 gap-1.5 rounded-lg border px-2',
              triggeredCount > 0 &&
                'animate-pulse border-amber-500/60 bg-amber-500/15 hover:bg-amber-500/25'
            )}
            onClick={onReduceAllCountdowns}
            disabled={enabledCountdowns === 0}
          >
            <Timer className="size-4 text-amber-500" />
            <span className={toolsSegmentLabelClass}>Tick</span>
            <Badge
              variant="secondary"
              className={cn(
                'h-4 px-1 text-[10px]',
                triggeredCount > 0 &&
                  'bg-amber-500/25 text-amber-600 dark:text-amber-400'
              )}
            >
              {triggeredCount > 0 ? `${triggeredCount}!` : enabledCountdowns}
            </Badge>
          </Button>
        </TooltipTrigger>
        <TooltipContent side="bottom" className="max-w-xs p-3">
          {enabledCountdowns > 0 ? (
            <CountdownTickTooltipContent
              activeCountdowns={activeCountdowns}
              triggeredCount={triggeredCount}
            />
          ) : (
            'No active countdowns'
          )}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

export function PartyRestButton({
  characterCount,
  onOpen,
}: {
  characterCount: number;
  onOpen: () => void;
}) {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className="bg-muted/40 hover:bg-muted h-9 min-h-0 gap-1.5 rounded-lg border px-2"
            onClick={onOpen}
            disabled={characterCount === 0}
          >
            <Moon className="size-4 text-indigo-500" />
            <span className={toolsSegmentLabelClass}>Rest</span>
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          <p>Party takes a rest - GM gains Fear</p>
          <p className="text-muted-foreground text-xs">
            Short: 1d4, Long: {characterCount} PCs + 1d4
          </p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
