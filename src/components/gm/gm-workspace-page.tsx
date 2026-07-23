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
  contentWidth = 'full',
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
  /** `wide` fills the workspace column; `readable` is deprecated alias for `wide`. */
  contentWidth?: 'full' | 'wide' | 'readable';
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
        <header className="gm-workspace-page__header bg-background/90 shrink-0 px-3 py-1.5 backdrop-blur-sm sm:px-4">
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
          immersive ? 'p-0' : 'px-3 py-2 sm:px-4',
          contentWidth !== 'full' &&
            'mx-auto w-full max-w-[min(100%,88rem)] 2xl:max-w-[min(100%,96rem)]',
          bodyClassName
        )}
      >
        {children}
      </div>
    </div>
  );
}
