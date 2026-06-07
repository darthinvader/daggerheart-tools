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
import { useCampaignEntityCreators } from './use-campaign-entity-creators';

interface UseLocationEntityHandlersOptions {
  campaignId: string;
  onSaveStart: () => void;
  onLocationsChange: () => void;
  onNPCsChange?: () => void;
  onQuestsChange?: () => void;
  onOrganizationsChange?: () => void;
}

export function useLocationEntityHandlers({
  campaignId,
  onSaveStart,
  onLocationsChange,
  onNPCsChange,
  onQuestsChange,
  onOrganizationsChange,
}: UseLocationEntityHandlersOptions) {
  const { handleCreateNPC, handleCreateOrganization, handleCreateQuest } =
    useCampaignEntityCreators({
      campaignId,
      onNPCsChange,
      onOrganizationsChange,
      onQuestsChange,
    });

  const handleAddLocation = useCallback(
    async (name?: string) => {
      onSaveStart();
      await addLocation(
        campaignId,
        defaultLocationPayload(name?.trim() || 'New Location')
      );
      onLocationsChange();
    },
    [campaignId, onSaveStart, onLocationsChange]
  );

  const handleUpdateLocation = useCallback(
    async (
      locationId: string,
      updates: Partial<Omit<CampaignLocation, 'id' | 'createdAt' | 'updatedAt'>>
    ) => {
      onSaveStart();
      await updateLocation(campaignId, locationId, updates);
      onLocationsChange();
    },
    [campaignId, onSaveStart, onLocationsChange]
  );

  const handleDeleteLocation = useCallback(
    async (locationId: string) => {
      onSaveStart();
      await deleteLocation(campaignId, locationId);
      onLocationsChange();
    },
    [campaignId, onSaveStart, onLocationsChange]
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
