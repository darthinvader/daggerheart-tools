import type { SessionNote } from '@/lib/schemas/campaign';
import { supabase } from '@/lib/supabase';

import { getCampaign } from './campaign-crud';
import { generatePrefixedId } from './helpers';
import { rebuildCampaignLinks } from './link-rebuild';

async function updateCampaignSessions(
  campaignId: string,
  sessions: SessionNote[]
): Promise<void> {
  const campaign = await getCampaign(campaignId);
  if (!campaign) return;
  const rebuilt = rebuildCampaignLinks({ ...campaign, sessions });

  const { error } = await supabase
    .from('campaigns')
    .update({
      sessions,
      npcs: rebuilt.npcs,
      locations: rebuilt.locations,
      quests: rebuilt.quests,
      organizations: rebuilt.organizations,
    })
    .eq('id', campaignId)
    .is('deleted_at', null);

  if (error) {
    console.error('Error updating sessions:', error.message ?? error);
    throw error;
  }
}

/** Add a new session note to a campaign */
export async function addSession(
  campaignId: string,
  session: Omit<SessionNote, 'id' | 'createdAt' | 'updatedAt'>
): Promise<SessionNote | undefined> {
  const campaign = await getCampaign(campaignId);
  if (!campaign) return undefined;

  const now = new Date().toISOString();
  const newSession: SessionNote = {
    ...session,
    id: generatePrefixedId('session'),
    createdAt: now,
    updatedAt: now,
  };

  const sessions = [...(campaign.sessions ?? []), newSession];
  await updateCampaignSessions(campaignId, sessions);
  return newSession;
}

/** Update a session note */
export async function updateSession(
  campaignId: string,
  sessionId: string,
  updates: Partial<Omit<SessionNote, 'id' | 'createdAt' | 'updatedAt'>>
): Promise<SessionNote | undefined> {
  const campaign = await getCampaign(campaignId);
  if (!campaign) return undefined;

  const sessions = campaign.sessions ?? [];
  const sessionIndex = sessions.findIndex(s => s.id === sessionId);
  if (sessionIndex === -1) return undefined;

  const now = new Date().toISOString();
  sessions[sessionIndex] = {
    ...sessions[sessionIndex],
    ...updates,
    updatedAt: now,
  };

  await updateCampaignSessions(campaignId, sessions);
  return sessions[sessionIndex];
}

/** Delete a session note */
export async function deleteSession(
  campaignId: string,
  sessionId: string
): Promise<boolean> {
  const campaign = await getCampaign(campaignId);
  if (!campaign) return false;

  const sessions = campaign.sessions ?? [];
  const filtered = sessions.filter(s => s.id !== sessionId);
  if (filtered.length === sessions.length) return false;

  await updateCampaignSessions(campaignId, filtered);
  return true;
}
