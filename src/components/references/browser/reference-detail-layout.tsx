import type * as React from 'react';

import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

import { RefTerm } from './reference-inline-term';

/** Detail panel root — divided sections, calm typography. */
export function DetailBody({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'divide-border/50 flex flex-col divide-y',
        '[&>section]:py-4 [&>section:first-child]:pt-0 [&>section:last-child]:pb-0',
        className
      )}
    >
      {children}
    </div>
  );
}

/** Inline meta chips under the header title. */
export function DetailMeta({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('flex flex-wrap items-center gap-1.5', className)}>
      {children}
    </div>
  );
}

interface MetaBadgeProps extends React.ComponentProps<typeof Badge> {
  hint?: string;
  /** Compact pill for list rows — rounded-md, smaller text */
  compact?: boolean;
}

/** Header meta chip — hover chip text for a short hint. */
export function MetaBadge({
  hint,
  children,
  className,
  compact,
  title,
  ...props
}: MetaBadgeProps) {
  return (
    <Badge
      title={title}
      className={cn(
        'text-xs font-medium',
        compact && 'rounded-md px-1.5 py-0 text-[10px]',
        className
      )}
      {...props}
    >
      {hint ? (
        compact ? (
          <span title={hint}>{children}</span>
        ) : (
          <RefTerm hint={hint} subtle className="text-inherit">
            {children}
          </RefTerm>
        )
      ) : (
        children
      )}
    </Badge>
  );
}

interface DetailSectionProps {
  title: string;
  children: React.ReactNode;
  className?: string;
  /** In compare view — keeps stat rows aligned across columns */
  compare?: boolean;
}

export function DetailSection({
  title,
  children,
  className,
  compare,
}: DetailSectionProps) {
  return (
    <section
      className={cn('space-y-2.5', compare && 'compare-section', className)}
    >
      <h3 className="text-foreground/70 text-[11px] font-semibold tracking-wider uppercase">
        {title}
      </h3>
      {children}
    </section>
  );
}

interface DetailStatProps {
  label: string;
  value: React.ReactNode;
  /** Explains what the field name means (hover the label). */
  hint?: string;
  /** Explains this specific value (hover the value). */
  valueHint?: string;
  className?: string;
  compare?: boolean;
}

export function DetailStat({
  label,
  value,
  hint,
  valueHint,
  className,
  compare,
}: DetailStatProps) {
  const labelNode = hint ? (
    <RefTerm hint={hint} subtle>
      {label}
    </RefTerm>
  ) : (
    <span>{label}</span>
  );

  const valueIsHintable =
    valueHint &&
    (typeof value === 'string' ||
      typeof value === 'number' ||
      typeof value === 'boolean');

  const valueNode = valueIsHintable ? (
    <RefTerm hint={valueHint} subtle className="text-inherit not-italic">
      {value}
    </RefTerm>
  ) : (
    value
  );

  return (
    <div
      className={cn(
        'bg-muted/20 flex h-full min-h-[4.25rem] flex-col justify-center rounded-md border px-3 py-2.5',
        compare && 'compare-stat',
        className
      )}
    >
      <div className="text-muted-foreground text-[10px] font-medium tracking-wide uppercase">
        {labelNode}
      </div>
      <div className="text-foreground mt-1 text-base leading-snug font-semibold tabular-nums">
        {valueNode}
      </div>
    </div>
  );
}

export function DetailStatGrid({
  children,
  cols = 2,
  className,
  compare,
}: {
  children: React.ReactNode;
  cols?: 2 | 3 | 4;
  className?: string;
  compare?: boolean;
}) {
  return (
    <div
      className={cn(
        'grid auto-rows-fr gap-2',
        cols === 2 && 'grid-cols-2',
        cols === 3 && 'grid-cols-2 sm:grid-cols-3',
        cols === 4 && 'grid-cols-2 sm:grid-cols-4',
        compare && 'compare-stat-grid',
        className
      )}
    >
      {children}
    </div>
  );
}

/** Compact key-value line with optional inline terms. */
export function DetailKv({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <p className={cn('text-foreground text-sm leading-relaxed', className)}>
      {children}
    </p>
  );
}

export function DetailProse({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <p
      className={cn(
        'text-muted-foreground text-sm leading-relaxed whitespace-pre-line',
        className
      )}
    >
      {children}
    </p>
  );
}

export function DetailList({
  items,
  className,
}: {
  items: React.ReactNode[];
  className?: string;
}) {
  if (items.length === 0) return null;
  return (
    <ul
      className={cn(
        'text-muted-foreground list-disc space-y-1.5 pl-4 text-sm leading-relaxed',
        className
      )}
    >
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ul>
  );
}

export interface DetailEntry {
  title: React.ReactNode;
  badge?: React.ReactNode;
  body?: React.ReactNode;
}

/** Stacked name + optional badge + body — features, experiences, etc. */
export function DetailEntryList({
  entries,
  className,
}: {
  entries: DetailEntry[];
  className?: string;
}) {
  if (entries.length === 0) return null;
  return (
    <div className={cn('space-y-2', className)}>
      {entries.map((entry, i) => (
        <div key={i} className="bg-muted/30 rounded-lg border px-3 py-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-foreground text-sm font-medium">
              {entry.title}
            </span>
            {entry.badge}
          </div>
          {entry.body && (
            <p className="text-muted-foreground mt-1.5 text-sm leading-relaxed">
              {entry.body}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}

export { RefTerm };
