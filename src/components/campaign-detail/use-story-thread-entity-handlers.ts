/**
 * Story Thread Entity Handlers Hook
 */
import { useCallback } from 'react';

import {
  addStoryThread,
  deleteStoryThread,
  updateStoryThread,
} from '@/features/campaigns/campaign-storage';
import type { StoryThread } from '@/lib/schemas/campaign';

import { runEntityMutation } from './entity-mutation-utils';

interface UseStoryThreadEntityHandlersProps {
  campaignId: string;
  onSaveStart: () => void;
  onSaveEnd: () => void;
  onStoryThreadsChange: () => void | Promise<void>;
}

export function useStoryThreadEntityHandlers({
  campaignId,
  onSaveStart,
  onSaveEnd,
  onStoryThreadsChange,
}: UseStoryThreadEntityHandlersProps) {
  const handleAddStoryThread = useCallback(async () => {
    return runEntityMutation({
      onSaveStart,
      onReload: onStoryThreadsChange,
      onSaveEnd,
      mutate: () =>
        addStoryThread(campaignId, {
          title: 'New Story Thread',
          status: 'seeding',
          description: '',
          hints: [],
          relatedQuests: [],
          relatedNpcs: [],
          notes: '',
        }),
      errorMessage: 'Could not add story thread',
      successMessage: 'Story thread added',
    });
  }, [campaignId, onSaveEnd, onSaveStart, onStoryThreadsChange]);

  const handleUpdateStoryThread = useCallback(
    async (
      threadId: string,
      updates: Partial<Omit<StoryThread, 'id' | 'createdAt' | 'updatedAt'>>
    ) => {
      await runEntityMutation({
        onSaveStart,
        onReload: onStoryThreadsChange,
        onSaveEnd,
        mutate: async () => {
          const updated = await updateStoryThread(
            campaignId,
            threadId,
            updates
          );
          return updated ?? ({ id: threadId } as StoryThread);
        },
        errorMessage: 'Could not update story thread',
      });
    },
    [campaignId, onSaveEnd, onSaveStart, onStoryThreadsChange]
  );

  const handleDeleteStoryThread = useCallback(
    async (threadId: string) => {
      await runEntityMutation({
        onSaveStart,
        onReload: onStoryThreadsChange,
        onSaveEnd,
        mutate: async () => {
          await deleteStoryThread(campaignId, threadId);
          return { id: threadId } as StoryThread;
        },
        errorMessage: 'Could not delete story thread',
        successMessage: 'Story thread removed',
      });
    },
    [campaignId, onSaveEnd, onSaveStart, onStoryThreadsChange]
  );

  return {
    handleAddStoryThread,
    handleUpdateStoryThread,
    handleDeleteStoryThread,
  };
}
