import { useCallback } from 'react';

import {
  addLocation,
  addNPC,
  addOrganization,
  addQuest,
} from '@/features/campaigns/campaign-storage';
import type {
  CampaignLocation,
  CampaignOrganization,
  CampaignQuest,
} from '@/lib/schemas/campaign';

import {
  defaultLocationPayload,
  defaultNPCPayload,
  defaultOrganizationPayload,
  defaultQuestPayload,
} from './campaign-entity-defaults';

interface UseCampaignEntityCreatorsOptions {
  campaignId: string;
  onSaveStart?: () => void;
  onNPCsChange?: () => void;
  onLocationsChange?: () => void;
  onOrganizationsChange?: () => void;
  onQuestsChange?: () => void;
}

/** Shared inline-entity creation callbacks used across campaign entity hooks. */
export function useCampaignEntityCreators({
  campaignId,
  onSaveStart,
  onNPCsChange,
  onLocationsChange,
  onOrganizationsChange,
  onQuestsChange,
}: UseCampaignEntityCreatorsOptions) {
  const handleCreateNPC = useCallback(
    async (name: string): Promise<string> => {
      onSaveStart?.();
      const created = await addNPC(campaignId, defaultNPCPayload(name));
      onNPCsChange?.();
      if (!created) throw new Error('Failed to create NPC');
      return created.id;
    },
    [campaignId, onNPCsChange, onSaveStart]
  );

  const handleCreateLocation = useCallback(
    async (name: string, type: CampaignLocation['type']): Promise<string> => {
      const created = await addLocation(
        campaignId,
        defaultLocationPayload(name, type)
      );
      onLocationsChange?.();
      if (!created) throw new Error('Failed to create location');
      return created.id;
    },
    [campaignId, onLocationsChange]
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
      onOrganizationsChange?.();
      if (!created) throw new Error('Failed to create organization');
      return created.id;
    },
    [campaignId, onOrganizationsChange]
  );

  const handleCreateQuest = useCallback(
    async (title: string, type: CampaignQuest['type']): Promise<string> => {
      const created = await addQuest(
        campaignId,
        defaultQuestPayload(title, type)
      );
      onQuestsChange?.();
      if (!created) throw new Error('Failed to create quest');
      return created.id;
    },
    [campaignId, onQuestsChange]
  );

  return {
    handleCreateNPC,
    handleCreateLocation,
    handleCreateOrganization,
    handleCreateQuest,
  };
}
