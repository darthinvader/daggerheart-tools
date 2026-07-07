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
import { runEntityMutation } from './entity-mutation-utils';
import { useCampaignEntityCreators } from './use-campaign-entity-creators';

interface UseNPCEntityHandlersOptions {
  campaignId: string;
  onSaveStart: () => void;
  onSaveEnd: () => void;
  onNPCsChange: () => void | Promise<void>;
  onLocationsChange?: () => void | Promise<void>;
  onOrganizationsChange?: () => void | Promise<void>;
}

export function useNPCEntityHandlers({
  campaignId,
  onSaveStart,
  onSaveEnd,
  onNPCsChange,
  onLocationsChange,
  onOrganizationsChange,
}: UseNPCEntityHandlersOptions) {
  const { handleCreateLocation, handleCreateOrganization } =
    useCampaignEntityCreators({
      campaignId,
      onSaveStart,
      onSaveEnd,
      onLocationsChange,
      onOrganizationsChange,
    });

  const handleAddNPC = useCallback(
    async (name?: string) => {
      const displayName = name?.trim() || 'New Character';
      return runEntityMutation({
        onSaveStart,
        onReload: onNPCsChange,
        onSaveEnd,
        mutate: () => addNPC(campaignId, defaultNPCPayload(displayName)),
        errorMessage: 'Could not add character',
        successMessage: `Added ${displayName}`,
      });
    },
    [campaignId, onNPCsChange, onSaveEnd, onSaveStart]
  );

  const handleUpdateNPC = useCallback(
    async (
      npcId: string,
      updates: Partial<Omit<CampaignNPC, 'id' | 'createdAt' | 'updatedAt'>>
    ) => {
      await runEntityMutation({
        onSaveStart,
        onReload: onNPCsChange,
        onSaveEnd,
        mutate: async () => {
          const updated = await updateNPC(campaignId, npcId, updates);
          return updated ?? ({ id: npcId } as CampaignNPC);
        },
        errorMessage: 'Could not update character',
      });
    },
    [campaignId, onNPCsChange, onSaveEnd, onSaveStart]
  );

  const handleDeleteNPC = useCallback(
    async (npcId: string) => {
      await runEntityMutation({
        onSaveStart,
        onReload: onNPCsChange,
        onSaveEnd,
        mutate: async () => {
          await deleteNPC(campaignId, npcId);
          return { id: npcId } as CampaignNPC;
        },
        errorMessage: 'Could not delete character',
        successMessage: 'Character removed',
      });
    },
    [campaignId, onNPCsChange, onSaveEnd, onSaveStart]
  );

  const handleCreateNPCWithName = useCallback(
    async (name: string): Promise<string> => {
      const created = await handleAddNPC(name);
      if (!created) throw new Error('Failed to create NPC');
      return created.id;
    },
    [handleAddNPC]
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
