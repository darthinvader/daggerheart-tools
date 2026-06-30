import type { CampaignNPC } from '@/lib/schemas/campaign';
import { supabase } from '@/lib/supabase';

import { getCampaign } from './campaign-crud';
import { generatePrefixedId } from './helpers';
import { rebuildCampaignLinks } from './link-rebuild';

/** Add a new NPC to a campaign */
export async function addNPC(
  campaignId: string,
  npc: Omit<CampaignNPC, 'id' | 'createdAt' | 'updatedAt'>
): Promise<CampaignNPC | undefined> {
  const campaign = await getCampaign(campaignId);
  if (!campaign) return undefined;

  const now = new Date().toISOString();
  const newNpc: CampaignNPC = {
    ...npc,
    id: generatePrefixedId('npc'),
    createdAt: now,
    updatedAt: now,
  };

  const npcs = [...(campaign.npcs ?? []), newNpc];
  const rebuilt = rebuildCampaignLinks({ ...campaign, npcs });
  const { error } = await supabase
    .from('campaigns')
    .update({
      npcs: rebuilt.npcs,
      locations: rebuilt.locations,
      quests: rebuilt.quests,
    })
    .eq('id', campaignId)
    .is('deleted_at', null);
  if (error) {
    console.error('Error creating NPC:', error.message ?? error);
    throw error;
  }
  return newNpc;
}

/** Update an NPC */
export async function updateNPC(
  campaignId: string,
  npcId: string,
  updates: Partial<Omit<CampaignNPC, 'id' | 'createdAt' | 'updatedAt'>>
): Promise<CampaignNPC | undefined> {
  const campaign = await getCampaign(campaignId);
  if (!campaign) return undefined;

  const npcs = campaign.npcs ?? [];
  const npcIndex = npcs.findIndex(n => n.id === npcId);
  if (npcIndex === -1) return undefined;

  const now = new Date().toISOString();
  npcs[npcIndex] = {
    ...npcs[npcIndex],
    ...updates,
    updatedAt: now,
  };

  const rebuilt = rebuildCampaignLinks({ ...campaign, npcs });
  const { error } = await supabase
    .from('campaigns')
    .update({
      npcs: rebuilt.npcs,
      locations: rebuilt.locations,
      quests: rebuilt.quests,
    })
    .eq('id', campaignId)
    .is('deleted_at', null);
  if (error) {
    console.error('Error updating NPC:', error.message ?? error);
    throw error;
  }
  return npcs[npcIndex];
}

/** Delete an NPC */
export async function deleteNPC(
  campaignId: string,
  npcId: string
): Promise<boolean> {
  const campaign = await getCampaign(campaignId);
  if (!campaign) return false;

  const npcs = campaign.npcs ?? [];
  const filtered = npcs.filter(n => n.id !== npcId);
  if (filtered.length === npcs.length) return false;

  const rebuilt = rebuildCampaignLinks({ ...campaign, npcs: filtered });
  const { error } = await supabase
    .from('campaigns')
    .update({
      npcs: rebuilt.npcs,
      locations: rebuilt.locations,
      quests: rebuilt.quests,
    })
    .eq('id', campaignId)
    .is('deleted_at', null);
  if (error) {
    console.error('Error deleting NPC:', error.message ?? error);
    throw error;
  }
  return true;
}
