import { Link } from '@tanstack/react-router';
import { ChevronRight, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

import type { GmPageTone } from './gm-page-shell';

const TONE_ICON: Record<GmPageTone, string> = {
  amber: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
  blue: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
  emerald: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  violet: 'bg-violet-500/10 text-violet-600 dark:text-violet-400',
  rose: 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
  orange: 'bg-orange-500/10 text-orange-600 dark:text-orange-400',
  pink: 'bg-pink-500/10 text-pink-600 dark:text-pink-400',
};

const TONE_STRIPE: Record<GmPageTone, string> = {
  amber: 'bg-amber-500',
  blue: 'bg-blue-500',
  emerald: 'bg-emerald-500',
  violet: 'bg-violet-500',
  rose: 'bg-rose-500',
  orange: 'bg-orange-500',
  pink: 'bg-pink-500',
};

export function GmSurfaceCard({
  title,
  description,
  icon: Icon,
  tone = 'amber',
  action,
  children,
  className,
  bodyClassName,
}: {
  title: string;
  description?: string;
  icon?: LucideIcon;
  tone?: GmPageTone;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section
      className={cn('gm-surface-card overflow-hidden rounded-lg', className)}
    >
      <header className="flex items-start justify-between gap-2 px-2.5 py-1.5">
        <div className="flex min-w-0 items-center gap-1.5">
          {Icon ? (
            <div
              className={cn(
                'flex size-6 shrink-0 items-center justify-center rounded-md',
                TONE_ICON[tone]
              )}
            >
              <Icon className="size-3.5" aria-hidden />
            </div>
          ) : null}
          <div className="min-w-0">
            <h2 className="text-sm leading-tight font-medium">{title}</h2>
            {description ? (
              <p className="text-muted-foreground mt-px text-[11px] leading-snug sm:text-xs">
                {description}
              </p>
            ) : null}
          </div>
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </header>
      <div className={cn('px-2.5 pb-2', bodyClassName)}>{children}</div>
    </section>
  );
}

export function GmListRow({
  to,
  params,
  search,
  onClick,
  stripeTone = 'blue',
  icon: Icon,
  iconClassName,
  iconAlign = 'stretch',
  title,
  subtitle,
  meta,
  trailing,
  className,
}: {
  to?: string;
  params?: Record<string, string>;
  search?: Record<string, unknown>;
  onClick?: () => void;
  stripeTone?: GmPageTone;
  icon: LucideIcon;
  iconClassName?: string;
  /** Vertically center the row icon (campaign list). */
  iconAlign?: 'stretch' | 'center';
  title: string;
  subtitle?: ReactNode;
  meta?: ReactNode;
  trailing?: ReactNode;
  className?: string;
}) {
  const inner = (
    <>
      <div
        className={cn(
          'w-1 shrink-0 self-stretch rounded-full',
          TONE_STRIPE[stripeTone]
        )}
        aria-hidden
      />
      <div
        className={cn(
          'flex size-7 shrink-0 items-center justify-center rounded-md sm:size-8',
          iconAlign === 'center' && 'self-center',
          iconClassName ?? TONE_ICON[stripeTone]
        )}
      >
        <Icon className="size-3.5 sm:size-4" aria-hidden />
      </div>
      <div className="min-w-0 flex-1 py-1.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <p className="truncate text-sm font-medium">{title}</p>
          {meta}
        </div>
        {subtitle ? (
          <div className="text-muted-foreground mt-0.5 text-xs leading-relaxed">
            {subtitle}
          </div>
        ) : null}
      </div>
      <div className="flex shrink-0 items-center gap-1.5 py-2 pr-2 sm:py-2.5 sm:pr-3">
        {trailing}
        {to ? (
          <ChevronRight className="text-muted-foreground size-4 opacity-60" />
        ) : null}
      </div>
    </>
  );

  const rowClass = cn(
    'gm-list-row group flex min-h-9 items-stretch gap-1.5 pl-0 transition-colors',
    (to || onClick) && 'hover:bg-muted/40 cursor-pointer',
    className
  );

  if (to) {
    return (
      <Link to={to} params={params} search={search} className={rowClass}>
        {inner}
      </Link>
    );
  }

  return (
    <div
      className={rowClass}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={
        onClick
          ? e => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
    >
      {inner}
    </div>
  );
}

export function GmListStack({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={cn('gm-list-stack', className)}>{children}</div>;
}

export function GmStatTile({
  icon: Icon,
  label,
  value,
  tone = 'blue',
}: {
  icon: LucideIcon;
  label: string;
  value: number;
  tone?: GmPageTone;
}) {
  return (
    <div className="gm-stat-card flex items-center gap-2 p-2">
      <div
        className={cn(
          'flex size-6 shrink-0 items-center justify-center rounded-md sm:size-7',
          TONE_ICON[tone]
        )}
      >
        <Icon className="size-3.5" aria-hidden />
      </div>
      <div className="min-w-0">
        <p className="text-base leading-none font-semibold tracking-tight tabular-nums sm:text-lg">
          {value}
        </p>
        <p className="text-muted-foreground mt-0.5 text-[10px] sm:text-[11px]">
          {label}
        </p>
      </div>
    </div>
  );
}

export function GmEmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="bg-muted/15 flex flex-col items-center rounded-lg px-3 py-5 text-center sm:py-6">
      <div className="bg-muted/40 mb-2 flex size-9 items-center justify-center rounded-lg">
        <Icon className="text-muted-foreground size-5 opacity-60" aria-hidden />
      </div>
      <p className="text-sm font-medium">{title}</p>
      <p className="text-muted-foreground mt-0.5 max-w-sm text-xs leading-snug">
        {description}
      </p>
      {action ? <div className="mt-3">{action}</div> : null}
    </div>
  );
}

export function GmStepRail({
  steps,
  currentStep,
}: {
  steps: string[];
  currentStep: number;
}) {
  return (
    <ol className="mb-3 flex items-center gap-1.5" aria-label="Progress">
      {steps.map((step, index) => {
        const stepNum = index + 1;
        const isActive = stepNum === currentStep;
        const isDone = stepNum < currentStep;
        return (
          <li key={step} className="flex min-w-0 flex-1 items-center gap-2">
            <div className="flex min-w-0 flex-col items-center gap-1">
              <span
                className={cn(
                  'flex size-8 items-center justify-center rounded-full text-xs font-semibold',
                  isActive && 'bg-primary text-primary-foreground',
                  isDone && 'bg-primary/80 text-primary-foreground',
                  !isActive && !isDone && 'bg-muted text-muted-foreground'
                )}
              >
                {isDone ? '✓' : stepNum}
              </span>
              <span
                className={cn(
                  'hidden text-center text-[11px] font-medium sm:block',
                  isActive ? 'text-foreground' : 'text-muted-foreground'
                )}
              >
                {step}
              </span>
            </div>
            {index < steps.length - 1 ? (
              <div
                className={cn(
                  'h-px min-w-4 flex-1',
                  isDone ? 'bg-primary/40' : 'bg-border'
                )}
                aria-hidden
              />
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}
