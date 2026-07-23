import { Link } from '@tanstack/react-router';
import { Flame, FolderOpen, FolderPlus, Play, Swords } from 'lucide-react';
import type { ReactNode } from 'react';

import { GmSectionTitle } from '@/components/gm/gm-page-shell';
import { GmListRow, GmListStack, GmStatTile } from '@/components/gm/gm-surface';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import type { StandaloneBattleSummary } from '@/features/campaigns/campaign-storage';
import { BATTLE_STATUS_COLORS } from '@/lib/battle-status-config';
import type { Campaign } from '@/lib/schemas/campaign';
import { cn } from '@/lib/utils';
import { formatRelativeTime } from '@/lib/utils/date';

type CampaignBattle = NonNullable<Campaign['battles']>[number] & {
  campaignId: string;
  campaignName: string;
};

export type GmDashboardSnapshot = {
  campaigns: Campaign[];
  standaloneBattles: StandaloneBattleSummary[];
  recentCampaign: Campaign | null;
  recentCampaigns: Campaign[];
  liveBattles: CampaignBattle[];
  liveCount: number;
  savedBattleCount: number;
};

function ViewAllLink({ to, label }: { to: string; label: string }) {
  return (
    <Link
      to={to}
      className="text-muted-foreground hover:text-foreground text-[11px] font-medium transition-colors"
    >
      {label}
    </Link>
  );
}

export function GmDashboardStats({
  snapshot,
  isLoading,
}: {
  snapshot: GmDashboardSnapshot;
  isLoading: boolean;
}) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-3 gap-2">
        {Array.from({ length: 3 }).map((_, index) => (
          <Skeleton key={index} className="h-14 rounded-lg" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-3 gap-2">
      <GmStatTile
        icon={FolderOpen}
        label="Campaigns"
        value={snapshot.campaigns.length}
        tone="blue"
      />
      <GmStatTile
        icon={Flame}
        label="Live battles"
        value={snapshot.liveCount}
        tone="rose"
      />
      <GmStatTile
        icon={Swords}
        label="Saved fights"
        value={snapshot.savedBattleCount}
        tone="amber"
      />
    </div>
  );
}

export function GmDashboardContinue({ campaign }: { campaign: Campaign }) {
  return (
    <section>
      <GmSectionTitle title="Resume" />
      <GmListStack>
        <GmListRow
          to="/gm/campaigns/$id"
          params={{ id: campaign.id }}
          search={{ tab: 'overview' }}
          stripeTone="amber"
          icon={FolderOpen}
          iconAlign="center"
          title={campaign.name}
          subtitle={`Last opened ${formatRelativeTime(campaign.updatedAt)}`}
        />
      </GmListStack>
    </section>
  );
}

export function GmDashboardLiveBattles({
  battles,
}: {
  battles: CampaignBattle[];
}) {
  if (battles.length === 0) return null;

  return (
    <section>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <GmSectionTitle title="Live at the table" className="mb-0" />
        <ViewAllLink to="/gm/battles" label="All battles" />
      </div>
      <GmListStack>
        {battles.map(battle => (
          <GmListRow
            key={`${battle.campaignId}-${battle.id}`}
            stripeTone="rose"
            icon={Swords}
            title={battle.name}
            subtitle={battle.campaignName}
            meta={
              <Badge
                variant="outline"
                className={cn(
                  'h-5 text-[10px]',
                  BATTLE_STATUS_COLORS[battle.status]
                )}
              >
                {battle.status}
              </Badge>
            }
            trailing={
              <Button variant="outline" size="sm" asChild className="h-8 gap-1">
                <Link
                  to="/gm/campaigns/$id/battle"
                  params={{ id: battle.campaignId }}
                  search={{ tab: 'gm-tools', battleId: battle.id }}
                >
                  <Play className="size-3.5" />
                  <span className="hidden sm:inline">Open</span>
                </Link>
              </Button>
            }
            className="ring-primary/30 ring-1"
          />
        ))}
      </GmListStack>
    </section>
  );
}

export function GmDashboardRecentCampaigns({
  campaigns,
}: {
  campaigns: Campaign[];
}) {
  if (campaigns.length === 0) return null;

  return (
    <section>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <GmSectionTitle title="Recent campaigns" className="mb-0" />
        <ViewAllLink to="/gm/campaigns" label="View all" />
      </div>
      <GmListStack>
        {campaigns.map(campaign => (
          <GmListRow
            key={campaign.id}
            to="/gm/campaigns/$id"
            params={{ id: campaign.id }}
            search={{ tab: 'overview' }}
            stripeTone="blue"
            icon={FolderOpen}
            iconAlign="center"
            title={campaign.name}
            subtitle={formatRelativeTime(campaign.updatedAt)}
          />
        ))}
      </GmListStack>
    </section>
  );
}

export function GmDashboardEmptyHint() {
  return (
    <div className="gm-surface-card flex flex-wrap items-center justify-between gap-2 px-2.5 py-2">
      <p className="text-muted-foreground text-xs leading-snug">
        No campaigns yet — start from an SRD frame template.
      </p>
      <Button asChild size="sm" className="h-7 shrink-0">
        <Link to="/gm/campaigns/new">
          <FolderPlus className="mr-1.5 size-3.5" />
          New campaign
        </Link>
      </Button>
    </div>
  );
}

export function GmDashboardSkeleton() {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-2">
        {Array.from({ length: 3 }).map((_, index) => (
          <Skeleton key={index} className="h-14 rounded-lg" />
        ))}
      </div>
      <div>
        <Skeleton className="mb-1.5 h-3 w-20" />
        <Skeleton className="h-[4.5rem] rounded-lg" />
      </div>
    </div>
  );
}

export function GmDashboardBody({
  snapshot,
  isLoading,
}: {
  snapshot: GmDashboardSnapshot;
  isLoading: boolean;
}) {
  if (isLoading) {
    return <GmDashboardSkeleton />;
  }

  const sections: ReactNode[] = [];

  if (snapshot.recentCampaign) {
    sections.push(
      <GmDashboardContinue key="resume" campaign={snapshot.recentCampaign} />
    );
  }

  if (snapshot.campaigns.length === 0) {
    sections.push(<GmDashboardEmptyHint key="empty" />);
  }

  if (snapshot.liveBattles.length > 0) {
    sections.push(
      <GmDashboardLiveBattles key="live" battles={snapshot.liveBattles} />
    );
  }

  const recentWithoutResume = snapshot.recentCampaign
    ? snapshot.recentCampaigns.filter(
        campaign => campaign.id !== snapshot.recentCampaign?.id
      )
    : snapshot.recentCampaigns;

  if (recentWithoutResume.length > 0) {
    sections.push(
      <GmDashboardRecentCampaigns
        key="recent"
        campaigns={recentWithoutResume.slice(0, 3)}
      />
    );
  }

  return <div className="space-y-3">{sections}</div>;
}
