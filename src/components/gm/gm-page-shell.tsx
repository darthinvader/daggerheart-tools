import { Link } from '@tanstack/react-router';
import { ArrowLeft, ChevronRight, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export type GmPageTone =
  | 'amber'
  | 'blue'
  | 'emerald'
  | 'violet'
  | 'rose'
  | 'orange'
  | 'pink';

const TONE_CLASSES: Record<
  GmPageTone,
  { glow: string; icon: string; accent: string }
> = {
  amber: {
    glow: 'gm-page__glow--amber',
    icon: 'bg-amber-500/10 text-amber-500',
    accent: 'border-l-amber-500',
  },
  blue: {
    glow: 'gm-page__glow--blue',
    icon: 'bg-blue-500/10 text-blue-500',
    accent: 'border-l-blue-500',
  },
  emerald: {
    glow: 'gm-page__glow--emerald',
    icon: 'bg-emerald-500/10 text-emerald-500',
    accent: 'border-l-emerald-500',
  },
  violet: {
    glow: 'gm-page__glow--violet',
    icon: 'bg-violet-500/10 text-violet-500',
    accent: 'border-l-violet-500',
  },
  rose: {
    glow: 'gm-page__glow--rose',
    icon: 'bg-rose-500/10 text-rose-500',
    accent: 'border-l-rose-500',
  },
  orange: {
    glow: 'gm-page__glow--orange',
    icon: 'bg-orange-500/10 text-orange-500',
    accent: 'border-l-orange-500',
  },
  pink: {
    glow: 'gm-page__glow--pink',
    icon: 'bg-pink-500/10 text-pink-500',
    accent: 'border-l-pink-500',
  },
};

export function GmBackLink({
  to,
  label,
  className,
}: {
  to: string;
  label: string;
  className?: string;
}) {
  return (
    <Button
      asChild
      variant="ghost"
      size="sm"
      className={cn('text-muted-foreground mb-2 -ml-2 h-8', className)}
    >
      <Link to={to}>
        <ArrowLeft className="mr-1.5 size-4" aria-hidden />
        {label}
      </Link>
    </Button>
  );
}

export function GmPageHeader({
  icon: Icon,
  tone = 'amber',
  title,
  description,
  actions,
  className,
}: {
  icon: LucideIcon;
  tone?: GmPageTone;
  title: string;
  description?: string;
  actions?: ReactNode;
  className?: string;
}) {
  const toneClasses = TONE_CLASSES[tone];

  return (
    <div
      className={cn(
        'mb-0 flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between',
        className
      )}
    >
      <div className="flex min-w-0 items-center gap-2">
        <div
          className={cn(
            'flex size-8 shrink-0 items-center justify-center rounded-lg',
            toneClasses.icon
          )}
        >
          <Icon className="size-4" aria-hidden />
        </div>
        <div className="min-w-0">
          <h1 className="text-base font-semibold tracking-tight sm:text-lg">
            {title}
          </h1>
          {description ? (
            <p className="text-muted-foreground mt-0.5 max-w-3xl text-xs leading-snug sm:text-sm">
              {description}
            </p>
          ) : null}
        </div>
      </div>
      {actions ? (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {actions}
        </div>
      ) : null}
    </div>
  );
}

export function GmQuickActionCard({
  to,
  icon: Icon,
  tone,
  title,
  description,
}: {
  to: string;
  icon: LucideIcon;
  tone: GmPageTone;
  title: string;
  description: string;
}) {
  const toneClasses = TONE_CLASSES[tone];

  return (
    <Link to={to} className="group block">
      <div
        className={cn(
          'gm-quick-action-card flex min-h-9 items-center gap-2 border-l-[3px] p-2 sm:p-2.5',
          toneClasses.accent
        )}
      >
        <div
          className={cn(
            'flex size-7 shrink-0 items-center justify-center rounded-md sm:size-8',
            toneClasses.icon
          )}
        >
          <Icon className="size-4" aria-hidden />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{title}</p>
          <p className="text-muted-foreground line-clamp-1 text-[11px] leading-snug sm:text-xs">
            {description}
          </p>
        </div>
        <ChevronRight className="text-muted-foreground size-3.5 shrink-0 opacity-40 transition-opacity group-hover:opacity-80 sm:size-4" />
      </div>
    </Link>
  );
}

export function GmSectionTitle({
  title,
  action,
  className,
}: {
  title: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn('mb-1 flex items-center justify-between gap-2', className)}
    >
      <h2 className="text-muted-foreground text-[11px] font-semibold tracking-wide uppercase">
        {title}
      </h2>
      {action}
    </div>
  );
}
