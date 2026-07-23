import { ChevronDown, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { useCallback, useState } from 'react';

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { cn } from '@/lib/utils';

import { useGmToolSurface } from './gm-tool-surface-context';

function readOpen(storageKey: string | undefined, defaultOpen: boolean) {
  if (!storageKey || typeof window === 'undefined') return defaultOpen;
  try {
    const stored = localStorage.getItem(storageKey);
    if (stored === 'open') return true;
    if (stored === 'closed') return false;
  } catch {
    /* ignore */
  }
  return defaultOpen;
}

function GmToolCardHeader({
  title,
  hint,
  icon: Icon,
  iconClassName,
  isCompact,
  trailing,
}: {
  title: string;
  hint?: string;
  icon: LucideIcon;
  iconClassName: string;
  isCompact: boolean;
  trailing?: ReactNode;
}) {
  return (
    <>
      <div
        className={cn(
          'flex shrink-0 items-center justify-center rounded-md',
          isCompact ? 'size-6' : 'size-7',
          iconClassName
        )}
      >
        <Icon className={isCompact ? 'size-3' : 'size-3.5'} aria-hidden />
      </div>
      <div className="min-w-0 flex-1">
        <p
          className={cn(
            'leading-tight font-medium',
            isCompact ? 'text-xs' : 'text-sm'
          )}
        >
          {title}
        </p>
        {hint && !isCompact ? (
          <p className="text-muted-foreground mt-px line-clamp-1 text-[10px] leading-snug">
            {hint}
          </p>
        ) : null}
      </div>
      {trailing}
    </>
  );
}

export function GmToolCard({
  id,
  title,
  hint,
  icon,
  iconClassName = 'text-violet-500',
  children,
  defaultOpen = true,
  density = 'default',
  className,
}: {
  id?: string;
  title: string;
  hint?: string;
  icon: LucideIcon;
  iconClassName?: string;
  children: ReactNode;
  defaultOpen?: boolean;
  density?: 'default' | 'compact';
  className?: string;
}) {
  const surface = useGmToolSurface();
  const storageKey = id ? `gm-tool-card:${id}` : undefined;
  const [open, setOpen] = useState(() => readOpen(storageKey, defaultOpen));
  const isCompact = density === 'compact';

  const handleOpenChange = useCallback(
    (next: boolean) => {
      setOpen(next);
      if (!storageKey) return;
      try {
        localStorage.setItem(storageKey, next ? 'open' : 'closed');
      } catch {
        /* ignore */
      }
    },
    [storageKey]
  );

  if (surface === 'grid') {
    return (
      <div
        className={cn(
          'gm-tool-card gm-tool-card--grid h-full min-h-0',
          isCompact && 'gm-tool-card--compact',
          className
        )}
      >
        {children}
      </div>
    );
  }

  if (surface === 'panel') {
    return (
      <div
        className={cn(
          'gm-tool-card gm-tool-card--panel flex h-full min-h-0 flex-col overflow-hidden',
          isCompact && 'gm-tool-card--compact',
          className
        )}
      >
        <div
          className={cn(
            'gm-tool-card__panel-header flex shrink-0 items-center gap-2 px-2.5',
            isCompact ? 'py-1.5' : 'py-2'
          )}
        >
          <GmToolCardHeader
            title={title}
            hint={hint}
            icon={icon}
            iconClassName={iconClassName}
            isCompact={isCompact}
          />
        </div>
        <div
          className={cn(
            'gm-tool-card__panel-body min-h-0 flex-1 overflow-auto overscroll-contain px-2.5 pb-2.5',
            isCompact ? 'pt-1.5' : 'pt-2'
          )}
        >
          {children}
        </div>
      </div>
    );
  }

  return (
    <Collapsible open={open} onOpenChange={handleOpenChange}>
      <div
        className={cn(
          'gm-tool-card overflow-hidden rounded-md',
          isCompact && 'gm-tool-card--compact',
          className
        )}
      >
        <CollapsibleTrigger asChild>
          <button
            type="button"
            className={cn(
              'hover:bg-muted/25 flex w-full items-center gap-2 px-2.5 text-left transition-colors',
              isCompact ? 'py-1.5' : 'py-2'
            )}
          >
            <GmToolCardHeader
              title={title}
              hint={hint}
              icon={icon}
              iconClassName={iconClassName}
              isCompact={isCompact}
              trailing={
                <ChevronDown
                  className={cn(
                    'text-muted-foreground size-3 shrink-0 opacity-60 transition-transform',
                    open && 'rotate-180'
                  )}
                  aria-hidden
                />
              }
            />
          </button>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <div
            className={cn(
              'border-border/20 border-t px-2.5',
              isCompact ? 'py-2' : 'py-2.5'
            )}
          >
            {children}
          </div>
        </CollapsibleContent>
      </div>
    </Collapsible>
  );
}
