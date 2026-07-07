import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

/** Sub-section within an entity tab (e.g. Story Threads under Quests). */
export function EntitySubSection({
  title,
  description,
  icon: Icon,
  iconClassName,
  count,
  children,
  className,
}: {
  title: string;
  description?: string;
  icon?: LucideIcon;
  iconClassName?: string;
  count?: number;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn('space-y-3', className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="flex items-center gap-2 text-sm font-semibold">
            {Icon ? (
              <Icon className={cn('size-4 shrink-0', iconClassName)} />
            ) : null}
            {title}
            {count != null && count > 0 ? (
              <span className="bg-muted text-muted-foreground inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[10px] font-medium tabular-nums">
                {count}
              </span>
            ) : null}
          </h3>
          {description ? (
            <p className="text-muted-foreground mt-0.5 text-xs leading-relaxed">
              {description}
            </p>
          ) : null}
        </div>
      </div>
      {children}
    </section>
  );
}
