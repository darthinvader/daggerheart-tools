import type { BattleState } from '@/lib/schemas/battle';
import { supabase } from '@/lib/supabase';

import { getCampaign } from './campaign-crud';
import { generateBattleId } from './helpers';

async function updateCampaignBattles(
  campaignId: string,
  battles: BattleState[]
): Promise<void> {
  const { error } = await supabase
    .from('campaigns')
    .update({ battles, updated_at: new Date().toISOString() })
    .eq('id', campaignId)
    .is('deleted_at', null);

  if (error) {
    console.error('Error updating campaign battles:', error.message ?? error);
    throw error;
  }
}

/** Get all battles for a campaign */
async function getCampaignBattles(campaignId: string): Promise<BattleState[]> {
  const campaign = await getCampaign(campaignId);
  return campaign?.battles ?? [];
}

/** Get a single battle by ID */
async function getBattle(
  campaignId: string,
  battleId: string
): Promise<BattleState | undefined> {
  const battles = await getCampaignBattles(campaignId);
  return battles.find(b => b.id === battleId);
}

/** Create a new battle in a campaign */
export async function createBattle(
  campaignId: string,
  battle: Omit<BattleState, 'id' | 'campaignId' | 'createdAt' | 'updatedAt'>
): Promise<BattleState> {
  const campaign = await getCampaign(campaignId);
  if (!campaign) throw new Error(`Campaign ${campaignId} not found`);

  const now = new Date().toISOString();
  const newBattle: BattleState = {
    ...battle,
    id: generateBattleId(),
    campaignId,
    createdAt: now,
    updatedAt: now,
  };

  const battles = [...(campaign.battles ?? []), newBattle];
  await updateCampaignBattles(campaignId, battles);
  return newBattle;
}

/** Update an existing battle */
export async function updateBattle(
  campaignId: string,
  battleId: string,
  updates: Partial<Omit<BattleState, 'id' | 'campaignId' | 'createdAt'>>
): Promise<BattleState | undefined> {
  const campaign = await getCampaign(campaignId);
  if (!campaign) return undefined;

  const battles = campaign.battles ?? [];
  const battleIndex = battles.findIndex(b => b.id === battleId);
  if (battleIndex === -1) return undefined;

  const now = new Date().toISOString();
  battles[battleIndex] = {
    ...battles[battleIndex],
    ...updates,
    updatedAt: now,
  };

  await updateCampaignBattles(campaignId, battles);
  return battles[battleIndex];
}

/** Delete a battle */
export async function deleteBattle(
  campaignId: string,
  battleId: string
): Promise<boolean> {
  const campaign = await getCampaign(campaignId);
  if (!campaign) return false;

  const battles = campaign.battles ?? [];
  const filtered = battles.filter(b => b.id !== battleId);
  if (filtered.length === battles.length) return false;

  await updateCampaignBattles(campaignId, filtered);
  return true;
}
