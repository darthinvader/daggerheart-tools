import { useQuery } from '@tanstack/react-query';
import {
  createFileRoute,
  type ErrorComponentProps,
} from '@tanstack/react-router';
import { LayoutDashboard } from 'lucide-react';
import { useMemo } from 'react';

import {
  GmDashboardBody,
  type GmDashboardSnapshot,
  GmDashboardStats,
} from '@/components/gm/dashboard/gm-dashboard-panels';
import { GmWorkspacePage } from '@/components/gm/gm-workspace-page';
import { RouteErrorFallback } from '@/components/ui/route-error-fallback';
import {
  listCampaigns,
  listStandaloneBattles,
} from '@/features/campaigns/campaign-storage';
import { campaignKeys } from '@/features/campaigns/use-campaign-query';

export const Route = createFileRoute('/gm/')({
  component: GmDashboard,
  errorComponent: ({ error }: ErrorComponentProps) => (
    <RouteErrorFallback error={error} />
  ),
});

function buildDashboardSnapshot(
  campaigns: Awaited<ReturnType<typeof listCampaigns>>,
  standaloneBattles: Awaited<ReturnType<typeof listStandaloneBattles>>
): GmDashboardSnapshot {
  const sortedCampaigns = [...campaigns].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );

  const campaignBattles = campaigns.flatMap(campaign =>
    (campaign.battles ?? []).map(battle => ({
      ...battle,
      campaignId: campaign.id,
      campaignName: campaign.name,
    }))
  );

  const liveBattles = campaignBattles
    .filter(battle => battle.status === 'active' || battle.status === 'paused')
    .sort(
      (a, b) =>
        new Date(b.updatedAt ?? 0).getTime() -
        new Date(a.updatedAt ?? 0).getTime()
    );

  return {
    campaigns,
    standaloneBattles,
    recentCampaign: sortedCampaigns[0] ?? null,
    recentCampaigns: sortedCampaigns,
    liveBattles,
    liveCount: liveBattles.length,
    savedBattleCount: campaignBattles.length + standaloneBattles.length,
  };
}

function GmDashboard() {
  const { data: campaigns = [], isLoading: isLoadingCampaigns } = useQuery({
    queryKey: [...campaignKeys.all, 'list'] as const,
    queryFn: listCampaigns,
  });

  const { data: standaloneBattles = [], isLoading: isLoadingBattles } =
    useQuery({
      queryKey: ['standalone-battles'] as const,
      queryFn: listStandaloneBattles,
    });

  const isLoading = isLoadingCampaigns || isLoadingBattles;

  const snapshot = useMemo(
    () => buildDashboardSnapshot(campaigns, standaloneBattles),
    [campaigns, standaloneBattles]
  );

  return (
    <GmWorkspacePage
      icon={LayoutDashboard}
      tone="amber"
      title="Command center"
      description="Resume play, spot live battles, and jump back into recent campaigns."
      contentWidth="full"
    >
      <div className="gm-dashboard w-full space-y-3">
        <GmDashboardStats snapshot={snapshot} isLoading={isLoading} />
        <GmDashboardBody snapshot={snapshot} isLoading={isLoading} />
      </div>
    </GmWorkspacePage>
  );
}
