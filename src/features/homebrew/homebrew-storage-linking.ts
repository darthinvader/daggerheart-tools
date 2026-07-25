/**
 * Homebrew storage — campaign/character linking and visibility.
 *
 * Forking happens through the `?forkFrom=` create flow (pre-filled form), not
 * a storage call; the DB keeps fork lineage + counts consistent via triggers.
 * Linking uses the `link_*` / `unlink_*` RPCs. Visibility is a thin wrapper
 * over `updateHomebrewContent`.
 */
import type {
  HomebrewContent,
  HomebrewVisibility,
} from '@/lib/schemas/homebrew';
import { supabase } from '@/lib/supabase';

import { updateHomebrewContent } from './homebrew-storage-crud';

/**
 * Link homebrew content to a campaign
 */
export async function linkHomebrewToCampaign(
  homebrewId: string,
  campaignId: string
): Promise<boolean> {
  const { data, error } = await supabase.rpc('link_homebrew_to_campaign', {
    homebrew_id: homebrewId,
    campaign_id: campaignId,
  });

  if (error) {
    console.error(
      'Error linking homebrew to campaign:',
      error.message ?? error
    );
    throw error;
  }

  return data as boolean;
}

/**
 * Unlink homebrew content from a campaign
 */
export async function unlinkHomebrewFromCampaign(
  homebrewId: string,
  campaignId: string
): Promise<boolean> {
  const { data, error } = await supabase.rpc('unlink_homebrew_from_campaign', {
    homebrew_id: homebrewId,
    campaign_id: campaignId,
  });

  if (error) {
    console.error(
      'Error unlinking homebrew from campaign:',
      error.message ?? error
    );
    throw error;
  }

  return data as boolean;
}

export async function linkHomebrewToCharacter(
  homebrewId: string,
  characterId: string
): Promise<boolean> {
  const { data, error } = await supabase.rpc('link_homebrew_to_character', {
    homebrew_id: homebrewId,
    character_id: characterId,
  });

  if (error) {
    console.error(
      'Error linking homebrew to character:',
      error.message ?? error
    );
    throw error;
  }

  return data as boolean;
}

export async function unlinkHomebrewFromCharacter(
  homebrewId: string,
  characterId: string
): Promise<boolean> {
  const { data, error } = await supabase.rpc('unlink_homebrew_from_character', {
    homebrew_id: homebrewId,
    character_id: characterId,
  });

  if (error) {
    console.error(
      'Error unlinking homebrew from character:',
      error.message ?? error
    );
    throw error;
  }

  return data as boolean;
}

/**
 * Update the visibility of homebrew content
 */
export async function updateHomebrewVisibility(
  id: string,
  visibility: HomebrewVisibility
): Promise<HomebrewContent | undefined> {
  return updateHomebrewContent(id, { visibility });
}
