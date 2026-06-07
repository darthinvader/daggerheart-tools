/**
 * Organization Entity Handlers Hook
 */
import { useCallback } from 'react';

import {
  addOrganization,
  deleteOrganization,
  updateOrganization,
} from '@/features/campaigns/campaign-storage';
import type { CampaignOrganization } from '@/lib/schemas/campaign';

import { defaultOrganizationPayload } from './campaign-entity-defaults';
import { useCampaignEntityCreators } from './use-campaign-entity-creators';

interface UseOrganizationEntityHandlersProps {
  campaignId: string;
  onSaveStart: () => void;
  onOrganizationsChange: () => void;
  onNPCsChange?: () => void;
  onLocationsChange?: () => void;
  onQuestsChange?: () => void;
}

export function useOrganizationEntityHandlers({
  campaignId,
  onSaveStart,
  onOrganizationsChange,
  onNPCsChange,
  onLocationsChange,
  onQuestsChange,
}: UseOrganizationEntityHandlersProps) {
  const { handleCreateNPC, handleCreateLocation, handleCreateQuest } =
    useCampaignEntityCreators({
      campaignId,
      onNPCsChange,
      onLocationsChange,
      onQuestsChange,
    });

  const handleAddOrganization = useCallback(
    async (name?: string) => {
      onSaveStart();
      await addOrganization(
        campaignId,
        defaultOrganizationPayload(name?.trim() || 'New Organization')
      );
      onOrganizationsChange();
    },
    [campaignId, onSaveStart, onOrganizationsChange]
  );

  const handleUpdateOrganization = useCallback(
    async (
      organizationId: string,
      updates: Partial<
        Omit<CampaignOrganization, 'id' | 'createdAt' | 'updatedAt'>
      >
    ) => {
      onSaveStart();
      await updateOrganization(campaignId, organizationId, updates);
      onOrganizationsChange();
    },
    [campaignId, onSaveStart, onOrganizationsChange]
  );

  const handleDeleteOrganization = useCallback(
    async (organizationId: string) => {
      onSaveStart();
      await deleteOrganization(campaignId, organizationId);
      onOrganizationsChange();
    },
    [campaignId, onSaveStart, onOrganizationsChange]
  );

  const handleCreateOrganization = useCallback(
    async (
      name: string,
      type: CampaignOrganization['type']
    ): Promise<string> => {
      const created = await addOrganization(
        campaignId,
        defaultOrganizationPayload(name, type)
      );
      onOrganizationsChange();
      if (!created) throw new Error('Failed to create organization');
      return created.id;
    },
    [campaignId, onOrganizationsChange]
  );

  return {
    handleAddOrganization,
    handleUpdateOrganization,
    handleDeleteOrganization,
    handleCreateNPC,
    handleCreateLocation,
    handleCreateQuest,
    handleCreateOrganization,
  };
}
