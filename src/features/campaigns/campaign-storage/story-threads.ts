import type { StoryThread } from '@/lib/schemas/campaign';
import { supabase } from '@/lib/supabase';

import { getCampaign } from './campaign-crud';
import { generatePrefixedId } from './helpers';

/** Add a new story thread to a campaign */
export async function addStoryThread(
  campaignId: string,
  storyThread: Omit<StoryThread, 'id' | 'createdAt' | 'updatedAt'>
): Promise<StoryThread | undefined> {
  const campaign = await getCampaign(campaignId);
  if (!campaign) return undefined;

  const now = new Date().toISOString();
  const newThread: StoryThread = {
    ...storyThread,
    id: generatePrefixedId('thread'),
    createdAt: now,
    updatedAt: now,
  };

  const storyThreads = [...(campaign.storyThreads ?? []), newThread];
  const { error } = await supabase
    .from('campaigns')
    .update({ story_threads: storyThreads })
    .eq('id', campaignId)
    .is('deleted_at', null);
  if (error) {
    console.error('Error creating story thread:', error.message ?? error);
    throw error;
  }
  return newThread;
}

/** Update a story thread */
export async function updateStoryThread(
  campaignId: string,
  threadId: string,
  updates: Partial<Omit<StoryThread, 'id' | 'createdAt' | 'updatedAt'>>
): Promise<StoryThread | undefined> {
  const campaign = await getCampaign(campaignId);
  if (!campaign) return undefined;

  const storyThreads = campaign.storyThreads ?? [];
  const threadIndex = storyThreads.findIndex(t => t.id === threadId);
  if (threadIndex === -1) return undefined;

  const now = new Date().toISOString();
  storyThreads[threadIndex] = {
    ...storyThreads[threadIndex],
    ...updates,
    updatedAt: now,
  };

  const { error } = await supabase
    .from('campaigns')
    .update({ story_threads: storyThreads })
    .eq('id', campaignId)
    .is('deleted_at', null);
  if (error) {
    console.error('Error updating story thread:', error.message ?? error);
    throw error;
  }
  return storyThreads[threadIndex];
}

/** Delete a story thread */
export async function deleteStoryThread(
  campaignId: string,
  threadId: string
): Promise<boolean> {
  const campaign = await getCampaign(campaignId);
  if (!campaign) return false;

  const storyThreads = campaign.storyThreads ?? [];
  const filtered = storyThreads.filter(t => t.id !== threadId);
  if (filtered.length === storyThreads.length) return false;

  const { error } = await supabase
    .from('campaigns')
    .update({ story_threads: filtered })
    .eq('id', campaignId)
    .is('deleted_at', null);
  if (error) {
    console.error('Error deleting story thread:', error.message ?? error);
    throw error;
  }
  return true;
}
