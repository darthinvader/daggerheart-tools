import type { StandaloneBattleSummary } from '@/features/campaigns/campaign-storage';
import type { GlobalSearchHit } from '@/lib/global-search/types';
import type { HomebrewContent } from '@/lib/schemas/homebrew';
import { getContentTypeLabel } from '@/lib/schemas/homebrew';

export function buildCharacterHits(
  characters: Array<{
    id: string;
    name: string;
    className: string;
    subclass: string;
    ancestry: string;
    community: string;
    level: number;
    deletedAt?: string | null;
  }>
): GlobalSearchHit[] {
  return characters
    .filter(character => !character.deletedAt)
    .map(character => {
      const subtitle = [
        character.className,
        character.subclass,
        character.ancestry,
        `Level ${character.level}`,
      ]
        .filter(Boolean)
        .join(' · ');

      return {
        id: `char:${character.id}`,
        category: 'character' as const,
        title: character.name,
        subtitle,
        searchText: [
          character.name,
          character.className,
          character.subclass,
          character.ancestry,
          character.community,
        ]
          .join(' ')
          .toLowerCase(),
        to: '/character/$characterId',
        params: { characterId: character.id },
      };
    });
}

export function buildCampaignHits(
  campaigns: Array<{
    id: string;
    name: string;
    frame: {
      pitch: string;
      themes: string[];
      name: string;
    };
  }>
): GlobalSearchHit[] {
  return campaigns.map(campaign => ({
    id: `campaign:${campaign.id}`,
    category: 'campaign' as const,
    title: campaign.name,
    subtitle: campaign.frame.pitch || campaign.frame.name,
    searchText: [
      campaign.name,
      campaign.frame.name,
      campaign.frame.pitch,
      ...campaign.frame.themes,
    ]
      .join(' ')
      .toLowerCase(),
    to: '/gm/campaigns/$id',
    params: { id: campaign.id },
  }));
}

function homebrewSearchText(item: HomebrewContent): string {
  return [item.name, item.description, item.contentType, ...(item.tags ?? [])]
    .join(' ')
    .toLowerCase();
}

export function buildMyHomebrewHits(
  items: HomebrewContent[]
): GlobalSearchHit[] {
  return items.map(item => ({
    id: `homebrew-mine:${item.id}`,
    category: 'homebrew',
    title: item.name,
    subtitle: `${getContentTypeLabel(item.contentType)} · My homebrew`,
    searchText: homebrewSearchText(item),
    to: '/homebrew/',
  }));
}

export function buildPublicHomebrewHits(
  items: HomebrewContent[]
): GlobalSearchHit[] {
  return items.map(item => ({
    id: `homebrew-public:${item.id}`,
    category: 'homebrew',
    title: item.name,
    subtitle: `${getContentTypeLabel(item.contentType)} · Public homebrew`,
    searchText: homebrewSearchText(item),
    to: '/homebrew/',
    search: { tab: 'community', q: item.name },
  }));
}

export interface CampaignBattleRef {
  id: string;
  name: string;
  campaignId: string;
  campaignName: string;
}

export function buildEncounterHits(
  standaloneBattles: StandaloneBattleSummary[],
  campaignBattles: CampaignBattleRef[]
): GlobalSearchHit[] {
  const standaloneHits: GlobalSearchHit[] = standaloneBattles.map(battle => ({
    id: `encounter-standalone:${battle.id}`,
    category: 'encounter',
    title: battle.name,
    subtitle: 'Standalone battle',
    searchText: battle.name.toLowerCase(),
    to: '/gm/battles',
    search: { battleId: battle.id },
  }));

  const campaignHits: GlobalSearchHit[] = campaignBattles.map(battle => ({
    id: `encounter-campaign:${battle.campaignId}:${battle.id}`,
    category: 'encounter',
    title: battle.name,
    subtitle: battle.campaignName,
    searchText: [battle.name, battle.campaignName].join(' ').toLowerCase(),
    to: '/gm/campaigns/$id',
    params: { id: battle.campaignId },
    search: { tab: 'gm-tools', battleId: battle.id },
  }));

  return [...standaloneHits, ...campaignHits];
}

export function collectCampaignBattleRefs(
  campaigns: Array<{
    id: string;
    name: string;
    battles?: Array<{ id: string; name: string }>;
  }>
): CampaignBattleRef[] {
  return campaigns.flatMap(campaign =>
    (campaign.battles ?? []).map(battle => ({
      id: battle.id,
      name: battle.name,
      campaignId: campaign.id,
      campaignName: campaign.name,
    }))
  );
}
