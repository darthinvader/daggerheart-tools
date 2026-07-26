import type {
  listCampaigns,
  listStandaloneBattles,
} from '@/features/campaigns/campaign-storage';

export type BattleFilter = 'all' | 'standalone' | 'campaign' | 'live';

export type StandaloneBattle = Awaited<
  ReturnType<typeof listStandaloneBattles>
>[number];
type Campaign = Awaited<ReturnType<typeof listCampaigns>>[number];
export type CampaignBattle = NonNullable<Campaign['battles']>[number] & {
  campaignId: string;
  campaignName: string;
};

export type SortedEntry =
  | {
      kind: 'standalone';
      id: string;
      updatedAt: string;
      battle: StandaloneBattle;
    }
  | {
      kind: 'campaign';
      id: string;
      updatedAt: string;
      battle: CampaignBattle;
    };
