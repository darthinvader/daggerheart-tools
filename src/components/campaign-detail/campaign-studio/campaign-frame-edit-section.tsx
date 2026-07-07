import { ChevronDown } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { useCallback, useState } from 'react';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { cn } from '@/lib/utils';

/** Full-width vertical stack for frame editor sections. */
export function CampaignFrameEditBody({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('flex w-full flex-col gap-4', className)}>
      {children}
    </div>
  );
}

/** Optional row for related fields (e.g. tone / themes / touchstones). */
export function CampaignFrameEditRow({
  children,
  columns = 3,
  className,
}: {
  children: ReactNode;
  columns?: 2 | 3;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'grid w-full gap-4',
        columns === 3 ? 'md:grid-cols-2 xl:grid-cols-3' : 'md:grid-cols-2',
        className
      )}
    >
      {children}
    </div>
  );
}

function readCollapsed(storageKey: string | undefined, defaultOpen: boolean) {
  if (!storageKey || typeof window === 'undefined') {
    return !defaultOpen;
  }
  try {
    const stored = localStorage.getItem(storageKey);
    if (stored === 'open') return false;
    if (stored === 'closed') return true;
  } catch {
    /* ignore */
  }
  return !defaultOpen;
}

export function CampaignFrameEditSection({
  title,
  hint,
  icon: Icon,
  iconClassName,
  children,
  className,
  collapsible = true,
  defaultOpen = true,
  storageKey,
  badge,
}: {
  title: string;
  hint?: string;
  icon?: LucideIcon;
  iconClassName?: string;
  children: ReactNode;
  className?: string;
  collapsible?: boolean;
  defaultOpen?: boolean;
  /** Persists open/closed state in localStorage when set */
  storageKey?: string;
  badge?: ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(() =>
    readCollapsed(storageKey, defaultOpen)
  );

  const handleOpenChange = useCallback(
    (open: boolean) => {
      setCollapsed(!open);
      if (!storageKey) return;
      try {
        localStorage.setItem(storageKey, open ? 'open' : 'closed');
      } catch {
        /* ignore */
      }
    },
    [storageKey]
  );

  const header = (
    <div className="flex min-w-0 flex-1 items-start gap-3">
      {Icon ? (
        <div
          className={cn(
            'bg-background ring-border/60 flex size-9 shrink-0 items-center justify-center rounded-lg ring-1 ring-inset',
            iconClassName
          )}
        >
          <Icon className={cn('size-4', iconClassName)} aria-hidden />
        </div>
      ) : null}
      <div className="min-w-0 flex-1 space-y-0.5">
        <div className="flex flex-wrap items-center gap-2">
          <CardTitle className="text-sm font-semibold">{title}</CardTitle>
          {badge}
        </div>
        {hint ? (
          <CardDescription className="text-xs leading-relaxed">
            {hint}
          </CardDescription>
        ) : null}
      </div>
      {collapsible ? (
        <ChevronDown
          className={cn(
            'text-muted-foreground mt-1 size-4 shrink-0 transition-transform',
            !collapsed && 'rotate-180'
          )}
          aria-hidden
        />
      ) : null}
    </div>
  );

  if (!collapsible) {
    return (
      <Card
        className={cn(
          'border-border/60 w-full overflow-hidden shadow-sm',
          className
        )}
      >
        <CardHeader className="border-border/40 bg-muted/15 space-y-0 border-b px-4 py-3.5 lg:px-6">
          {header}
        </CardHeader>
        <CardContent className="px-4 py-4 lg:px-6 lg:py-5">
          {children}
        </CardContent>
      </Card>
    );
  }

  return (
    <Collapsible open={!collapsed} onOpenChange={handleOpenChange}>
      <Card
        className={cn(
          'border-border/60 w-full overflow-hidden shadow-sm',
          className
        )}
      >
        <CollapsibleTrigger asChild>
          <CardHeader className="border-border/40 bg-muted/15 hover:bg-muted/25 cursor-pointer space-y-0 border-b px-4 py-3.5 transition-colors lg:px-6">
            {header}
          </CardHeader>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <CardContent className="px-4 py-4 lg:px-6 lg:py-5">
            {children}
          </CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
}
