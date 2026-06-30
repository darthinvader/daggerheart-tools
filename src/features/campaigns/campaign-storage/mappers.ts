import { safeParseAndMigrateCalendar } from '@/lib/calendar/calendar-migration';
import type { Campaign } from '@/lib/schemas/campaign';

import type {
  CampaignInvitePreview,
  CampaignInvitePreviewRow,
  CampaignRow,
  TrashedCampaign,
} from './types';

export function rowToCampaign(row: CampaignRow): Campaign {
  return {
    id: row.id,
    name: row.name,
    frame: row.frame,
    gmId: row.gm_id,
    players: row.players ?? [],
    sessions: row.sessions ?? [],
    npcs: row.npcs ?? [],
    locations: row.locations ?? [],
    quests: row.quests ?? [],
    organizations: row.organizations ?? [],
    storyThreads: row.story_threads ?? [],
    battles: row.battles ?? [],
    sessionZero: row.session_zero ?? undefined,
    beastFeast: row.beast_feast ?? undefined,
    beastFeastEnabled: row.beast_feast_enabled ?? false,
    calendar: row.calendar
      ? (safeParseAndMigrateCalendar(row.calendar) ?? undefined)
      : undefined,
    calendarEnabled: row.calendar_enabled ?? false,
    shopEnabled: row.shop_enabled ?? false,
    shopSettings: row.shop_settings ?? undefined,
    sessionPrepChecklist: row.session_prep_checklist ?? [],
    partyInventory: row.party_inventory ?? [],
    inviteCode: row.invite_code ?? undefined,
    phase: row.phase ?? 'act-1',
    status: row.status,
    notes: row.notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function rowToTrashedCampaign(row: CampaignRow): TrashedCampaign {
  return {
    ...rowToCampaign(row),
    deletedAt: row.deleted_at ?? new Date().toISOString(),
  };
}

export function rowToCampaignInvitePreview(
  row: CampaignInvitePreviewRow
): CampaignInvitePreview {
  return {
    id: row.id,
    name: row.name,
    status: row.status,
    gmId: row.gm_id,
  };
}

/** Field mapping from Campaign to CampaignRow */
const CAMPAIGN_TO_ROW_FIELDS: Record<string, string> = {
  name: 'name',
  frame: 'frame',
  gmId: 'gm_id',
  players: 'players',
  sessions: 'sessions',
  npcs: 'npcs',
  locations: 'locations',
  quests: 'quests',
  organizations: 'organizations',
  storyThreads: 'story_threads',
  battles: 'battles',
  sessionZero: 'session_zero',
  beastFeast: 'beast_feast',
  beastFeastEnabled: 'beast_feast_enabled',
  calendar: 'calendar',
  calendarEnabled: 'calendar_enabled',
  shopEnabled: 'shop_enabled',
  shopSettings: 'shop_settings',
  sessionPrepChecklist: 'session_prep_checklist',
  partyInventory: 'party_inventory',
  inviteCode: 'invite_code',
  phase: 'phase',
  status: 'status',
  notes: 'notes',
};

export function campaignToRow(
  campaign: Partial<Campaign> & { gmId?: string }
): Partial<CampaignRow> {
  const row: Partial<CampaignRow> = {};
  const campaignRecord = campaign as Record<string, unknown>;

  for (const [campaignKey, rowKey] of Object.entries(CAMPAIGN_TO_ROW_FIELDS)) {
    if (campaignRecord[campaignKey] !== undefined) {
      (row as Record<string, unknown>)[rowKey] = campaignRecord[campaignKey];
    }
  }

  return row;
}
