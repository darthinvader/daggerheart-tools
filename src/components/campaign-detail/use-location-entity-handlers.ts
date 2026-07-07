/**
 * Extracted hook for location entity CRUD and related entity creation.
 */
import { useCallback } from 'react';

import {
  addLocation,
  deleteLocation,
  updateLocation,
} from '@/features/campaigns/campaign-storage';
import type { CampaignLocation } from '@/lib/schemas/campaign';

import { defaultLocationPayload } from './campaign-entity-defaults';
import { runEntityMutation } from './entity-mutation-utils';
import { useCampaignEntityCreators } from './use-campaign-entity-creators';

interface UseLocationEntityHandlersOptions {
  campaignId: string;
  onSaveStart: () => void;
  onSaveEnd: () => void;
  onLocationsChange: () => void | Promise<void>;
  onNPCsChange?: () => void | Promise<void>;
  onQuestsChange?: () => void | Promise<void>;
  onOrganizationsChange?: () => void | Promise<void>;
}

export function useLocationEntityHandlers({
  campaignId,
  onSaveStart,
  onSaveEnd,
  onLocationsChange,
  onNPCsChange,
  onQuestsChange,
  onOrganizationsChange,
}: UseLocationEntityHandlersOptions) {
  const { handleCreateNPC, handleCreateOrganization, handleCreateQuest } =
    useCampaignEntityCreators({
      campaignId,
      onSaveStart,
      onSaveEnd,
      onNPCsChange,
      onOrganizationsChange,
      onQuestsChange,
    });

  const handleAddLocation = useCallback(
    async (name?: string) => {
      const displayName = name?.trim() || 'New Location';
      return runEntityMutation({
        onSaveStart,
        onReload: onLocationsChange,
        onSaveEnd,
        mutate: () =>
          addLocation(campaignId, defaultLocationPayload(displayName)),
        errorMessage: 'Could not add location',
        successMessage: `Added ${displayName}`,
      });
    },
    [campaignId, onLocationsChange, onSaveEnd, onSaveStart]
  );

  const handleUpdateLocation = useCallback(
    async (
      locationId: string,
      updates: Partial<Omit<CampaignLocation, 'id' | 'createdAt' | 'updatedAt'>>
    ) => {
      await runEntityMutation({
        onSaveStart,
        onReload: onLocationsChange,
        onSaveEnd,
        mutate: async () => {
          const updated = await updateLocation(campaignId, locationId, updates);
          return updated ?? ({ id: locationId } as CampaignLocation);
        },
        errorMessage: 'Could not update location',
      });
    },
    [campaignId, onLocationsChange, onSaveEnd, onSaveStart]
  );

  const handleDeleteLocation = useCallback(
    async (locationId: string) => {
      await runEntityMutation({
        onSaveStart,
        onReload: onLocationsChange,
        onSaveEnd,
        mutate: async () => {
          await deleteLocation(campaignId, locationId);
          return { id: locationId } as CampaignLocation;
        },
        errorMessage: 'Could not delete location',
        successMessage: 'Location removed',
      });
    },
    [campaignId, onLocationsChange, onSaveEnd, onSaveStart]
  );

  return {
    handleAddLocation,
    handleUpdateLocation,
    handleDeleteLocation,
    handleCreateNPC,
    handleCreateOrganization,
    handleCreateQuest,
  };
}
