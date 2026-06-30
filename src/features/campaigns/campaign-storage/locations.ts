import type { CampaignLocation } from '@/lib/schemas/campaign';
import { supabase } from '@/lib/supabase';

import { getCampaign } from './campaign-crud';
import { generatePrefixedId } from './helpers';
import { rebuildCampaignLinks } from './link-rebuild';

/** Add a new location to a campaign */
export async function addLocation(
  campaignId: string,
  location: Omit<CampaignLocation, 'id' | 'createdAt' | 'updatedAt'>
): Promise<CampaignLocation | undefined> {
  const campaign = await getCampaign(campaignId);
  if (!campaign) return undefined;

  const now = new Date().toISOString();
  const newLocation: CampaignLocation = {
    ...location,
    id: generatePrefixedId('location'),
    createdAt: now,
    updatedAt: now,
  };

  const locations = [...(campaign.locations ?? []), newLocation];
  const rebuilt = rebuildCampaignLinks({ ...campaign, locations });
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
    console.error('Error creating location:', error.message ?? error);
    throw error;
  }
  return newLocation;
}

/** Update a location */
export async function updateLocation(
  campaignId: string,
  locationId: string,
  updates: Partial<Omit<CampaignLocation, 'id' | 'createdAt' | 'updatedAt'>>
): Promise<CampaignLocation | undefined> {
  const campaign = await getCampaign(campaignId);
  if (!campaign) return undefined;

  const locations = campaign.locations ?? [];
  const locationIndex = locations.findIndex(l => l.id === locationId);
  if (locationIndex === -1) return undefined;

  const now = new Date().toISOString();
  locations[locationIndex] = {
    ...locations[locationIndex],
    ...updates,
    updatedAt: now,
  };

  const rebuilt = rebuildCampaignLinks({ ...campaign, locations });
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
    console.error('Error updating location:', error.message ?? error);
    throw error;
  }
  return locations[locationIndex];
}

/** Delete a location */
export async function deleteLocation(
  campaignId: string,
  locationId: string
): Promise<boolean> {
  const campaign = await getCampaign(campaignId);
  if (!campaign) return false;

  const locations = campaign.locations ?? [];
  const filtered = locations.filter(l => l.id !== locationId);
  if (filtered.length === locations.length) return false;

  const rebuilt = rebuildCampaignLinks({ ...campaign, locations: filtered });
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
    console.error('Error deleting location:', error.message ?? error);
    throw error;
  }
  return true;
}
