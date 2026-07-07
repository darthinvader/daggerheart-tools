import type { LucideIcon } from 'lucide-react';
import { HelpCircle } from 'lucide-react';
import type { ReactNode } from 'react';

import { SmartTooltip } from '@/components/ui/smart-tooltip';
import { cn } from '@/lib/utils';

export function CampaignFrameEditBody({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'divide-border/50 flex flex-col divide-y',
        '[&>section]:py-5 [&>section:first-child]:pt-0 [&>section:last-child]:pb-0',
        className
      )}
    >
      {children}
    </div>
  );
}

export function CampaignFrameEditSection({
  title,
  hint,
  icon: Icon,
  iconClassName,
  children,
  className,
}: {
  title: string;
  hint?: string;
  icon?: LucideIcon;
  iconClassName?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn('space-y-3', className)}>
      <div className="flex items-center gap-2">
        {Icon ? (
          <Icon className={cn('size-4 shrink-0', iconClassName)} aria-hidden />
        ) : null}
        <h3 className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
          {title}
        </h3>
        {hint ? (
          <SmartTooltip content={hint}>
            <button
              type="button"
              className="text-muted-foreground hover:text-foreground inline-flex"
              aria-label={`About ${title}`}
            >
              <HelpCircle className="size-3.5" />
            </button>
          </SmartTooltip>
        ) : null}
      </div>
      {children}
    </section>
  );
}
