import { Minus, Plus, Repeat, RotateCcw } from 'lucide-react';
import type { ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { TooltipContent } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

import { toNumber } from './utils';

export function resolveBarColor(
  isCritical: boolean,
  isLow: boolean,
  label: string
): string {
  if (isCritical) return 'bg-red-500';
  if (isLow) return 'bg-orange-500';
  const lower = label.toLowerCase();
  if (lower.includes('hp')) return 'bg-red-500';
  if (lower.includes('stress')) return 'bg-purple-500';
  return 'bg-blue-500';
}

export interface StatMiniViewProps {
  label: string;
  value: number;
  max: number;
  onChange?: (v: number) => void;
  colorClass?: string;
  icon?: ReactNode;
  pct: number;
  isLow: boolean;
  isCritical: boolean;
  barColor: string;
}

export function StatMiniReadOnly({
  label,
  value,
  max,
  colorClass,
  icon,
  pct,
  barColor,
  compact,
}: StatMiniViewProps & { compact?: boolean }) {
  return (
    <div
      className={cn(
        'bg-muted/20 relative overflow-hidden rounded-lg border px-3 py-2',
        compact && 'px-2 py-1.5'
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

export function StatMiniCompact({
  label,
  value,
  max,
  onChange,
  colorClass,
  icon,
  pct,
  isLow,
  isCritical,
  barColor,
}: StatMiniViewProps) {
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

export function StatMiniDefault({
  label,
  value,
  max,
  onChange,
  colorClass,
  icon,
  pct,
  isLow,
  isCritical,
  barColor,
}: StatMiniViewProps) {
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

interface CountdownSteppersProps {
  value: number;
  enabled: boolean;
  onChange: (v: number) => void;
  start?: number;
  loop: boolean;
  onLoopChange?: (loop: boolean) => void;
  isZero: boolean;
  canReset: boolean;
  compact: boolean;
}

export function CountdownSteppers({
  value,
  enabled,
  onChange,
  start,
  loop,
  onLoopChange,
  isZero,
  canReset,
  compact,
}: CountdownSteppersProps) {
  return (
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
          <span className="text-muted-foreground font-medium">/{start}</span>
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
          aria-label={loop ? 'Disable loop countdown' : 'Enable loop countdown'}
          title="Loop — resets to start after triggering (SRD)"
          onClick={() => onLoopChange(!loop)}
        >
          <Repeat className="size-3" />
        </Button>
      )}
      {canReset && start !== undefined && (
        <Button
          size="icon"
          variant="ghost"
          className={cn('hover:bg-muted', compact ? 'size-5' : 'size-6')}
          aria-label={`Reset countdown to ${start}`}
          title={`Reset to ${start}`}
          onClick={() => onChange(start)}
        >
          <RotateCcw className="size-3" />
        </Button>
      )}
    </div>
  );
}

interface CountdownTooltipContentProps {
  label?: string;
  advancement?: string;
  loop: boolean;
  start?: number;
}

export function CountdownTooltipContent({
  label,
  advancement,
  loop,
  start,
}: CountdownTooltipContentProps) {
  return (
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
  );
}
