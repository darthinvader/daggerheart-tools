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
import { useCampaignEntityCreators } from './use-campaign-entity-creators';

interface UseQuestEntityHandlersProps {
  campaignId: string;
  onSaveStart: () => void;
  onQuestsChange: () => void;
  onNPCsChange?: () => void;
  onLocationsChange?: () => void;
  onOrganizationsChange?: () => void;
}

export function useQuestEntityHandlers({
  campaignId,
  onSaveStart,
  onQuestsChange,
  onNPCsChange,
  onLocationsChange,
  onOrganizationsChange,
}: UseQuestEntityHandlersProps) {
  const { handleCreateNPC, handleCreateLocation, handleCreateOrganization } =
    useCampaignEntityCreators({
      campaignId,
      onNPCsChange,
      onLocationsChange,
      onOrganizationsChange,
    });

  const handleAddQuest = useCallback(
    async (title?: string) => {
      onSaveStart();
      await addQuest(
        campaignId,
        defaultQuestPayload(title?.trim() || 'New Quest')
      );
      onQuestsChange();
    },
    [campaignId, onSaveStart, onQuestsChange]
  );

  const handleUpdateQuest = useCallback(
    async (
      questId: string,
      updates: Partial<Omit<CampaignQuest, 'id' | 'createdAt' | 'updatedAt'>>
    ) => {
      onSaveStart();
      await updateQuest(campaignId, questId, updates);
      onQuestsChange();
    },
    [campaignId, onSaveStart, onQuestsChange]
  );

  const handleDeleteQuest = useCallback(
    async (questId: string) => {
      onSaveStart();
      await deleteQuest(campaignId, questId);
      onQuestsChange();
    },
    [campaignId, onSaveStart, onQuestsChange]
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
