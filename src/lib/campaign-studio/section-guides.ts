import type { TabValue } from '@/routes/gm/campaigns/-campaign-detail/tab-config';

export type CampaignSectionGuide = {
  headline: string;
  body: string;
  steps?: string[];
};

const CAMPAIGN_SECTION_GUIDES: Partial<Record<TabValue, CampaignSectionGuide>> =
  {
    overview: {
      headline: 'Set the table',
      body: 'Your pitch and tone are what players feel before session one. Start with a hook, then layer themes and touchstones so everyone shares the same fantasy.',
      steps: [
        'Write a 2–3 sentence campaign pitch',
        'Add tone words and themes',
        'Capture the setting snapshot players need',
      ],
    },
    world: {
      headline: 'Build the world',
      body: 'Distinctions and principles make your setting feel unique at the table — not just on paper. Tie lore to things characters can interact with.',
      steps: [
        'Define what makes this world different',
        'Draft the inciting incident hooks',
        'Add character-creation guidance for players',
      ],
    },
    mechanics: {
      headline: 'House rules & moves',
      body: 'Document only what differs from the SRD. Short, scannable rules keep play fast and avoid mid-session debates.',
    },
    'session-zero': {
      headline: 'Session zero',
      body: 'Safety tools and expectations belong here before dice hit the table. A few minutes of clarity saves hours of friction later.',
    },
    sessions: {
      headline: 'Chronicle your table',
      body: 'Each session note becomes searchable history — who showed up, what changed, and where the story left off.',
      steps: [
        'Add a session after each game night',
        'Link NPCs, locations, and quests involved',
        'Note quest progress and rewards',
      ],
    },
    characters: {
      headline: 'Populate your cast',
      body: 'NPCs are the face of your world. Give allies motives and villains secrets — link them to places and quests so they stay relevant.',
    },
    locations: {
      headline: 'Map the story',
      body: 'Locations anchor scenes. Points of interest inside a city turn “we go to town” into memorable set pieces.',
    },
    quests: {
      headline: 'Threads & objectives',
      body: 'Quests track what the party is pursuing; story threads track what you are foreshadowing. Use both for long-arc campaigns.',
    },
    organizations: {
      headline: 'Factions & power',
      body: 'Organizations give the world politics. Allies and enemies between factions create pressure without a single main villain.',
    },
    players: {
      headline: 'Your party',
      body: 'Invite players, track roster, and manage shared party inventory from one place.',
    },
    'gm-tools': {
      headline: 'Prep at the table',
      body: 'Generators, clocks, and checklists for when inspiration needs a nudge mid-session.',
    },
    calendar: {
      headline: 'Track in-world time',
      body: 'Advance campaign days, watch moons and seasons, and pin sessions, travel, and story beats to the grid.',
      steps: [
        'Set today with +1 Day / +1 Week when play moves forward',
        'Add events on days — multi-day spans work for travel and festivals',
        'Export or import calendars to reuse settings across campaigns',
      ],
    },
    'beast-feast': {
      headline: 'Hunt, harvest, cook',
      body: 'Kitchen tracks party ingredients and downtime meals. The Rulebook tab has full GM/player reference — HP harvest tables, d20 generators, beast matrix, featured effects, and equipment.',
      steps: [
        'Harvest beasts in Rulebook → Beast Matrix (or add ingredients manually)',
        'Select ingredients, set party tier, roll flavor dice when cooking',
        'Spend Meal Rating to clear HP/Stress; save new recipes to the cookbook',
      ],
    },
  };

export function getCampaignSectionGuide(
  tab: TabValue
): CampaignSectionGuide | undefined {
  return CAMPAIGN_SECTION_GUIDES[tab];
}
