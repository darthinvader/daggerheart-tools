import { BookOpen, MapPin, Scroll, Target, User, Users } from 'lucide-react';

import { getCampaignEntityCounts } from '@/components/campaign-detail/campaign-utils';
import { Button } from '@/components/ui/button';
import type { Campaign } from '@/lib/schemas/campaign';
import type { TabValue } from '@/routes/gm/campaigns/-campaign-detail/tab-config';

const STAT_ITEMS: {
  tab: TabValue;
  label: string;
  icon: typeof Scroll;
  getCount: (counts: ReturnType<typeof getCampaignEntityCounts>) => number;
}[] = [
  {
    tab: 'sessions',
    label: 'Sessions',
    icon: Scroll,
    getCount: c => c.sessions,
  },
  { tab: 'characters', label: 'NPCs', icon: User, getCount: c => c.npcs },
  {
    tab: 'locations',
    label: 'Locations',
    icon: MapPin,
    getCount: c => c.locations,
  },
  { tab: 'quests', label: 'Quests', icon: Target, getCount: c => c.quests },
  { tab: 'players', label: 'Players', icon: Users, getCount: c => c.players },
];

export function CampaignOverviewQuickStats({
  campaign,
  onNavigateTab,
}: {
  campaign: Campaign;
  onNavigateTab: (tab: TabValue) => void;
}) {
  const counts = getCampaignEntityCounts(campaign);

  return (
    <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
      {STAT_ITEMS.map(item => {
        const Icon = item.icon;
        const count = item.getCount(counts);
        return (
          <Button
            key={item.tab}
            type="button"
            variant="outline"
            className="hover:bg-muted/60 h-auto flex-col items-start gap-1 px-3 py-2.5 text-left"
            onClick={() => onNavigateTab(item.tab)}
          >
            <span className="text-muted-foreground flex w-full items-center gap-1.5 text-[11px] font-medium">
              <Icon className="size-3.5" />
              {item.label}
            </span>
            <span className="text-foreground text-xl font-semibold tabular-nums">
              {count}
            </span>
          </Button>
        );
      })}
    </div>
  );
}

export function CampaignFrameSetupProgress({
  filled,
  total,
  percent,
}: {
  filled: number;
  total: number;
  percent: number;
}) {
  return (
    <div className="border-border/60 bg-muted/20 rounded-lg border px-3 py-2.5">
      <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
        <span className="text-muted-foreground flex items-center gap-1.5 font-medium">
          <BookOpen className="size-3.5" />
          Frame setup
        </span>
        <span className="text-foreground font-semibold tabular-nums">
          {filled}/{total} · {percent}%
        </span>
      </div>
      <div className="bg-muted h-1.5 overflow-hidden rounded-full">
        <div
          className="bg-primary h-full rounded-full transition-all duration-300"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
