import * as React from 'react';

import { cn } from '@/lib/utils';

import { ReferenceTooltip } from './reference-tooltips';

export interface ListBadge {
  node: React.ReactNode;
  tooltip?: React.ReactNode;
}

interface CompactListItemProps {
  id: string;
  isSelected: boolean;
  onClick: () => void;
  colorStripe?: string;
  icon?: React.ReactNode;
  title: React.ReactNode;
  titleTooltip?: React.ReactNode;
  subtitle?: React.ReactNode;
  subtitleTooltip?: React.ReactNode;
  /** @deprecated Prefer `metaBadges` for tooltip support */
  badges?: React.ReactNode;
  metaBadges?: ListBadge[];
  rightContent?: React.ReactNode;
}

function wrapTooltip(
  content: React.ReactNode,
  tooltip: React.ReactNode | undefined,
  className: string
) {
  if (!tooltip) {
    return <span className={className}>{content}</span>;
  }

  return (
    <ReferenceTooltip content={tooltip}>
      <span className={cn(className, 'cursor-help')}>{content}</span>
    </ReferenceTooltip>
  );
}

/**
 * A single compact list row for the browser.
 *
 * Layout: accent | stripe | icon | title block | meta badges | trailing actions
 */
export const CompactListItem = React.memo(function CompactListItem({
  id,
  isSelected,
  onClick,
  colorStripe,
  icon,
  title,
  titleTooltip,
  subtitle,
  subtitleTooltip,
  badges,
  metaBadges,
  rightContent,
}: CompactListItemProps) {
  const badgeNodes = metaBadges ?? (badges ? [{ node: badges }] : []);

  return (
    <div
      role="option"
      aria-selected={isSelected}
      data-item-id={id}
      onClick={onClick}
      className={cn(
        'group border-border/40 flex min-h-11 cursor-pointer items-center border-b transition-colors',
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
            'mx-0.5 w-[3px] shrink-0 self-stretch rounded-full',
            colorStripe
          )}
          aria-hidden="true"
        />
      )}

      {/* Main content row */}
      <div className="flex min-w-0 flex-1 items-center gap-2.5 px-3 py-2.5">
        {icon && (
          <div className="text-muted-foreground/70 flex size-8 shrink-0 items-center justify-center">
            {icon}
          </div>
        )}

        <div className="min-w-0 flex-1">
          {wrapTooltip(
            title,
            titleTooltip ?? (typeof title === 'string' ? title : undefined),
            cn(
              'block truncate text-sm',
              isSelected
                ? 'text-foreground font-semibold'
                : 'text-foreground/90 font-medium'
            )
          )}
          {subtitle &&
            wrapTooltip(
              subtitle,
              subtitleTooltip,
              'text-muted-foreground block truncate text-xs leading-relaxed'
            )}
        </div>

        {badgeNodes.length > 0 && (
          <div className="flex shrink-0 items-center gap-1">
            {badgeNodes.map((badge, index) =>
              badge.tooltip ? (
                <ReferenceTooltip key={index} content={badge.tooltip}>
                  <span className="inline-flex cursor-help">{badge.node}</span>
                </ReferenceTooltip>
              ) : (
                <span key={index} className="inline-flex">
                  {badge.node}
                </span>
              )
            )}
          </div>
        )}

        {rightContent && (
          <div className="flex shrink-0 items-center gap-1.5">
            {rightContent}
          </div>
        )}
      </div>
    </div>
  );
});
