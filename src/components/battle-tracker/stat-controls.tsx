import { Zap } from 'lucide-react';
import type { ReactNode } from 'react';

import {
  Tooltip,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

import {
  CountdownSteppers,
  CountdownTooltipContent,
  resolveBarColor,
  StatMiniCompact,
  StatMiniDefault,
  StatMiniReadOnly,
} from './stat-controls-parts';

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
  const barColor = resolveBarColor(isCritical, isLow, label);

  const viewProps = {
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
  };

  if (readOnly) {
    return <StatMiniReadOnly {...viewProps} compact={variant === 'compact'} />;
  }

  if (variant === 'compact') {
    return <StatMiniCompact {...viewProps} />;
  }

  return <StatMiniDefault {...viewProps} />;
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
            <CountdownSteppers
              value={value}
              enabled={enabled}
              onChange={onChange}
              start={start}
              loop={loop}
              onLoopChange={onLoopChange}
              isZero={isZero}
              canReset={canReset}
              compact={compact}
            />
          </div>
        </TooltipTrigger>
        <CountdownTooltipContent
          label={label}
          advancement={advancement}
          loop={loop}
          start={start}
        />
      </Tooltip>
    </TooltipProvider>
  );
}
