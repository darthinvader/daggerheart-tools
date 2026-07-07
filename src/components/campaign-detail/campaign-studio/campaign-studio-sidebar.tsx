import { LayoutGrid, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { useState } from 'react';

import { getCampaignEntityCounts } from '@/components/campaign-detail/campaign-utils';
import { Button } from '@/components/ui/button';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer';
import { CAMPAIGN_PHASE_CONFIG } from '@/lib/campaign-phase-config';
import {
  CAMPAIGN_STUDIO_GROUP_LABELS,
  type CampaignStudioSectionDef,
  getCampaignStudioSectionsByGroup,
} from '@/lib/campaign-studio/sections';
import type { Campaign } from '@/lib/schemas/campaign';
import { cn } from '@/lib/utils';
import type { TabValue } from '@/routes/gm/campaigns/-campaign-detail/tab-config';

const MOBILE_PRIMARY_TABS: TabValue[] = [
  'overview',
  'sessions',
  'characters',
  'gm-tools',
];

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
        'group/nav hover:bg-muted/60 flex w-full touch-manipulation items-center gap-2.5 border-b text-left transition-colors',
        compact ? 'min-h-12 px-4 py-3' : 'min-h-11 px-4 py-2',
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
        <span
          className={cn(
            'text-muted-foreground mt-0.5 line-clamp-2 block text-[11px] leading-snug transition-opacity',
            !isActive && 'hidden lg:group-hover/nav:block'
          )}
        >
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
        'campaign-studio-sidebar border-border/60 bg-card/30 hidden h-full min-h-0 min-w-0 flex-col overflow-hidden border-r lg:flex',
        className
      )}
    >
      <div className="border-border/40 flex items-center justify-between gap-2 border-b px-3 py-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold tracking-tight">
            Campaign studio
          </p>
          <p className="text-muted-foreground truncate text-[11px]">
            {campaign.name}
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
      <SidebarStatsFooter campaign={campaign} />
    </aside>
  );
}

function SidebarStatsFooter({ campaign }: { campaign: Campaign }) {
  const counts = getCampaignEntityCounts(campaign);
  const phase = CAMPAIGN_PHASE_CONFIG[campaign.phase ?? 'act-1'];
  const PhaseIcon = phase.icon;

  return (
    <div className="border-border/40 text-muted-foreground shrink-0 border-t px-4 py-3 text-[10px]">
      <p className="mb-1.5 font-semibold tracking-wide uppercase">
        At a glance
      </p>
      <div
        className={cn(
          'mb-2 flex items-center gap-1.5 rounded-md border px-2 py-1.5 text-[11px] font-medium',
          phase.color
        )}
      >
        <PhaseIcon className="size-3 shrink-0" aria-hidden />
        <span className="truncate">{phase.label}</span>
      </div>
      <div className="grid grid-cols-2 gap-x-2 gap-y-1 tabular-nums">
        <span>{counts.sessions} sessions</span>
        <span>{counts.npcs} NPCs</span>
        <span>{counts.locations} locations</span>
        <span>{counts.quests} quests</span>
        <span className="col-span-2">{counts.players} players</span>
      </div>
    </div>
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
  const [sectionsOpen, setSectionsOpen] = useState(false);
  const groups = getCampaignStudioSectionsByGroup(campaign);
  const allSections = groups.flatMap(g => g.sections);
  const primary = allSections.filter(s => MOBILE_PRIMARY_TABS.includes(s.id));
  const isOverflowActive = !MOBILE_PRIMARY_TABS.includes(activeTab);
  const activeSection = allSections.find(s => s.id === activeTab);

  const handleTabSelect = (tab: TabValue) => {
    onTabChange(tab);
    setSectionsOpen(false);
  };

  return (
    <>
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
                onClick={() => handleTabSelect(section.id)}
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
          <button
            type="button"
            onClick={() => setSectionsOpen(true)}
            className={cn(
              'flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-lg px-1 py-1.5 text-[10px] font-medium',
              isOverflowActive
                ? 'bg-primary/10 text-primary'
                : 'text-muted-foreground hover:bg-muted/60'
            )}
            aria-label={
              isOverflowActive && activeSection
                ? `Current section: ${activeSection.label}. Open all sections`
                : 'Open all sections'
            }
          >
            <LayoutGrid className="size-4" />
            <span className="truncate">
              {isOverflowActive && activeSection
                ? activeSection.label
                : 'Sections'}
            </span>
          </button>
        </div>
      </nav>

      <Drawer open={sectionsOpen} onOpenChange={setSectionsOpen}>
        <DrawerContent className="max-h-[85vh]">
          <DrawerHeader className="border-b pb-3 text-left">
            <DrawerTitle>Campaign sections</DrawerTitle>
            <p className="text-muted-foreground text-sm">
              Jump to any part of your campaign studio
            </p>
          </DrawerHeader>
          <nav
            className="overflow-y-auto overscroll-contain pb-6"
            aria-label="All campaign sections"
          >
            {groups.map(group => (
              <div key={group.group}>
                <p className="text-muted-foreground bg-muted/30 px-4 py-2 text-[10px] font-semibold tracking-wide uppercase">
                  {CAMPAIGN_STUDIO_GROUP_LABELS[group.group]}
                </p>
                {group.sections.map(section => (
                  <DrawerClose key={section.id} asChild>
                    <div>
                      <StudioNavItem
                        section={section}
                        isActive={section.id === activeTab}
                        count={section.getCount?.(campaign)}
                        onSelect={() => handleTabSelect(section.id)}
                        compact
                      />
                    </div>
                  </DrawerClose>
                ))}
              </div>
            ))}
          </nav>
        </DrawerContent>
      </Drawer>
    </>
  );
}
