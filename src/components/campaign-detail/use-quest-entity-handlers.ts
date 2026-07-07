/**
 * Quest Entity Handlers Hook
 */
import { useCallback } from 'react';

import {
  addQuest,
  deleteQuest,
  updateQuest,
} from '@/features/campaigns/campaign-storage';
import type { CampaignQuest } from '@/lib/schemas/campaign';

import { defaultQuestPayload } from './campaign-entity-defaults';
import { runEntityMutation } from './entity-mutation-utils';
import { useCampaignEntityCreators } from './use-campaign-entity-creators';

interface UseQuestEntityHandlersProps {
  campaignId: string;
  onSaveStart: () => void;
  onSaveEnd: () => void;
  onQuestsChange: () => void | Promise<void>;
  onNPCsChange?: () => void | Promise<void>;
  onLocationsChange?: () => void | Promise<void>;
  onOrganizationsChange?: () => void | Promise<void>;
}

export function useQuestEntityHandlers({
  campaignId,
  onSaveStart,
  onSaveEnd,
  onQuestsChange,
  onNPCsChange,
  onLocationsChange,
  onOrganizationsChange,
}: UseQuestEntityHandlersProps) {
  const { handleCreateNPC, handleCreateLocation, handleCreateOrganization } =
    useCampaignEntityCreators({
      campaignId,
      onSaveStart,
      onSaveEnd,
      onNPCsChange,
      onLocationsChange,
      onOrganizationsChange,
    });

  const handleAddQuest = useCallback(
    async (title?: string) => {
      const displayTitle = title?.trim() || 'New Quest';
      return runEntityMutation({
        onSaveStart,
        onReload: onQuestsChange,
        onSaveEnd,
        mutate: () => addQuest(campaignId, defaultQuestPayload(displayTitle)),
        errorMessage: 'Could not add quest',
        successMessage: `Added ${displayTitle}`,
      });
    },
    [campaignId, onQuestsChange, onSaveEnd, onSaveStart]
  );

  const handleUpdateQuest = useCallback(
    async (
      questId: string,
      updates: Partial<Omit<CampaignQuest, 'id' | 'createdAt' | 'updatedAt'>>
    ) => {
      await runEntityMutation({
        onSaveStart,
        onReload: onQuestsChange,
        onSaveEnd,
        mutate: async () => {
          const updated = await updateQuest(campaignId, questId, updates);
          return updated ?? ({ id: questId } as CampaignQuest);
        },
        errorMessage: 'Could not update quest',
      });
    },
    [campaignId, onQuestsChange, onSaveEnd, onSaveStart]
  );

  const handleDeleteQuest = useCallback(
    async (questId: string) => {
      await runEntityMutation({
        onSaveStart,
        onReload: onQuestsChange,
        onSaveEnd,
        mutate: async () => {
          await deleteQuest(campaignId, questId);
          return { id: questId } as CampaignQuest;
        },
        errorMessage: 'Could not delete quest',
        successMessage: 'Quest removed',
      });
    },
    [campaignId, onQuestsChange, onSaveEnd, onSaveStart]
  );

  return {
    handleAddQuest,
    handleUpdateQuest,
    handleDeleteQuest,
    handleCreateNPC,
    handleCreateLocation,
    handleCreateOrganization,
  };
}
