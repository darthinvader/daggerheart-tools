/**
 * Campaign detail route — entity payload builders.
 *
 * Pure factories that produce the full payload objects expected by
 * `addNPC` / `addLocation` / `addQuest`, defaulting every optional field.
 */
import {
  addLocation,
  addNPC,
  addQuest,
} from '@/features/campaigns/campaign-storage';

type AddNPCInput = Parameters<typeof addNPC>[1];
type AddLocationInput = Parameters<typeof addLocation>[1];
type AddQuestInput = Parameters<typeof addQuest>[1];

export type { AddLocationInput, AddNPCInput, AddQuestInput };

export const buildNPCPayload = (
  name: string,
  extra?: { personality?: string; motivation?: string }
): AddNPCInput => ({
  name,
  titleRole: '',
  description: '',
  personality: extra?.personality ?? '',
  motivation: extra?.motivation ?? '',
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
});

export const buildLocationPayload = (name: string): AddLocationInput => ({
  name,
  type: 'other',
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
});

export const buildQuestPayload = (title: string): AddQuestInput => ({
  title,
  type: 'hook',
  status: 'available',
  description: '',
  objectives: [],
  rewards: [],
  giver: '',
  location: '',
  npcsInvolved: [],
  charactersInvolved: [],
  locationIds: [],
  organizationIds: [],
  sessionIds: [],
  relatedNpcs: [],
  relatedNpcsCustom: [],
  relatedLocations: [],
  relatedLocationsCustom: [],
  sessionAppearances: [],
  notes: '',
  foreshadowing: '',
  consequences: '',
  priority: 'medium',
  tags: [],
});
