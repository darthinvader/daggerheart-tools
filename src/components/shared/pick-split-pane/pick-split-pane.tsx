import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

/**
 * List + detail picker layout — the creation-page analogue of the reference
 * browser: compact rows on the left, a detail panel for the focused option on
 * the right. At lg each column scrolls internally (the page stays put);
 * single column below lg.
 */
export function PickSplitPane({
  list,
  detail,
  className,
}: {
  list: ReactNode;
  detail: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'grid min-h-0 flex-1 gap-4 lg:grid-cols-[290px_minmax(0,1fr)] lg:grid-rows-[minmax(0,1fr)]',
        className
      )}
    >
      <div className="min-h-0 min-w-0 lg:overflow-y-auto">{list}</div>
      <div className="min-h-0 min-w-0 lg:overflow-y-auto">{detail}</div>
    </div>
  );
}

/** Compact selectable row for the list column — mirrors CompactListItem. */
export function PickListRow({
  selected,
  onClick,
  stripeClassName,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  /** Tailwind bg-* class for the left stripe (category/class color). */
  stripeClassName?: string;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={cn(
        'flex w-full items-stretch gap-2.5 rounded-md border px-2.5 py-2 text-left transition-colors',
        'hover:border-primary/40 hover:bg-accent/50',
        'focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none',
        selected
          ? 'border-primary/60 bg-primary/5 ring-primary/25 ring-1'
          : 'border-border bg-card'
      )}
    >
      <span
        aria-hidden
        className={cn(
          'w-0.5 shrink-0 rounded-full',
          selected ? 'bg-primary' : (stripeClassName ?? 'bg-border')
        )}
      />
      <span className="min-w-0 flex-1">{children}</span>
    </button>
  );
}

/** Detail panel shell for the right column. */
export function PickDetailPanel({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('bg-card rounded-lg border p-4 shadow-sm', className)}>
      {children}
    </div>
  );
}

/** Right-column placeholder before anything is selected. */
export function PickDetailPlaceholder({
  icon,
  title,
  hint,
}: {
  icon?: ReactNode;
  title: string;
  hint?: string;
}) {
  return (
    <div className="text-muted-foreground bg-muted/15 flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed px-6 py-16 text-center">
      {icon}
      <p className="text-foreground text-sm font-medium">{title}</p>
      {hint ? <p className="max-w-sm text-xs">{hint}</p> : null}
    </div>
  );
}
