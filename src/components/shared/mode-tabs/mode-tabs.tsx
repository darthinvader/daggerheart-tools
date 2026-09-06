import type { ReactNode } from 'react';

import { SmartTooltip } from '@/components/ui/smart-tooltip';
import { cn } from '@/lib/utils';

export interface ModeOption<T extends string> {
  value: T;
  label: string;
  shortLabel?: string;
  icon?: ReactNode;
  /** Hover tooltip explaining this mode — used by starter character creation. */
  hint?: string;
}

export interface ModeTabsProps<T extends string> {
  modes: readonly ModeOption<T>[];
  activeMode: T;
  onModeChange: (mode: T) => void;
  className?: string;
  compact?: boolean;
}

export function ModeTabs<T extends string>({
  modes,
  activeMode,
  onModeChange,
  className,
  compact,
}: ModeTabsProps<T>) {
  // A single-option tablist (e.g. starter creation = standard only) is
  // noise — there is nothing to switch between.
  if (modes.length <= 1) return null;

  return (
    <div
      role="tablist"
      aria-label="View mode"
      className={cn(
        'bg-muted flex gap-1 overflow-x-auto rounded-lg p-1',
        className
      )}
    >
      {modes.map(({ value, label, shortLabel, icon, hint }) => {
        // Tooltip wraps the inner label, never the <button> itself — arming
        // the lazy tooltip remounts its child, which would swallow clicks
        // landing between pointerenter and mouseup.
        const content = (
          <>
            {icon}
            {compact && shortLabel ? (
              <span>{shortLabel}</span>
            ) : (
              <>
                <span className="hidden sm:inline">{label}</span>
                {shortLabel ? (
                  <span className="sm:hidden">{shortLabel}</span>
                ) : null}
              </>
            )}
          </>
        );

        return (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={activeMode === value}
            onClick={() => onModeChange(value)}
            className={cn(
              'flex flex-1 items-center justify-center gap-2 rounded-md px-2 py-2 text-sm font-medium whitespace-nowrap transition-all sm:px-4',
              compact && 'px-2 py-1.5 text-xs sm:px-2',
              'focus-visible:ring-ring focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none',
              activeMode === value
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground hover:bg-background/50'
            )}
          >
            {hint ? (
              <SmartTooltip
                content={hint}
                side="bottom"
                className="max-w-56 text-[11px]"
              >
                <span className="inline-flex items-center gap-2">
                  {content}
                </span>
              </SmartTooltip>
            ) : (
              content
            )}
          </button>
        );
      })}
    </div>
  );
}
