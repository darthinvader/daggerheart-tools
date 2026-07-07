import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

import { GmPageHeader, type GmPageTone } from '@/components/gm/gm-page-shell';
import { cn } from '@/lib/utils';

export function GmWorkspacePage({
  tone = 'amber',
  icon,
  title,
  description,
  actions,
  children,
  immersive = false,
  scrollMode = 'page',
  className,
  bodyClassName,
}: {
  tone?: GmPageTone;
  icon: LucideIcon;
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
  immersive?: boolean;
  /** `page` scrolls the body; `fill` constrains height for flex children (e.g. tools grid). */
  scrollMode?: 'page' | 'fill';
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <div
      className={cn(
        'gm-workspace-page flex min-h-0 flex-1 flex-col overflow-hidden',
        className
      )}
    >
      {!immersive ? (
        <header className="gm-workspace-page__header border-border/60 bg-background/80 shrink-0 border-b px-4 py-4 backdrop-blur-sm lg:px-8">
          <GmPageHeader
            icon={icon}
            tone={tone}
            title={title}
            description={description}
            actions={actions}
            className="mb-0"
          />
        </header>
      ) : null}

      <div
        className={cn(
          'gm-workspace-page__body flex min-h-0 flex-1 flex-col overscroll-contain',
          scrollMode === 'fill' ? 'overflow-hidden' : 'overflow-y-auto',
          immersive ? 'p-0' : 'px-4 py-5 lg:px-8 lg:py-6',
          bodyClassName
        )}
      >
        {children}
      </div>
    </div>
  );
}
