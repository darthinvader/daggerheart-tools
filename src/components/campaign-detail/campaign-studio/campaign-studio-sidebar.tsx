import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  CAMPAIGN_STUDIO_GROUP_LABELS,
  type CampaignStudioSectionDef,
  getCampaignStudioSectionsByGroup,
} from '@/lib/campaign-studio/sections';
import type { Campaign } from '@/lib/schemas/campaign';
import { cn } from '@/lib/utils';
import type { TabValue } from '@/routes/gm/campaigns/-campaign-detail/tab-config';

function StudioNavItem({
  section,
  isActive,
  count,
  onSelect,
  compact = false,
}: {
  section: CampaignStudioSectionDef;
  isActive: boolean;
  count?: number;
  onSelect: () => void;
  compact?: boolean;
}) {
  const Icon = section.icon;

  return (
    <button
      type="button"
      role="tab"
      aria-selected={isActive}
      onClick={onSelect}
      className={cn(
        'hover:bg-muted/60 flex w-full touch-manipulation items-center gap-2.5 border-b text-left transition-colors',
        compact ? 'min-h-12 px-4 py-3' : 'px-4 py-2.5',
        isActive && 'bg-primary/5 border-l-primary border-l-2'
      )}
    >
      <div
        className={cn(
          'flex size-7 shrink-0 items-center justify-center rounded-md ring-1 ring-inset',
          isActive
            ? 'bg-primary/10 text-primary ring-primary/20'
            : 'bg-background text-muted-foreground ring-border/50'
        )}
      >
        <Icon className={cn('size-3.5', section.iconTone)} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span
            className={cn(
              'text-sm leading-snug font-medium',
              isActive && 'text-primary'
            )}
          >
            {section.label}
          </span>
          {count != null && count > 0 ? (
            <span className="bg-muted text-muted-foreground inline-flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-medium">
              {count}
            </span>
          ) : null}
        </div>
        <span className="text-muted-foreground mt-0.5 line-clamp-2 block text-[11px] leading-snug">
          {section.summary}
        </span>
      </div>
    </button>
  );
}

export function CampaignStudioSidebar({
  campaign,
  activeTab,
  onTabChange,
  collapsed = false,
  onCollapse,
  onExpand,
  className,
}: {
  campaign: Campaign;
  activeTab: TabValue;
  onTabChange: (tab: TabValue) => void;
  collapsed?: boolean;
  onCollapse?: () => void;
  onExpand?: () => void;
  className?: string;
}) {
  const groups = getCampaignStudioSectionsByGroup(campaign);

  if (collapsed) {
    return (
      <aside
        className={cn(
          'campaign-studio-sidebar campaign-studio-sidebar--collapsed border-border/60 bg-muted/20 hidden h-full min-h-0 min-w-0 flex-col items-center overflow-hidden border-r lg:flex',
          className
        )}
      >
        <div className="flex w-full justify-center border-b p-2">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-8"
            onClick={onExpand}
            aria-label="Expand campaign sidebar"
          >
            <PanelLeftOpen className="size-4" />
          </Button>
        </div>
        <div className="flex flex-1 flex-col items-center gap-1 overflow-y-auto py-2">
          {groups
            .flatMap(g => g.sections)
            .map(section => {
              const Icon = section.icon;
              const isActive = section.id === activeTab;
              return (
                <Button
                  key={section.id}
                  type="button"
                  variant="ghost"
                  size="icon"
                  className={cn(
                    'size-9 rounded-lg',
                    isActive && 'bg-primary/10 text-primary'
                  )}
                  onClick={() => onTabChange(section.id)}
                  aria-label={section.label}
                  title={section.label}
                >
                  <Icon className={cn('size-4', section.iconTone)} />
                </Button>
              );
            })}
        </div>
      </aside>
    );
  }

  return (
    <aside
      className={cn(
        'campaign-studio-sidebar border-border/60 bg-muted/20 hidden h-full min-h-0 min-w-0 flex-col overflow-hidden border-r lg:flex',
        className
      )}
    >
      <div className="flex items-center justify-between gap-2 border-b px-3 py-2.5">
        <div className="min-w-0">
          <p className="text-sm font-semibold">Campaign studio</p>
          <p className="text-muted-foreground text-[11px]">
            Frame, chronicle, tools
          </p>
        </div>
        {onCollapse ? (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-8 shrink-0"
            onClick={onCollapse}
            aria-label="Collapse campaign sidebar"
          >
            <PanelLeftClose className="size-4" />
          </Button>
        ) : null}
      </div>
      <nav
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain"
        aria-label="Campaign sections"
      >
        {groups.map(group => (
          <div key={group.group}>
            <p className="text-muted-foreground bg-muted/30 px-4 py-2 text-[10px] font-semibold tracking-wide uppercase">
              {CAMPAIGN_STUDIO_GROUP_LABELS[group.group]}
            </p>
            {group.sections.map(section => (
              <StudioNavItem
                key={section.id}
                section={section}
                isActive={section.id === activeTab}
                count={section.getCount?.(campaign)}
                onSelect={() => onTabChange(section.id)}
              />
            ))}
          </div>
        ))}
      </nav>
    </aside>
  );
}

export function CampaignStudioMobileNav({
  campaign,
  activeTab,
  onTabChange,
}: {
  campaign: Campaign;
  activeTab: TabValue;
  onTabChange: (tab: TabValue) => void;
}) {
  const groups = getCampaignStudioSectionsByGroup(campaign);
  const primary = groups.flatMap(g => g.sections).slice(0, 5);
  const overflow = groups.flatMap(g => g.sections).slice(5);

  return (
    <nav
      className="border-border/60 bg-background/95 supports-backdrop-filter:bg-background/80 fixed inset-x-0 bottom-0 z-40 border-t backdrop-blur lg:hidden"
      aria-label="Campaign sections"
    >
      <div className="flex items-stretch justify-around gap-0.5 px-1 py-1.5">
        {primary.map(section => {
          const Icon = section.icon;
          const isActive = section.id === activeTab;
          return (
            <button
              key={section.id}
              type="button"
              onClick={() => onTabChange(section.id)}
              className={cn(
                'flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-lg px-1 py-1.5 text-[10px] font-medium',
                isActive
                  ? 'bg-primary/10 text-primary'
                  : 'text-muted-foreground hover:bg-muted/60'
              )}
            >
              <Icon className={cn('size-4', section.iconTone)} />
              <span className="truncate">{section.label}</span>
            </button>
          );
        })}
      </div>
      {overflow.length > 0 ? (
        <div className="border-border/60 flex gap-1 overflow-x-auto border-t px-2 py-1.5">
          {overflow.map(section => {
            const isActive = section.id === activeTab;
            return (
              <button
                key={section.id}
                type="button"
                onClick={() => onTabChange(section.id)}
                className={cn(
                  'shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium',
                  isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground'
                )}
              >
                {section.label}
              </button>
            );
          })}
        </div>
      ) : null}
    </nav>
  );
}
