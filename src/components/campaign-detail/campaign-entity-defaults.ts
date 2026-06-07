import type {
  CampaignLocation,
  CampaignNPC,
  CampaignOrganization,
  CampaignQuest,
} from '@/lib/schemas/campaign';

/** Default payload for `addNPC` — shared across entity handler hooks. */
export function defaultNPCPayload(
  name: string
): Omit<CampaignNPC, 'id' | 'createdAt' | 'updatedAt'> {
  return {
    name,
    titleRole: '',
    description: '',
    personality: '',
    motivation: '',
    backgroundHistory: '',
    secrets: '',
    connections: [],
    locationIds: [],
    organizationIds: [],
    allyNpcIds: [],
    enemyNpcIds: [],
    allyOrganizationIds: [],
    enemyOrganizationIds: [],
    status: 'active',
    faction: '',
    notes: '',
    sessionAppearances: [],
    questAppearances: [],
    tags: [],
    role: 'neutral',
    features: [],
    disposition: 'neutral',
  };
}

/** Default payload for `addLocation`. */
export function defaultLocationPayload(
  name: string,
  type: CampaignLocation['type'] = 'other'
): Omit<CampaignLocation, 'id' | 'createdAt' | 'updatedAt'> {
  return {
    name,
    type,
    description: '',
    historyLore: '',
    secrets: '',
    currentState: '',
    connectedLocations: [],
    npcIds: [],
    npcsPresentCustom: [],
    organizationIds: [],
    questIds: [],
    questsAvailableCustom: [],
    sessionAppearances: [],
    pointsOfInterest: [],
    tags: [],
    notes: '',
    atmosphere: '',
  };
}

/** Default payload for `addOrganization`. */
export function defaultOrganizationPayload(
  name: string,
  type: CampaignOrganization['type'] = 'other'
): Omit<CampaignOrganization, 'id' | 'createdAt' | 'updatedAt'> {
  return {
    name,
    type,
    description: '',
    goalsObjectives: '',
    secrets: '',
    keyMemberIds: [],
    allyNpcIds: [],
    enemyNpcIds: [],
    allyOrganizationIds: [],
    enemyOrganizationIds: [],
    headquartersId: undefined,
    questIds: [],
    locationIds: [],
    sessionIds: [],
    tags: [],
    notes: '',
  };
}

/** Default payload for `addQuest`. */
export function defaultQuestPayload(
  title: string,
  type: CampaignQuest['type'] = 'side'
): Omit<CampaignQuest, 'id' | 'createdAt' | 'updatedAt'> {
  return {
    title,
    type,
    status: 'available',
    priority: 'medium',
    description: '',
    objectives: [],
    rewards: [],
    foreshadowing: '',
    consequences: '',
    notes: '',
    npcsInvolved: [],
    charactersInvolved: [],
    locationIds: [],
    organizationIds: [],
    sessionIds: [],
    giver: '',
    location: '',
    relatedNpcs: [],
    relatedNpcsCustom: [],
    relatedLocations: [],
    relatedLocationsCustom: [],
    sessionAppearances: [],
    tags: [],
  };
}
