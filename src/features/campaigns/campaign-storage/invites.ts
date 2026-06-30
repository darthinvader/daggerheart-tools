import { supabase } from '@/lib/supabase';

import { getCampaign, updateCampaign } from './campaign-crud';
import { rowToCampaignInvitePreview } from './mappers';
import {
  type CampaignInvitePreview,
  CampaignInvitePreviewSchema,
} from './types';

export async function fetchCampaignInvitePreview(
  inviteCode: string
): Promise<CampaignInvitePreview | undefined> {
  const { data, error } = await supabase.rpc('campaign_invite_preview', {
    invite_code: inviteCode,
  });

  if (error) {
    if (error.code === 'PGRST116') return undefined;
    console.error(
      'Error fetching campaign invite preview:',
      error.message ?? error
    );
    throw error;
  }

  const row = Array.isArray(data) ? data[0] : data;
  if (!row) return undefined;

  const parsed = CampaignInvitePreviewSchema.parse(row);
  return rowToCampaignInvitePreview(parsed);
}

export async function joinCampaignByInviteCode(params: {
  inviteCode: string;
  playerName: string;
  characterId: string | null;
  characterName: string | null;
}): Promise<string> {
  const { inviteCode, playerName, characterId, characterName } = params;
  const { data, error } = await supabase.rpc('join_campaign_by_invite', {
    invite_code: inviteCode,
    player_name: playerName,
    character_id: characterId,
    character_name: characterName,
  });

  if (error) {
    console.error('Error joining campaign via invite:', error.message ?? error);
    throw error;
  }

  if (!data) {
    throw new Error('Join campaign failed without a response');
  }

  return data as string;
}

/** Unlink a character from a campaign (removes matching player entry). */
export async function unlinkCharacterFromCampaign(params: {
  campaignId: string;
  characterId: string;
}): Promise<void> {
  const { campaignId, characterId } = params;

  const campaign = await getCampaign(campaignId);
  if (!campaign) {
    throw new Error('Campaign not found');
  }

  const updatedPlayers = campaign.players.filter(
    player => player.characterId !== characterId
  );

  await updateCampaign(campaignId, { players: updatedPlayers });
}
