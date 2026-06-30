import { z } from 'zod';

import type {
  BattleState,
  Campaign,
  CampaignFrame,
} from '@/lib/schemas/campaign';
import type {
  CampaignLocation,
  CampaignNPC,
  CampaignOrganization,
  CampaignQuest,
  SessionNote,
} from '@/lib/schemas/campaign';

export interface CampaignRow {
  id: string;
  name: string;
  frame: CampaignFrame;
  gm_id: string;
  players: Campaign['players'];
  sessions: SessionNote[];
  npcs: CampaignNPC[];
  locations: CampaignLocation[];
  quests: CampaignQuest[];
  organizations: CampaignOrganization[];
  story_threads: Campaign['storyThreads'];
  battles: BattleState[];
  session_zero: Campaign['sessionZero'];
  beast_feast: Campaign['beastFeast'];
  beast_feast_enabled: boolean;
  calendar: Campaign['calendar'] | null;
  calendar_enabled: boolean;
  shop_enabled: boolean;
  shop_settings: Campaign['shopSettings'] | null;
  session_prep_checklist: Campaign['sessionPrepChecklist'];
  party_inventory: Campaign['partyInventory'];
  invite_code: string | null;
  phase: Campaign['phase'];
  status: Campaign['status'];
  notes: string;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface TrashedCampaign extends Campaign {
  deletedAt: string;
}

export interface CampaignInvitePreviewRow {
  id: string;
  name: string;
  status: Campaign['status'];
  gm_id: string;
}

export interface StandaloneBattleRow {
  id: string;
  owner_id: string;
  name: string;
  state: BattleState;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
}

export const CampaignInvitePreviewSchema = z.object({
  id: z.string(),
  name: z.string(),
  status: z.enum(['draft', 'active', 'paused', 'completed']),
  gm_id: z.string(),
});

export interface CampaignInvitePreview {
  id: string;
  name: string;
  status: Campaign['status'];
  gmId: string;
}

export interface StandaloneBattleSummary {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}
