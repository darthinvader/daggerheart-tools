/**
 * Extracted hook for NPC entity CRUD and related entity creation.
 */
import { useCallback } from 'react';

import {
  addNPC,
  deleteNPC,
  updateNPC,
} from '@/features/campaigns/campaign-storage';
import type { CampaignNPC } from '@/lib/schemas/campaign';

import { defaultNPCPayload } from './campaign-entity-defaults';
import { useCampaignEntityCreators } from './use-campaign-entity-creators';

interface UseNPCEntityHandlersOptions {
  campaignId: string;
  onSaveStart: () => void;
  onNPCsChange: () => void;
  onLocationsChange?: () => void;
  onOrganizationsChange?: () => void;
}

export function useNPCEntityHandlers({
  campaignId,
  onSaveStart,
  onNPCsChange,
  onLocationsChange,
  onOrganizationsChange,
}: UseNPCEntityHandlersOptions) {
  const { handleCreateLocation, handleCreateOrganization } =
    useCampaignEntityCreators({
      campaignId,
      onLocationsChange,
      onOrganizationsChange,
    });

  const handleAddNPC = useCallback(
    async (name?: string) => {
      onSaveStart();
      await addNPC(
        campaignId,
        defaultNPCPayload(name?.trim() || 'New Character')
      );
      onNPCsChange();
    },
    [campaignId, onSaveStart, onNPCsChange]
  );

  const handleUpdateNPC = useCallback(
    async (
      npcId: string,
      updates: Partial<Omit<CampaignNPC, 'id' | 'createdAt' | 'updatedAt'>>
    ) => {
      onSaveStart();
      await updateNPC(campaignId, npcId, updates);
      onNPCsChange();
    },
    [campaignId, onSaveStart, onNPCsChange]
  );

  const handleDeleteNPC = useCallback(
    async (npcId: string) => {
      onSaveStart();
      await deleteNPC(campaignId, npcId);
      onNPCsChange();
    },
    [campaignId, onSaveStart, onNPCsChange]
  );

  const handleCreateNPCWithName = useCallback(
    async (name: string): Promise<string> => {
      onSaveStart();
      const newNPC = await addNPC(campaignId, defaultNPCPayload(name));
      onNPCsChange();
      if (!newNPC) throw new Error('Failed to create NPC');
      return newNPC.id;
    },
    [campaignId, onSaveStart, onNPCsChange]
  );

  return {
    handleAddNPC,
    handleUpdateNPC,
    handleDeleteNPC,
    handleCreateLocation,
    handleCreateOrganization,
    handleCreateNPCWithName,
  };
}
