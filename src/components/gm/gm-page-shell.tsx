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
    accent: 'border-t-amber-500',
  },
  blue: {
    glow: 'gm-page__glow--blue',
    icon: 'bg-blue-500/10 text-blue-500',
    accent: 'border-t-blue-500',
  },
  emerald: {
    glow: 'gm-page__glow--emerald',
    icon: 'bg-emerald-500/10 text-emerald-500',
    accent: 'border-t-emerald-500',
  },
  violet: {
    glow: 'gm-page__glow--violet',
    icon: 'bg-violet-500/10 text-violet-500',
    accent: 'border-t-violet-500',
  },
  rose: {
    glow: 'gm-page__glow--rose',
    icon: 'bg-rose-500/10 text-rose-500',
    accent: 'border-t-rose-500',
  },
  orange: {
    glow: 'gm-page__glow--orange',
    icon: 'bg-orange-500/10 text-orange-500',
    accent: 'border-t-orange-500',
  },
  pink: {
    glow: 'gm-page__glow--pink',
    icon: 'bg-pink-500/10 text-pink-500',
    accent: 'border-t-pink-500',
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
      className={cn('text-muted-foreground mb-4 -ml-2 h-8', className)}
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
        'mb-8 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between',
        className
      )}
    >
      <div className="flex min-w-0 items-start gap-3">
        <div
          className={cn(
            'flex size-11 shrink-0 items-center justify-center rounded-xl ring-1 ring-black/5 ring-inset dark:ring-white/10',
            toneClasses.icon
          )}
        >
          <Icon className="size-5" aria-hidden />
        </div>
        <div className="min-w-0">
          <h1 className="text-xl font-bold tracking-tight sm:text-2xl lg:text-3xl">
            {title}
          </h1>
          {description ? (
            <p className="text-muted-foreground mt-1 max-w-2xl text-sm leading-relaxed">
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
    <Link to={to} className="group block h-full">
      <div
        className={cn(
          'gm-quick-action-card h-full border-t-4 transition-all duration-200',
          toneClasses.accent
        )}
      >
        <div className="flex items-start justify-between gap-2 p-4">
          <div
            className={cn(
              'flex size-10 shrink-0 items-center justify-center rounded-lg',
              toneClasses.icon
            )}
          >
            <Icon className="size-5" aria-hidden />
          </div>
          <ChevronRight className="text-muted-foreground size-4 opacity-0 transition-opacity group-hover:opacity-100" />
        </div>
        <div className="px-4 pb-4">
          <p className="text-sm font-semibold tracking-tight">{title}</p>
          <p className="text-muted-foreground mt-1 line-clamp-2 text-xs leading-relaxed">
            {description}
          </p>
        </div>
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
      className={cn('mb-4 flex items-center justify-between gap-2', className)}
    >
      <h2 className="text-lg font-semibold tracking-tight sm:text-xl">
        {title}
      </h2>
      {action}
    </div>
  );
}
