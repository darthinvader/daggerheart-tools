import type { CampaignQuest } from '@/lib/schemas/campaign';
import { supabase } from '@/lib/supabase';

import { getCampaign } from './campaign-crud';
import { generatePrefixedId } from './helpers';
import { rebuildCampaignLinks } from './link-rebuild';

/** Add a new quest to a campaign */
export async function addQuest(
  campaignId: string,
  quest: Omit<CampaignQuest, 'id' | 'createdAt' | 'updatedAt'>
): Promise<CampaignQuest | undefined> {
  const campaign = await getCampaign(campaignId);
  if (!campaign) return undefined;

  const now = new Date().toISOString();
  const newQuest: CampaignQuest = {
    ...quest,
    id: generatePrefixedId('quest'),
    createdAt: now,
    updatedAt: now,
  };

  const quests = [...(campaign.quests ?? []), newQuest];
  const rebuilt = rebuildCampaignLinks({ ...campaign, quests });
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
    console.error('Error creating quest:', error.message ?? error);
    throw error;
  }
  return newQuest;
}

/** Update a quest */
export async function updateQuest(
  campaignId: string,
  questId: string,
  updates: Partial<Omit<CampaignQuest, 'id' | 'createdAt' | 'updatedAt'>>
): Promise<CampaignQuest | undefined> {
  const campaign = await getCampaign(campaignId);
  if (!campaign) return undefined;

  const quests = campaign.quests ?? [];
  const questIndex = quests.findIndex(q => q.id === questId);
  if (questIndex === -1) return undefined;

  const now = new Date().toISOString();
  quests[questIndex] = {
    ...quests[questIndex],
    ...updates,
    updatedAt: now,
  };

  const rebuilt = rebuildCampaignLinks({ ...campaign, quests });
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
    console.error('Error updating quest:', error.message ?? error);
    throw error;
  }
  return quests[questIndex];
}

/** Delete a quest */
export async function deleteQuest(
  campaignId: string,
  questId: string
): Promise<boolean> {
  const campaign = await getCampaign(campaignId);
  if (!campaign) return false;

  const quests = campaign.quests ?? [];
  const filtered = quests.filter(q => q.id !== questId);
  if (filtered.length === quests.length) return false;

  const rebuilt = rebuildCampaignLinks({ ...campaign, quests: filtered });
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
    console.error('Error deleting quest:', error.message ?? error);
    throw error;
  }
  return true;
}
