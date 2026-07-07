import { ChevronDown, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { useCallback, useState } from 'react';

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { cn } from '@/lib/utils';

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

export function GmToolCard({
  id,
  title,
  hint,
  icon: Icon,
  iconClassName = 'text-violet-500',
  children,
  defaultOpen = true,
  className,
}: {
  id?: string;
  title: string;
  hint?: string;
  icon: LucideIcon;
  iconClassName?: string;
  children: ReactNode;
  defaultOpen?: boolean;
  className?: string;
}) {
  const storageKey = id ? `gm-tool-card:${id}` : undefined;
  const [open, setOpen] = useState(() => readOpen(storageKey, defaultOpen));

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

  return (
    <Collapsible open={open} onOpenChange={handleOpenChange}>
      <div
        className={cn(
          'gm-tool-card border-border/60 bg-card overflow-hidden rounded-xl border shadow-sm',
          className
        )}
      >
        <CollapsibleTrigger asChild>
          <button
            type="button"
            className="hover:bg-muted/25 data-[state=open]:border-border/40 flex w-full items-start gap-3 border-b border-transparent px-4 py-3.5 text-left transition-colors"
          >
            <div
              className={cn(
                'bg-background ring-border/60 flex size-9 shrink-0 items-center justify-center rounded-lg ring-1 ring-inset',
                iconClassName
              )}
            >
              <Icon className={cn('size-4', iconClassName)} aria-hidden />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold tracking-tight">{title}</p>
              {hint ? (
                <p className="text-muted-foreground mt-0.5 text-xs leading-relaxed">
                  {hint}
                </p>
              ) : null}
            </div>
            <ChevronDown
              className={cn(
                'text-muted-foreground mt-1 size-4 shrink-0 transition-transform',
                open && 'rotate-180'
              )}
              aria-hidden
            />
          </button>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <div className="px-4 py-4">{children}</div>
        </CollapsibleContent>
      </div>
    </Collapsible>
  );
}
