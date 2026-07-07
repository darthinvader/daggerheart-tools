/**
 * GM resources bar — counter / roller / toggle parts.
 *
 * `FearCounter`, `GmDieRoller`, `MassiveToggle`, and `DifficultyReference`.
 */
import { Dices, Flame, Gauge, Minus, Plus, Skull } from 'lucide-react';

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

interface FearCounterProps {
  fearPool: number;
  maxFear: number;
  characterCount: number;
  onFearChange: (value: number) => void;
}

export function FearCounter({
  fearPool,
  maxFear,
  characterCount,
  onFearChange,
}: FearCounterProps) {
  const isFull = fearPool >= maxFear;
  const isEmpty = fearPool <= 0;
  const hasSubstantialFear = fearPool >= 3;

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div
            className={cn(
              'flex min-h-[3.25rem] items-center gap-3 rounded-xl border-2 px-3 py-2 shadow-sm transition-all',
              hasSubstantialFear
                ? 'animate-glow-fear border-purple-500/60 bg-gradient-to-r from-purple-600/20 via-violet-500/15 to-purple-600/20 shadow-purple-500/15'
                : 'border-purple-500/30 bg-gradient-to-r from-purple-500/10 to-violet-500/10',
              isFull && 'border-purple-400 shadow-md shadow-purple-500/20'
            )}
          >
            {/* Icon and Label */}
            <div className="flex items-center gap-2">
              <div
                className={cn(
                  'flex size-8 items-center justify-center rounded-lg',
                  hasSubstantialFear ? 'bg-purple-500/25' : 'bg-purple-500/15'
                )}
              >
                <Skull
                  className={cn(
                    'size-5',
                    hasSubstantialFear ? 'text-purple-400' : 'text-purple-500'
                  )}
                />
              </div>
              <span
                className={cn(
                  'hidden text-sm font-black tracking-wide md:inline',
                  hasSubstantialFear
                    ? 'text-purple-400'
                    : 'text-purple-600 dark:text-purple-400'
                )}
              >
                FEAR
              </span>
            </div>

            {/* Counter Controls */}
            <div className="flex items-center gap-1.5">
              <Button
                size="icon"
                variant="outline"
                className={cn(
                  'size-7 border-2 border-purple-400/40 hover:border-purple-400 hover:bg-purple-500/25',
                  !isEmpty && 'bg-purple-500/10'
                )}
                onClick={e => {
                  e.stopPropagation();
                  onFearChange(Math.max(0, fearPool - 1));
                }}
                disabled={isEmpty}
                aria-label="Decrease fear"
              >
                <Minus className="size-3.5" />
              </Button>

              <div className="flex min-w-[2.5rem] items-baseline justify-center gap-1">
                <span
                  className={cn(
                    'text-2xl font-black tabular-nums',
                    hasSubstantialFear
                      ? 'text-purple-300'
                      : 'text-purple-600 dark:text-purple-400',
                    isFull && 'text-purple-300'
                  )}
                >
                  {fearPool}
                </span>
              </div>

              <Button
                size="icon"
                variant="outline"
                className={cn(
                  'size-7 border-2 border-purple-400/40 hover:border-purple-400 hover:bg-purple-500/25',
                  !isFull && 'bg-purple-500/10'
                )}
                onClick={e => {
                  e.stopPropagation();
                  onFearChange(Math.min(maxFear, fearPool + 1));
                }}
                disabled={isFull}
                aria-label="Increase fear"
              >
                <Plus className="size-3.5" />
              </Button>
            </div>

            {/* Reset Button */}
            <Button
              size="sm"
              variant="ghost"
              className="hidden h-7 px-2 text-xs font-medium text-purple-500 hover:bg-purple-500/20 hover:text-purple-400 sm:inline-flex"
              onClick={e => {
                e.stopPropagation();
                onFearChange(characterCount);
              }}
            >
              Reset
            </Button>
          </div>
        </TooltipTrigger>
        <TooltipContent
          side="bottom"
          className="bg-popover text-popover-foreground max-w-xs border-purple-500/30 p-3"
        >
          <div className="space-y-2">
            <div className="flex items-center gap-2 border-b border-purple-500/20 pb-2">
              <Skull className="size-4 text-purple-500" />
              <span className="font-bold text-purple-600 dark:text-purple-400">
                Fear Pool
              </span>
            </div>
            <p className="text-sm">Spend Fear to empower adversaries:</p>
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
                  <strong>Activate Fear Features</strong> on adversaries
                </span>
              </li>
              <li className="flex items-start gap-1.5">
                <span className="mt-0.5 text-purple-500">•</span>
                <span>
                  <strong>Trigger reactions</strong> outside normal turns
                </span>
              </li>
              <li className="flex items-start gap-1.5">
                <span className="mt-0.5 text-purple-500">•</span>
                <span>
                  <strong>Escalate tension</strong> with dramatic GM moves
                </span>
              </li>
            </ul>
            <p className="border-t border-purple-500/20 pt-2 text-xs">
              Starting Fear = PC count ({characterCount}). No hard cap in rules.
            </p>
          </div>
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
    <div className="flex min-h-[3.25rem] items-center gap-2 rounded-xl border-2 border-blue-500/30 bg-gradient-to-r from-blue-500/10 to-cyan-500/10 px-2.5 py-2">
      <div className="flex items-center gap-1.5">
        <Dices className="size-4 text-blue-500" />
        <span className="hidden text-sm font-bold text-blue-600 md:inline dark:text-blue-400">
          GM Die
        </span>
      </div>
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              size="sm"
              variant="outline"
              className={cn(
                'h-8 min-w-[3rem] border-blue-300 hover:bg-blue-500/20',
                isRolling && 'animate-pulse'
              )}
              onClick={onRoll}
              disabled={isRolling}
            >
              {gmDieResult !== null ? (
                <span
                  className={cn(
                    'text-base font-bold',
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
                <span className="text-muted-foreground text-sm">d20</span>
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
    </div>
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
    <div className="flex min-h-[3.25rem] items-center gap-2 rounded-xl border-2 border-red-500/30 bg-gradient-to-r from-red-500/10 to-orange-500/10 px-2.5 py-2">
      <div className="flex items-center gap-2">
        <Flame className="size-4 text-red-500" />
        <Label
          htmlFor="massive-toggle"
          className="hidden cursor-pointer text-sm font-bold text-red-600 md:inline dark:text-red-400"
        >
          Massive
        </Label>
        <Switch
          id="massive-toggle"
          checked={useMassiveThreshold}
          onCheckedChange={onUseMassiveThresholdChange}
        />
      </div>
    </div>
  );
}

export function DifficultyReference() {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="min-h-[3.25rem] gap-1.5 rounded-xl border-2 border-sky-500/30 bg-gradient-to-r from-sky-500/10 to-cyan-500/10 px-2.5 text-sky-600 hover:bg-sky-500/20 hover:text-sky-700 dark:text-sky-400"
        >
          <Gauge className="size-4" />
          <span className="hidden text-sm font-bold md:inline">Difficulty</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0" align="start">
        <div className="border-b bg-gradient-to-r from-sky-500/10 to-cyan-500/10 px-4 py-3">
          <h4 className="flex items-center gap-2 font-semibold text-sky-700 dark:text-sky-300">
            <Gauge className="size-4" />
            Difficulty Quick Reference
          </h4>
          <p className="text-muted-foreground mt-1 text-xs">
            Target numbers for action rolls
          </p>
        </div>
        <div className="grid gap-1 p-2">
          {DIFFICULTY_LEVELS.map(level => (
            <div
              key={level.value}
              className="hover:bg-muted/50 flex items-center gap-3 rounded-md px-3 py-2 transition-colors"
            >
              <span
                className={cn(
                  'flex size-8 items-center justify-center rounded-lg font-bold',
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
              <div className="min-w-0 flex-1">
                <p className={cn('text-sm font-medium', level.colorClass)}>
                  {level.name}
                </p>
                <p className="text-muted-foreground truncate text-xs">
                  {level.description}
                </p>
              </div>
            </div>
          ))}
        </div>
        <div className="border-t px-4 py-2">
          <p className="text-muted-foreground text-[10px] leading-tight">
            Values between ladder steps work fine. Let Experiences lower
            effective Difficulty when applicable.
          </p>
        </div>
      </PopoverContent>
    </Popover>
  );
}
