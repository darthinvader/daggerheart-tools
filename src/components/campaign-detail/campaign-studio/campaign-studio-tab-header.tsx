import type { ReactNode } from 'react';

import {
  CAMPAIGN_STUDIO_GROUP_LABELS,
  type CampaignStudioGroupId,
  type CampaignStudioSectionDef,
} from '@/lib/campaign-studio/sections';
import { cn } from '@/lib/utils';

const GROUP_ACCENT: Record<CampaignStudioGroupId, string> = {
  frame: 'campaign-studio-tab-header--frame',
  chronicle: 'campaign-studio-tab-header--chronicle',
  party: 'campaign-studio-tab-header--party',
  modules: 'campaign-studio-tab-header--modules',
};

export function CampaignStudioTabHeader({
  section,
  actions,
  count,
  nav,
  className,
}: {
  section: CampaignStudioSectionDef;
  actions?: ReactNode;
  count?: number;
  nav?: ReactNode;
  className?: string;
}) {
  const Icon = section.icon;
  const groupLabel = CAMPAIGN_STUDIO_GROUP_LABELS[section.group];

  return (
    <div
      className={cn(
        'campaign-studio-tab-header border-border/60 mb-5 flex w-full flex-col gap-4 border-b pb-4',
        GROUP_ACCENT[section.group],
        className
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 flex-1 gap-3">
          <div
            className={cn(
              'campaign-studio-tab-header__icon flex size-11 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset',
              'bg-primary/10 text-primary ring-primary/20'
            )}
          >
            <Icon className={cn('size-5', section.iconTone)} />
          </div>
          <div className="min-w-0">
            <p className="text-muted-foreground text-[11px] font-medium tracking-wide uppercase">
              {groupLabel}
            </p>
            <h2 className="flex items-center gap-2 text-lg font-semibold tracking-tight sm:text-xl">
              {section.label}
              {count != null && count > 0 ? (
                <span className="bg-muted text-muted-foreground inline-flex h-6 min-w-6 items-center justify-center rounded-full px-2 text-xs font-medium tabular-nums">
                  {count}
                </span>
              ) : null}
            </h2>
            <p className="text-muted-foreground mt-0.5 max-w-3xl text-sm leading-relaxed">
              {section.summary}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {nav}
          {actions}
        </div>
      </div>
    </div>
  );
}
