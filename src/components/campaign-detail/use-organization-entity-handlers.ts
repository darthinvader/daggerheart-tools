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
import { runEntityMutation } from './entity-mutation-utils';
import { useCampaignEntityCreators } from './use-campaign-entity-creators';

interface UseOrganizationEntityHandlersProps {
  campaignId: string;
  onSaveStart: () => void;
  onSaveEnd: () => void;
  onOrganizationsChange: () => void | Promise<void>;
  onNPCsChange?: () => void | Promise<void>;
  onLocationsChange?: () => void | Promise<void>;
  onQuestsChange?: () => void | Promise<void>;
}

export function useOrganizationEntityHandlers({
  campaignId,
  onSaveStart,
  onSaveEnd,
  onOrganizationsChange,
  onNPCsChange,
  onLocationsChange,
  onQuestsChange,
}: UseOrganizationEntityHandlersProps) {
  const { handleCreateNPC, handleCreateLocation, handleCreateQuest } =
    useCampaignEntityCreators({
      campaignId,
      onSaveStart,
      onSaveEnd,
      onNPCsChange,
      onLocationsChange,
      onQuestsChange,
    });

  const handleAddOrganization = useCallback(
    async (name?: string) => {
      const displayName = name?.trim() || 'New Organization';
      return runEntityMutation({
        onSaveStart,
        onReload: onOrganizationsChange,
        onSaveEnd,
        mutate: () =>
          addOrganization(campaignId, defaultOrganizationPayload(displayName)),
        errorMessage: 'Could not add organization',
        successMessage: `Added ${displayName}`,
      });
    },
    [campaignId, onOrganizationsChange, onSaveEnd, onSaveStart]
  );

  const handleUpdateOrganization = useCallback(
    async (
      organizationId: string,
      updates: Partial<
        Omit<CampaignOrganization, 'id' | 'createdAt' | 'updatedAt'>
      >
    ) => {
      await runEntityMutation({
        onSaveStart,
        onReload: onOrganizationsChange,
        onSaveEnd,
        mutate: async () => {
          const updated = await updateOrganization(
            campaignId,
            organizationId,
            updates
          );
          return updated ?? ({ id: organizationId } as CampaignOrganization);
        },
        errorMessage: 'Could not update organization',
      });
    },
    [campaignId, onOrganizationsChange, onSaveEnd, onSaveStart]
  );

  const handleDeleteOrganization = useCallback(
    async (organizationId: string) => {
      await runEntityMutation({
        onSaveStart,
        onReload: onOrganizationsChange,
        onSaveEnd,
        mutate: async () => {
          await deleteOrganization(campaignId, organizationId);
          return { id: organizationId } as CampaignOrganization;
        },
        errorMessage: 'Could not delete organization',
        successMessage: 'Organization removed',
      });
    },
    [campaignId, onOrganizationsChange, onSaveEnd, onSaveStart]
  );

  const handleCreateOrganization = useCallback(
    async (
      name: string,
      type: CampaignOrganization['type']
    ): Promise<string> => {
      const created = await runEntityMutation({
        onSaveStart,
        onReload: onOrganizationsChange,
        onSaveEnd,
        mutate: () =>
          addOrganization(campaignId, defaultOrganizationPayload(name, type)),
        errorMessage: 'Could not create organization',
      });
      if (!created) throw new Error('Failed to create organization');
      return created.id;
    },
    [campaignId, onOrganizationsChange, onSaveEnd, onSaveStart]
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
