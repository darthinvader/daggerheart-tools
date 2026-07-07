import { getAuthenticatedUser } from '@/lib/auth';
import {
  CAMPAIGN_TEMPLATE_MODULES,
  createCampaignFrameFromTemplate,
} from '@/lib/data/campaign-frames';
import type {
  BeastFeastState,
  Campaign,
  CampaignFrame,
} from '@/lib/schemas/campaign';
import { supabase } from '@/lib/supabase';
import { generateId } from '@/lib/utils';

import { generateInviteCode } from './helpers';
import { campaignToRow, rowToCampaign, rowToTrashedCampaign } from './mappers';
import type { CampaignRow, TrashedCampaign } from './types';

/** List all active campaigns for the current user */
export async function listCampaigns(): Promise<Campaign[]> {
  const { data, error } = await supabase
    .from('campaigns')
    .select('*')
    .is('deleted_at', null)
    .order('updated_at', { ascending: false });

  if (error) {
    console.error('Error listing campaigns:', error.message ?? error);
    throw error;
  }

  return (data as CampaignRow[]).map(rowToCampaign);
}

/** Get a campaign by ID */
export async function getCampaign(id: string): Promise<Campaign | undefined> {
  const { data, error } = await supabase
    .from('campaigns')
    .select('*')
    .eq('id', id)
    .is('deleted_at', null)
    .single();

  if (error) {
    if (error.code === 'PGRST116') return undefined;
    console.error('Error getting campaign:', error.message ?? error);
    throw error;
  }

  return rowToCampaign(data as CampaignRow);
}

/**
 * Find the campaign that contains a specific character.
 * Returns the first campaign found (characters should only belong to one campaign).
 */
export async function getCampaignForCharacter(
  characterId: string
): Promise<Campaign | undefined> {
  const { data, error } = await supabase
    .from('campaigns')
    .select('*')
    .is('deleted_at', null)
    .filter('players', 'cs', JSON.stringify([{ characterId }]));

  if (error) {
    console.error(
      'Error finding campaign for character:',
      error.message ?? error
    );
    throw error;
  }

  if (!data || data.length === 0) {
    return undefined;
  }

  return rowToCampaign(data[0] as CampaignRow);
}

/** Create a new campaign from a template */
export async function createCampaign(
  templateId: string,
  name?: string
): Promise<Campaign> {
  const user = await getAuthenticatedUser();

  const frame = createCampaignFrameFromTemplate(templateId, generateId());

  if (!frame) {
    throw new Error(`Template not found: ${templateId}`);
  }

  const moduleDefaults = CAMPAIGN_TEMPLATE_MODULES[templateId] ?? {};

  const campaignData: Partial<CampaignRow> = {
    name: name ?? frame.name,
    frame,
    gm_id: user.id,
    players: [],
    sessions: [],
    npcs: [],
    locations: [],
    quests: [],
    organizations: [],
    story_threads: [],
    invite_code: generateInviteCode(),
    status: 'draft',
    notes: '',
    beast_feast_enabled: moduleDefaults.beastFeastEnabled ?? false,
    calendar_enabled: moduleDefaults.calendarEnabled ?? false,
    shop_enabled: moduleDefaults.shopEnabled ?? false,
  };

  const { data, error } = await supabase
    .from('campaigns')
    .insert(campaignData)
    .select()
    .single();

  if (error) {
    console.error('Error creating campaign:', error.message ?? error);
    throw error;
  }

  return rowToCampaign(data as CampaignRow);
}

/** Update a campaign */
export async function updateCampaign(
  id: string,
  updates: Partial<
    Pick<
      Campaign,
      | 'name'
      | 'phase'
      | 'status'
      | 'notes'
      | 'players'
      | 'sessionPrepChecklist'
      | 'partyInventory'
      | 'sessionZero'
      | 'beastFeastEnabled'
      | 'calendar'
      | 'calendarEnabled'
      | 'shopEnabled'
      | 'shopSettings'
    >
  >
): Promise<Campaign | undefined> {
  const row = campaignToRow(updates);

  const { data, error } = await supabase
    .from('campaigns')
    .update(row)
    .eq('id', id)
    .is('deleted_at', null)
    .select()
    .single();

  if (error) {
    if (error.code === 'PGRST116') return undefined;
    console.error('Error updating campaign:', error.message ?? error);
    throw error;
  }

  return rowToCampaign(data as CampaignRow);
}

/** Update a campaign's frame */
export async function updateCampaignFrame(
  id: string,
  frame: CampaignFrame
): Promise<Campaign | undefined> {
  const { data, error } = await supabase
    .from('campaigns')
    .update({
      frame: { ...frame, updatedAt: new Date().toISOString() },
    })
    .eq('id', id)
    .is('deleted_at', null)
    .select()
    .single();

  if (error) {
    if (error.code === 'PGRST116') return undefined;
    console.error('Error updating campaign frame:', error.message ?? error);
    throw error;
  }

  return rowToCampaign(data as CampaignRow);
}

/** Update a campaign's Beast Feast state */
export async function updateBeastFeastState(
  id: string,
  beastFeast: BeastFeastState
): Promise<Campaign | undefined> {
  const { data, error } = await supabase
    .from('campaigns')
    .update({
      beast_feast: beastFeast,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .is('deleted_at', null)
    .select()
    .single();

  if (error) {
    if (error.code === 'PGRST116') return undefined;
    console.error('Error updating Beast Feast state:', error.message ?? error);
    throw error;
  }

  return rowToCampaign(data as CampaignRow);
}

/** Soft delete a campaign (move to trash) */
export async function deleteCampaign(id: string): Promise<boolean> {
  const { error } = await supabase
    .from('campaigns')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', id)
    .is('deleted_at', null);

  if (error) {
    console.error('Error deleting campaign:', error.message ?? error);
    throw error;
  }

  return true;
}

/** List trashed campaigns */
export async function listTrashedCampaigns(): Promise<TrashedCampaign[]> {
  const { data, error } = await supabase
    .from('campaigns')
    .select('*')
    .not('deleted_at', 'is', null)
    .order('deleted_at', { ascending: false });

  if (error) {
    console.error('Error listing trashed campaigns:', error.message ?? error);
    throw error;
  }

  return (data as CampaignRow[]).map(rowToTrashedCampaign);
}

/** Restore a campaign from trash */
export async function restoreCampaign(id: string): Promise<boolean> {
  const { error } = await supabase
    .from('campaigns')
    .update({ deleted_at: null })
    .eq('id', id)
    .not('deleted_at', 'is', null);

  if (error) {
    console.error('Error restoring campaign:', error.message ?? error);
    throw error;
  }

  return true;
}

/** Permanently delete a campaign from trash */
export async function permanentlyDeleteCampaign(id: string): Promise<boolean> {
  const { error } = await supabase
    .from('campaigns')
    .delete()
    .eq('id', id)
    .not('deleted_at', 'is', null);

  if (error) {
    console.error(
      'Error permanently deleting campaign:',
      error.message ?? error
    );
    throw error;
  }

  return true;
}

/** Empty the trash (permanently delete all trashed campaigns) */
export async function emptyTrash(): Promise<void> {
  const { error } = await supabase
    .from('campaigns')
    .delete()
    .not('deleted_at', 'is', null);

  if (error) {
    console.error('Error emptying trash:', error.message ?? error);
    throw error;
  }
}

/** Update a full campaign object (for saving all changes at once) */
async function saveCampaign(campaign: Campaign): Promise<Campaign | undefined> {
  const row = campaignToRow(campaign);

  const { data, error } = await supabase
    .from('campaigns')
    .update(row)
    .eq('id', campaign.id)
    .is('deleted_at', null)
    .select()
    .single();

  if (error) {
    if (error.code === 'PGRST116') return undefined;
    console.error('Error saving campaign:', error.message ?? error);
    throw error;
  }

  return rowToCampaign(data as CampaignRow);
}
