import * as React from 'react';

import { cn } from '@/lib/utils';

/** Truncate prose for a single list-row snippet. */
export function truncateSnippet(text: string, maxLength = 100): string {
  const normalized = text.replace(/\s+/g, ' ').trim();
  if (normalized.length <= maxLength) return normalized;
  return `${normalized.slice(0, maxLength).trimEnd()}…`;
}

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
        'group flex min-h-11 cursor-pointer items-stretch border-b transition-colors',
        isSelected ? 'bg-primary/[0.06]' : 'hover:bg-muted/[0.45]'
      )}
    >
      <div
        className={cn(
          'w-[3px] shrink-0 self-stretch transition-colors',
          isSelected ? 'bg-primary' : 'bg-transparent'
        )}
        aria-hidden="true"
      />

      {colorStripe && (
        <div
          className={cn(
            'mx-0.5 w-[3px] shrink-0 self-stretch rounded-full',
            colorStripe
          )}
          aria-hidden="true"
        />
      )}

      <div className="flex min-w-0 flex-1 items-start gap-2 px-3 py-2">
        {icon && (
          <div className="text-muted-foreground/70 mt-0.5 flex size-6 shrink-0 items-center justify-center">
            {icon}
          </div>
        )}

        <div className="min-w-0 flex-1">
          <div
            className={cn(
              'line-clamp-2 text-sm leading-snug',
              isSelected
                ? 'text-foreground font-semibold'
                : 'text-foreground/90 font-medium'
            )}
          >
            {title}
          </div>
          {subtitle && (
            <div className="mt-0.5 min-w-0">
              <span className="text-muted-foreground line-clamp-2 text-xs leading-snug">
                {subtitle}
              </span>
            </div>
          )}
          {badges && (
            <div className="mt-1 flex flex-wrap items-center gap-1">
              {badges}
            </div>
          )}
        </div>

        {rightContent && (
          <div className="mt-0.5 flex shrink-0 items-center gap-1 self-center">
            {rightContent}
          </div>
        )}
      </div>
    </div>
  );
});
