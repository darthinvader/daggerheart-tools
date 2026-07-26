import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { type KeyboardEvent, useMemo, useState } from 'react';
import { toast } from 'sonner';

import {
  createStandaloneBattle,
  deleteStandaloneBattle,
  listCampaigns,
  listStandaloneBattles,
} from '@/features/campaigns/campaign-storage';
import { campaignKeys } from '@/features/campaigns/use-campaign-query';

import {
  BattleEntries,
  BattleFilterChips,
  BattleStatsTiles,
  CreateBattleBar,
} from './battles-hub-parts';
import type {
  BattleFilter,
  CampaignBattle,
  SortedEntry,
  StandaloneBattle,
} from './battles-hub-types';

const FILTER_OPTIONS: Array<{ id: BattleFilter; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'standalone', label: 'Standalone' },
  { id: 'campaign', label: 'Campaign' },
  { id: 'live', label: 'Live' },
];

function buildSortedEntries(
  standaloneBattles: StandaloneBattle[],
  campaignBattles: CampaignBattle[],
  filter: BattleFilter
): SortedEntry[] {
  const standalone: SortedEntry[] = standaloneBattles.map(battle => ({
    kind: 'standalone',
    id: `s-${battle.id}`,
    updatedAt: battle.updatedAt,
    battle,
  }));

  const campaign: SortedEntry[] = campaignBattles.map(battle => ({
    kind: 'campaign',
    id: `c-${battle.campaignId}-${battle.id}`,
    updatedAt: battle.updatedAt ?? '',
    battle,
  }));

  let entries = [...standalone, ...campaign];

  if (filter === 'standalone') {
    entries = entries.filter(entry => entry.kind === 'standalone');
  } else if (filter === 'campaign') {
    entries = entries.filter(entry => entry.kind === 'campaign');
  } else if (filter === 'live') {
    entries = entries.filter(
      entry =>
        entry.kind === 'campaign' &&
        (entry.battle.status === 'active' || entry.battle.status === 'paused')
    );
  }

  return [...entries].sort(
    (a, b) =>
      new Date(b.updatedAt || 0).getTime() -
      new Date(a.updatedAt || 0).getTime()
  );
}

export function BattlesHub() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [newBattleName, setNewBattleName] = useState('');
  const [filter, setFilter] = useState<BattleFilter>('all');

  const { data: standaloneBattles = [], isLoading: isLoadingStandalone } =
    useQuery({
      queryKey: ['standalone-battles'],
      queryFn: listStandaloneBattles,
    });

  const { data: campaigns = [], isLoading: isLoadingCampaigns } = useQuery({
    queryKey: [...campaignKeys.all, 'list'] as const,
    queryFn: listCampaigns,
  });

  const campaignBattles = useMemo<CampaignBattle[]>(
    () =>
      campaigns.flatMap(campaign =>
        (campaign.battles ?? []).map(battle => ({
          ...battle,
          campaignId: campaign.id,
          campaignName: campaign.name,
        }))
      ),
    [campaigns]
  );

  const liveCount = useMemo(
    () =>
      campaignBattles.filter(
        b => b.status === 'active' || b.status === 'paused'
      ).length,
    [campaignBattles]
  );

  const sortedEntries = useMemo(
    () => buildSortedEntries(standaloneBattles, campaignBattles, filter),
    [standaloneBattles, campaignBattles, filter]
  );

  const createBattleMutation = useMutation({
    mutationFn: async (name: string) =>
      createStandaloneBattle({
        name: name.trim() || 'New battle',
        characters: [],
        adversaries: [],
        environments: [],
        spotlight: null,
        spotlightHistory: [],
        spotlightHistoryTimeline: [],
        rollHistory: [],
        currentRound: 1,
        fearPool: 0,
        useMassiveThreshold: false,
        notes: '',
        status: 'planning',
      }),
    onSuccess: battle => {
      setNewBattleName('');
      void queryClient.invalidateQueries({ queryKey: ['standalone-battles'] });
      void navigate({
        to: '/gm/battles',
        search: { battleId: battle.id },
      });
    },
    onError: () => toast.error('Failed to create battle'),
  });

  const deleteBattleMutation = useMutation({
    mutationFn: deleteStandaloneBattle,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['standalone-battles'] });
    },
    onError: () => toast.error('Failed to delete battle'),
  });

  const handleCreateBattle = () => {
    if (!createBattleMutation.isPending) {
      createBattleMutation.mutate(newBattleName);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') handleCreateBattle();
  };

  const isLoading = isLoadingStandalone || isLoadingCampaigns;
  const totalCount = standaloneBattles.length + campaignBattles.length;

  return (
    <div className="gm-battles-hub w-full space-y-2.5">
      <BattleStatsTiles
        totalCount={totalCount}
        campaignCount={campaignBattles.length}
        liveCount={liveCount}
      />

      <CreateBattleBar
        name={newBattleName}
        onNameChange={setNewBattleName}
        onKeyDown={handleKeyDown}
        onCreate={handleCreateBattle}
        isCreating={createBattleMutation.isPending}
      />

      <BattleFilterChips
        options={FILTER_OPTIONS}
        filter={filter}
        onFilterChange={setFilter}
        shownCount={sortedEntries.length}
      />

      <BattleEntries
        isLoading={isLoading}
        filter={filter}
        entries={sortedEntries}
        onDelete={id => deleteBattleMutation.mutate(id)}
      />
    </div>
  );
}
