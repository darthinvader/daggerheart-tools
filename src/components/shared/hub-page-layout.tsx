import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

export const hubPadding = 'px-4 lg:px-8 xl:px-12 2xl:px-16';

export function HubPage({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={cn('w-full', className)}>{children}</div>;
}

export function HubHero({
  title,
  description,
  icon: Icon,
  children,
  className,
  compact = false,
}: {
  title: ReactNode;
  description: string;
  icon?: LucideIcon;
  children?: ReactNode;
  className?: string;
  compact?: boolean;
}) {
  return (
    <div
      className={cn(
        'border-border/60 w-full border-b',
        'from-primary/8 via-background bg-gradient-to-br to-violet-500/5',
        hubPadding,
        compact ? 'py-6 md:py-7' : 'py-10 md:py-12',
        className
      )}
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl">
          <h1
            className={cn(
              'flex flex-wrap items-center gap-2 font-bold tracking-tight',
              compact
                ? 'text-2xl md:text-3xl'
                : 'gap-3 text-3xl md:text-4xl lg:text-5xl'
            )}
          >
            {Icon && (
              <Icon
                className={cn(
                  'text-primary shrink-0',
                  compact ? 'size-7' : 'size-8 md:size-10'
                )}
              />
            )}
            <span className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 bg-clip-text text-transparent">
              {title}
            </span>
          </h1>
          <p
            className={cn(
              'text-muted-foreground mt-2 max-w-2xl leading-relaxed',
              compact ? 'text-sm' : 'mt-3 text-base md:text-lg'
            )}
          >
            {description}
          </p>
        </div>
        {children ? (
          <div className="flex shrink-0 flex-wrap items-center gap-2 lg:justify-end">
            {children}
          </div>
        ) : null}
      </div>
    </div>
  );
}

export function HubSection({
  title,
  description,
  action,
  children,
  className,
  dense = false,
}: {
  title?: ReactNode;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  dense?: boolean;
}) {
  return (
    <section
      className={cn(
        hubPadding,
        dense ? 'py-4 md:py-5' : 'py-8 md:py-10',
        className
      )}
    >
      {(title || action) && (
        <div
          className={cn(
            'flex flex-wrap items-end justify-between gap-3',
            dense ? 'mb-4' : 'mb-6'
          )}
        >
          <div>
            {title && (
              <h2
                className={cn(
                  'font-semibold tracking-tight',
                  dense ? 'text-lg md:text-xl' : 'text-xl md:text-2xl'
                )}
              >
                {title}
              </h2>
            )}
            {description && (
              <p
                className={cn(
                  'text-muted-foreground mt-1',
                  dense ? 'text-xs md:text-sm' : 'text-sm md:text-base'
                )}
              >
                {description}
              </p>
            )}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function HubCardGrid({
  children,
  columns = 'default',
  className,
}: {
  children: ReactNode;
  columns?: 'default' | 'dense' | 'wide';
  className?: string;
}) {
  return (
    <div
      className={cn(
        'grid gap-4',
        columns === 'dense' &&
          'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5',
        columns === 'wide' &&
          'grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4',
        columns === 'default' &&
          'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
        className
      )}
    >
      {children}
    </div>
  );
}
