import { Minus, Plus, Repeat, RotateCcw, Zap } from 'lucide-react';
import type { ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

import { toNumber } from './utils';

interface StatMiniProps {
  label: string;
  value: number;
  max: number;
  onChange?: (v: number) => void;
  colorClass?: string;
  icon?: ReactNode;
  /** If true, shows as read-only display without controls */
  readOnly?: boolean;
  /** Variant for visual style */
  variant?: 'default' | 'compact';
}

export function StatMini({
  label,
  value,
  max,
  onChange,
  colorClass,
  icon,
  readOnly,
  variant = 'default',
}: StatMiniProps) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  const isLow = pct <= 25 && max > 0;
  const isCritical = pct <= 10 && max > 0;

  // Bar color logic
  const barColor = isCritical
    ? 'bg-red-500'
    : isLow
      ? 'bg-orange-500'
      : label.toLowerCase().includes('hp')
        ? 'bg-red-500'
        : label.toLowerCase().includes('stress')
          ? 'bg-purple-500'
          : 'bg-blue-500';

  if (readOnly) {
    return (
      <div
        className={cn(
          'bg-muted/20 relative overflow-hidden rounded-lg border px-3 py-2',
          variant === 'compact' && 'px-2 py-1.5'
        )}
      >
        {/* Background bar */}
        <div
          className={cn('absolute inset-y-0 left-0 opacity-10', barColor)}
          style={{ width: `${pct}%` }}
        />
        <div className="relative flex items-center justify-between gap-2">
          <span
            className={cn(
              'flex items-center gap-1 text-xs font-medium',
              colorClass ?? 'text-muted-foreground'
            )}
          >
            {icon}
            {label}
          </span>
          <div className="flex items-center gap-0.5">
            <span className={cn('text-sm font-bold', colorClass)}>{value}</span>
            <span className="text-muted-foreground text-xs">/{max}</span>
          </div>
        </div>
      </div>
    );
  }

  // Single-row layout: label · stepper · value, with the fill bar as backdrop.
  if (variant === 'compact') {
    return (
      <div
        className={cn(
          'bg-muted/20 relative flex h-7 items-center gap-1 overflow-hidden rounded-md border pr-1 pl-2 transition-colors',
          isCritical && 'border-red-500/40 bg-red-500/5',
          isLow && !isCritical && 'border-orange-500/40 bg-orange-500/5'
        )}
      >
        <div
          className={cn(
            'absolute inset-y-0 left-0 opacity-[0.08] transition-all duration-300',
            barColor
          )}
          style={{ width: `${pct}%` }}
        />
        <span
          className={cn(
            'relative flex items-center gap-1 text-[11px] font-medium',
            colorClass ?? 'text-muted-foreground',
            isCritical && 'text-red-500'
          )}
        >
          {icon}
          {label}
        </span>
        <div className="relative ml-auto flex items-center gap-0.5">
          <Button
            size="icon"
            variant="ghost"
            className="hover:bg-muted size-5"
            aria-label={`Decrease ${label}`}
            onClick={() => onChange?.(Math.max(0, value - 1))}
          >
            <Minus className="size-3" />
          </Button>
          <Input
            type="number"
            value={value}
            onChange={e => onChange?.(toNumber(e.target.value, value, { max }))}
            className={cn(
              'h-5 w-9 border-0 bg-transparent p-0 text-center text-xs font-bold',
              isCritical && 'text-red-500'
            )}
          />
          <span className="text-muted-foreground text-[10px]">/{max}</span>
          <Button
            size="icon"
            variant="ghost"
            className="hover:bg-muted size-5"
            aria-label={`Increase ${label}`}
            onClick={() => onChange?.(Math.min(max, value + 1))}
          >
            <Plus className="size-3" />
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'bg-muted/20 relative overflow-hidden rounded-lg border transition-colors',
        isCritical && 'border-red-500/40 bg-red-500/5',
        isLow && !isCritical && 'border-orange-500/40 bg-orange-500/5'
      )}
    >
      {/* Background fill bar */}
      <div
        className={cn(
          'absolute inset-y-0 left-0 opacity-[0.08] transition-all duration-300',
          barColor
        )}
        style={{ width: `${pct}%` }}
      />

      <div className="relative space-y-1 px-3 py-2">
        {/* Top row: label + value */}
        <div className="flex items-center justify-between gap-2">
          <span
            className={cn(
              'flex items-center gap-1 text-xs font-medium',
              colorClass ?? 'text-muted-foreground',
              isCritical && 'text-red-500'
            )}
          >
            {icon}
            {label}
          </span>
          <div className="flex items-center gap-0.5">
            <Input
              type="number"
              value={value}
              onChange={e =>
                onChange?.(toNumber(e.target.value, value, { max }))
              }
              className={cn(
                'h-6 w-12 border-0 bg-transparent p-0 text-center text-sm font-bold',
                isCritical && 'text-red-500'
              )}
            />
            <span className="text-muted-foreground text-xs">/{max}</span>
          </div>
        </div>

        {/* Progress bar */}
        <div className="bg-muted h-1.5 w-full overflow-hidden rounded-full">
          <div
            className={cn(
              'h-full rounded-full transition-all duration-300',
              barColor,
              isCritical && 'animate-pulse'
            )}
            style={{ width: `${pct}%` }}
          />
        </div>

        {/* +/- buttons */}
        <div className="flex items-center justify-center gap-1">
          <Button
            size="icon"
            variant="ghost"
            className="hover:bg-muted size-6"
            aria-label={`Decrease ${label}`}
            onClick={() => onChange?.(Math.max(0, value - 1))}
          >
            <Minus className="size-3" />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            className="hover:bg-muted size-6"
            aria-label={`Increase ${label}`}
            onClick={() => onChange?.(Math.min(max, value + 1))}
          >
            <Plus className="size-3" />
          </Button>
        </div>
      </div>
    </div>
  );
}

interface CountdownControlProps {
  value: number;
  enabled: boolean;
  onChange: (v: number) => void;
  onEnabledChange: (enabled: boolean) => void;
  /** Starting value — shown as "value/start" and used by the loop reset. */
  start?: number;
  /** SRD "Loop" countdown — resets to `start` after triggering. */
  loop?: boolean;
  onLoopChange?: (loop: boolean) => void;
  /** Feature/event the countdown belongs to (tooltip). */
  label?: string;
  /** Advancement clause from the stat block (tooltip). */
  advancement?: string;
  /** Slim inline variant for compact card footers. */
  compact?: boolean;
}

export function CountdownControl({
  value,
  enabled,
  onChange,
  onEnabledChange,
  start,
  loop = false,
  onLoopChange,
  label,
  advancement,
  compact = false,
}: CountdownControlProps) {
  const isZero = value === 0 && enabled;
  const canReset = start !== undefined && value !== start;

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div
            className={cn(
              'flex items-center gap-1.5 rounded-lg border transition-all',
              compact ? 'h-7 flex-1 px-1.5' : 'px-2.5 py-1.5',
              isZero && 'animate-pulse border-amber-500 bg-amber-500/10',
              !enabled && 'border-dashed opacity-50'
            )}
          >
            <button
              onClick={() => onEnabledChange(!enabled)}
              className={cn(
                'flex size-4 shrink-0 items-center justify-center rounded-sm border transition-colors',
                enabled
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-muted-foreground'
              )}
              title={enabled ? 'Disable countdown' : 'Enable countdown'}
              aria-label={enabled ? 'Disable countdown' : 'Enable countdown'}
            >
              {enabled && <span className="text-[10px]">✓</span>}
            </button>
            <span
              className={cn(
                'shrink-0 text-xs font-medium',
                enabled ? 'text-foreground' : 'text-muted-foreground'
              )}
            >
              Countdown
            </span>
            {isZero && (
              <span className="flex shrink-0 items-center gap-0.5 text-[10px] font-bold tracking-wide text-amber-500 uppercase">
                <Zap className="size-3" />
                Triggered
              </span>
            )}
            <div className="ml-auto flex items-center gap-0.5">
              <Button
                size="icon"
                variant="ghost"
                className={cn('hover:bg-muted', compact ? 'size-5' : 'size-6')}
                aria-label="Decrease countdown"
                onClick={() => onChange(Math.max(0, value - 1))}
                disabled={!enabled}
              >
                <Minus className="size-3" />
              </Button>
              <span
                className={cn(
                  'text-center font-bold tabular-nums',
                  compact ? 'text-xs' : 'text-sm',
                  isZero && 'text-amber-500'
                )}
              >
                {value}
                {start !== undefined && (
                  <span className="text-muted-foreground font-medium">
                    /{start}
                  </span>
                )}
              </span>
              <Button
                size="icon"
                variant="ghost"
                className={cn('hover:bg-muted', compact ? 'size-5' : 'size-6')}
                aria-label="Increase countdown"
                onClick={() => onChange(value + 1)}
                disabled={!enabled}
              >
                <Plus className="size-3" />
              </Button>
              {onLoopChange && (
                <Button
                  size="icon"
                  variant="ghost"
                  className={cn(
                    'hover:bg-muted',
                    compact ? 'size-5' : 'size-6',
                    loop && 'bg-primary/15 text-primary'
                  )}
                  aria-label={
                    loop ? 'Disable loop countdown' : 'Enable loop countdown'
                  }
                  title="Loop — resets to start after triggering (SRD)"
                  onClick={() => onLoopChange(!loop)}
                >
                  <Repeat className="size-3" />
                </Button>
              )}
              {canReset && (
                <Button
                  size="icon"
                  variant="ghost"
                  className={cn(
                    'hover:bg-muted',
                    compact ? 'size-5' : 'size-6'
                  )}
                  aria-label={`Reset countdown to ${start}`}
                  title={`Reset to ${start}`}
                  onClick={() => onChange(start)}
                >
                  <RotateCcw className="size-3" />
                </Button>
              )}
            </div>
          </div>
        </TooltipTrigger>
        <TooltipContent side="top" className="max-w-xs">
          <p className="font-medium">{label ?? 'Countdown'}</p>
          <p className="text-muted-foreground text-xs">
            {advancement ??
              'Standard countdown — ticks down on every PC action roll.'}
          </p>
          <p className="text-muted-foreground text-xs">
            {loop
              ? `Loop: after it triggers, reset to ${start ?? 'start'} (SRD).`
              : 'Triggers when it reaches 0.'}
          </p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
