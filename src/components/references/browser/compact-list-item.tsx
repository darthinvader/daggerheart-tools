import * as React from 'react';

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

interface CompactListItemProps {
  id: string;
  isSelected: boolean;
  onClick: () => void;
  colorStripe?: string;
  icon?: React.ReactNode;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  badges?: React.ReactNode;
  rightContent?: React.ReactNode;
}

/**
 * A single compact list row for the browser.
 *
 * Design choices:
 * - No internal borders — selection is communicated via left accent + background
 * - Consistent 44px minimum touch target
 * - Truncation with ellipsis for long names
 * - Optional colored stripe for visual category grouping
 */
export const CompactListItem = React.memo(function CompactListItem({
  id,
  isSelected,
  onClick,
  colorStripe,
  icon,
  title,
  subtitle,
  badges,
  rightContent,
}: CompactListItemProps) {
  return (
    <div
      role="option"
      aria-selected={isSelected}
      data-item-id={id}
      onClick={onClick}
      className={cn(
        'group flex cursor-pointer items-stretch transition-colors',
        isSelected ? 'bg-primary/[0.06]' : 'hover:bg-muted/[0.45]'
      )}
    >
      {/* Selection accent bar */}
      <div
        className={cn(
          'w-[3px] shrink-0 self-stretch transition-colors',
          isSelected ? 'bg-primary' : 'bg-transparent'
        )}
        aria-hidden="true"
      />

      {/* Color stripe (category indicator) */}
      {colorStripe && (
        <div
          className={cn(
            'w-[3px] shrink-0 self-stretch rounded-full',
            colorStripe
          )}
          aria-hidden="true"
        />
      )}

      {/* Main content */}
      <div className="flex min-w-0 flex-1 items-center gap-3 px-3 py-3.5">
        {icon && (
          <div className="text-muted-foreground/70 flex size-8 shrink-0 items-center justify-center">
            {icon}
          </div>
        )}

        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <div className="flex items-center gap-2">
            <Tooltip>
              <TooltipTrigger asChild>
                <span
                  className={cn(
                    'truncate text-sm',
                    isSelected
                      ? 'text-foreground font-semibold'
                      : 'text-foreground/90 font-medium'
                  )}
                >
                  {title}
                </span>
              </TooltipTrigger>
              <TooltipContent side="top" sideOffset={4}>
                {title}
              </TooltipContent>
            </Tooltip>
            {badges && <div className="flex shrink-0 gap-1">{badges}</div>}
          </div>
          {subtitle && (
            <span className="text-muted-foreground truncate text-xs leading-relaxed">
              {subtitle}
            </span>
          )}
        </div>

        {rightContent && <div className="shrink-0">{rightContent}</div>}
      </div>
    </div>
  );
});
