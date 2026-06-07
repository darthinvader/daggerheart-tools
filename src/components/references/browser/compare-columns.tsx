import * as React from 'react';

import { cn } from '@/lib/utils';

function columnCountClass(count: number): string {
  if (count <= 1) return 'grid-cols-1';
  if (count === 2) return 'grid-cols-1 md:grid-cols-2';
  if (count === 3) return 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3';
  return 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4';
}

interface CompareGridProps {
  children: React.ReactNode;
  className?: string;
}

/** Side-by-side compare layout — equal-width columns, stretched height. */
export function CompareGrid({ children, className }: CompareGridProps) {
  const count = React.Children.count(children);
  return (
    <div
      className={cn(
        'grid items-stretch gap-3',
        columnCountClass(count),
        className
      )}
    >
      {children}
    </div>
  );
}

interface CompareColumnProps {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  meta?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

/** Single compare column — shared chrome so stat blocks line up visually. */
export function CompareColumn({
  title,
  subtitle,
  meta,
  children,
  className,
}: CompareColumnProps) {
  return (
    <article
      className={cn(
        'bg-card flex min-w-0 flex-col overflow-hidden rounded-lg border shadow-sm',
        className
      )}
    >
      <header className="bg-muted/25 shrink-0 border-b px-3 py-2.5">
        <h3 className="truncate text-sm leading-tight font-semibold">
          {title}
        </h3>
        {subtitle && (
          <p className="text-muted-foreground mt-0.5 truncate text-xs">
            {subtitle}
          </p>
        )}
        {meta && <div className="mt-1.5">{meta}</div>}
      </header>
      <div className="compare-column-body min-h-0 flex-1 px-3 py-2">
        {children}
      </div>
    </article>
  );
}
