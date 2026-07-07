import type { Campaign } from '@/lib/schemas/campaign';

export function getCampaignEntityCounts(campaign: Campaign) {
  const sessions = campaign.sessions ?? [];
  const npcs = campaign.npcs ?? [];
  const locations = campaign.locations ?? [];
  const quests = campaign.quests ?? [];
  const players = campaign.players ?? [];
  const organizations = campaign.organizations ?? [];

  return {
    sessions: sessions.length,
    npcs: npcs.length,
    locations: locations.length,
    quests: quests.length,
    players: players.length,
    organizations: organizations.length,
    chronicleTotal:
      sessions.length +
      npcs.length +
      locations.length +
      quests.length +
      organizations.length,
  };
}

export function getComplexityInfo(complexity: string) {
  switch (complexity) {
    case '1':
      return {
        label: 'Low',
        color: 'bg-green-500/10 text-green-600 border-green-500/30',
        description: 'Traditional fantasy, minimal custom mechanics',
      };
    case '2':
      return {
        label: 'Medium',
        color: 'bg-amber-500/10 text-amber-600 border-amber-500/30',
        description: 'Some additional mechanics and deeper political themes',
      };
    case '3':
      return {
        label: 'High',
        color: 'bg-red-500/10 text-red-600 border-red-500/30',
        description: 'Requires comfortable homebrewing and custom content',
      };
    case '4':
      return {
        label: 'Very High',
        color: 'bg-purple-500/10 text-purple-600 border-purple-500/30',
        description: 'Extensive custom content and advanced mechanics',
      };
    default:
      return {
        label: 'Unknown',
        color: 'bg-gray-500/10 text-gray-600',
        description: '',
      };
  }
}
