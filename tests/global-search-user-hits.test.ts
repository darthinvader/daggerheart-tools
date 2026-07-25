import { describe, expect, it } from 'vitest';

import {
  buildEncounterHits,
  buildMyHomebrewHits,
  buildPublicHomebrewHits,
  collectCampaignBattleRefs,
} from '@/features/global-search/build-user-hits';

describe('global search user hits', () => {
  it('builds homebrew and encounter navigation targets', () => {
    const homebrewHits = buildMyHomebrewHits([
      {
        id: 'hb-1',
        ownerId: 'user-1',
        contentType: 'adversary',
        visibility: 'private',
        name: 'Clockwork Sentinel',
        description: 'A tireless guardian',
        tags: ['construct'],
        forkedFrom: null,
        campaignLinks: [],
        forkCount: 0,
        viewCount: 0,
        starCount: 0,
        commentCount: 0,
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
        content: {
          contentType: 'adversary',
          name: 'Clockwork Sentinel',
          description: 'A tireless guardian',
          tier: 1,
          role: 'bruiser',
          motive: 'guard',
          difficulty: 10,
          hp: 6,
          stress: 3,
          attack: {
            name: 'Brass Fist',
            range: 'melee',
            trait: 'Strength',
            damage: { diceType: 6, count: 1, modifier: 1, type: 'phy' },
          },
          experiences: [],
          features: [],
        },
      },
    ]);

    expect(homebrewHits[0]?.to).toBe('/homebrew/');
    expect(homebrewHits[0]?.searchText).toContain('clockwork sentinel');

    const publicHits = buildPublicHomebrewHits([
      {
        id: 'hb-public-1',
        ownerId: 'user-2',
        contentType: 'adversary',
        visibility: 'public',
        name: 'Clockwork Sentinel',
        description: 'A tireless guardian',
        tags: ['construct'],
        forkedFrom: null,
        campaignLinks: [],
        forkCount: 0,
        viewCount: 0,
        starCount: 0,
        commentCount: 0,
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
        content: {
          contentType: 'adversary',
          name: 'Clockwork Sentinel',
          description: 'A tireless guardian',
          tier: 1,
          role: 'bruiser',
          motive: 'guard',
          difficulty: 10,
          hp: 6,
          stress: 3,
          attack: {
            name: 'Brass Fist',
            range: 'melee',
            trait: 'Strength',
            damage: { diceType: 6, count: 1, modifier: 1, type: 'phy' },
          },
          experiences: [],
          features: [],
        },
      },
    ]);
    expect(publicHits[0]?.to).toBe('/homebrew/');
    expect(publicHits[0]?.search).toEqual({
      tab: 'community',
      q: 'Clockwork Sentinel',
    });

    const campaignBattles = collectCampaignBattleRefs([
      {
        id: 'camp-1',
        name: 'Curse of the Hollow King',
        battles: [{ id: 'battle-1', name: 'Throne Room Ambush' }],
      },
    ]);

    const encounterHits = buildEncounterHits(
      [
        {
          id: 'solo-1',
          name: 'Wolves at the Gate',
          createdAt: '',
          updatedAt: '',
        },
      ],
      campaignBattles
    );

    expect(encounterHits).toHaveLength(2);
    expect(encounterHits[0]).toMatchObject({
      to: '/gm/battles',
      search: { battleId: 'solo-1' },
    });
    expect(encounterHits[1]).toMatchObject({
      to: '/gm/campaigns/$id',
      params: { id: 'camp-1' },
      search: { tab: 'gm-tools', battleId: 'battle-1' },
    });
  });
});
