import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { Flame, FolderOpen, Plus, Swords } from 'lucide-react';
import { type KeyboardEvent, useMemo, useState } from 'react';
import { toast } from 'sonner';

import {
  BattleListSkeleton,
  BattlesEmptyState,
  CampaignBattleRow,
  StandaloneBattleRow,
} from '@/components/gm/battles/battle-list-rows';
import { GmListStack, GmStatTile } from '@/components/gm/gm-surface';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  createStandaloneBattle,
  deleteStandaloneBattle,
  listCampaigns,
  listStandaloneBattles,
} from '@/features/campaigns/campaign-storage';
import { campaignKeys } from '@/features/campaigns/use-campaign-query';
import { cn } from '@/lib/utils';

type BattleFilter = 'all' | 'standalone' | 'campaign' | 'live';

const FILTER_OPTIONS: Array<{ id: BattleFilter; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'standalone', label: 'Standalone' },
  { id: 'campaign', label: 'Campaign' },
  { id: 'live', label: 'Live' },
];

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

  const campaignBattles = useMemo(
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

  const sortedEntries = useMemo(() => {
    type Entry =
      | {
          kind: 'standalone';
          id: string;
          updatedAt: string;
          battle: (typeof standaloneBattles)[number];
        }
      | {
          kind: 'campaign';
          id: string;
          updatedAt: string;
          battle: (typeof campaignBattles)[number];
        };

    const standalone: Entry[] = standaloneBattles.map(battle => ({
      kind: 'standalone',
      id: `s-${battle.id}`,
      updatedAt: battle.updatedAt,
      battle,
    }));

    const campaign: Entry[] = campaignBattles.map(battle => ({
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
  }, [standaloneBattles, campaignBattles, filter]);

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
      <div className="grid grid-cols-3 gap-2">
        <GmStatTile
          icon={Swords}
          label="Total battles"
          value={totalCount}
          tone="rose"
        />
        <GmStatTile
          icon={FolderOpen}
          label="Campaign"
          value={campaignBattles.length}
          tone="blue"
        />
        <GmStatTile
          icon={Flame}
          label="Live now"
          value={liveCount}
          tone="orange"
        />
      </div>

      <div className="gm-surface-card flex flex-wrap items-center gap-2 px-2.5 py-1.5">
        <Swords className="size-3.5 shrink-0 text-rose-500" aria-hidden />
        <Input
          placeholder="New battle name…"
          value={newBattleName}
          onChange={e => setNewBattleName(e.target.value)}
          onKeyDown={handleKeyDown}
          aria-label="New battle name"
          className="h-8 min-w-[10rem] flex-1 border-0 bg-transparent px-1 shadow-none focus-visible:ring-0"
        />
        <Button
          size="sm"
          onClick={handleCreateBattle}
          disabled={createBattleMutation.isPending}
          className="h-8 shrink-0 gap-1 px-2.5"
        >
          <Plus className="size-3.5" />
          {createBattleMutation.isPending ? 'Creating…' : 'Create'}
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {FILTER_OPTIONS.map(option => (
          <Button
            key={option.id}
            type="button"
            size="sm"
            variant={filter === option.id ? 'secondary' : 'ghost'}
            className={cn(
              'h-7 rounded-full px-2.5 text-xs',
              filter === option.id && 'ring-primary/20 ring-1'
            )}
            onClick={() => setFilter(option.id)}
          >
            {option.label}
          </Button>
        ))}
        <span className="text-muted-foreground ml-auto text-[10px] tabular-nums">
          {sortedEntries.length} shown
        </span>
      </div>

      {isLoading ? (
        <BattleListSkeleton />
      ) : sortedEntries.length === 0 ? (
        <BattlesEmptyState filter={filter} />
      ) : (
        <GmListStack>
          {sortedEntries.map(entry =>
            entry.kind === 'standalone' ? (
              <StandaloneBattleRow
                key={entry.id}
                battle={entry.battle}
                onDelete={id => deleteBattleMutation.mutate(id)}
              />
            ) : (
              <CampaignBattleRow key={entry.id} battle={entry.battle} />
            )
          )}
        </GmListStack>
      )}
    </div>
  );
}
