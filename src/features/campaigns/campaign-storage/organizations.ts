import type { CampaignOrganization } from '@/lib/schemas/campaign';
import { supabase } from '@/lib/supabase';

import { getCampaign } from './campaign-crud';
import { generatePrefixedId } from './helpers';

/** Add a new organization to a campaign */
export async function addOrganization(
  campaignId: string,
  organization: Omit<CampaignOrganization, 'id' | 'createdAt' | 'updatedAt'>
): Promise<CampaignOrganization | undefined> {
  const campaign = await getCampaign(campaignId);
  if (!campaign) return undefined;

  const now = new Date().toISOString();
  const newOrganization: CampaignOrganization = {
    ...organization,
    id: generatePrefixedId('org'),
    createdAt: now,
    updatedAt: now,
  };

  const organizations = [...(campaign.organizations ?? []), newOrganization];
  const { error } = await supabase
    .from('campaigns')
    .update({ organizations })
    .eq('id', campaignId)
    .is('deleted_at', null);
  if (error) {
    console.error('Error creating organization:', error.message ?? error);
    throw error;
  }
  return newOrganization;
}

/** Update an organization */
export async function updateOrganization(
  campaignId: string,
  organizationId: string,
  updates: Partial<Omit<CampaignOrganization, 'id' | 'createdAt' | 'updatedAt'>>
): Promise<CampaignOrganization | undefined> {
  const campaign = await getCampaign(campaignId);
  if (!campaign) return undefined;

  const organizations = campaign.organizations ?? [];
  const organizationIndex = organizations.findIndex(
    o => o.id === organizationId
  );
  if (organizationIndex === -1) return undefined;

  const now = new Date().toISOString();
  organizations[organizationIndex] = {
    ...organizations[organizationIndex],
    ...updates,
    updatedAt: now,
  };

  const { error } = await supabase
    .from('campaigns')
    .update({ organizations })
    .eq('id', campaignId)
    .is('deleted_at', null);
  if (error) {
    console.error('Error updating organization:', error.message ?? error);
    throw error;
  }
  return organizations[organizationIndex];
}

/** Delete an organization */
export async function deleteOrganization(
  campaignId: string,
  organizationId: string
): Promise<boolean> {
  const campaign = await getCampaign(campaignId);
  if (!campaign) return false;

  const organizations = campaign.organizations ?? [];
  const filtered = organizations.filter(o => o.id !== organizationId);
  if (filtered.length === organizations.length) return false;

  const { error } = await supabase
    .from('campaigns')
    .update({ organizations: filtered })
    .eq('id', campaignId)
    .is('deleted_at', null);
  if (error) {
    console.error('Error deleting organization:', error.message ?? error);
    throw error;
  }
  return true;
}
