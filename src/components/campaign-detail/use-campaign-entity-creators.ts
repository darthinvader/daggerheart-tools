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
import { runEntityMutation } from './entity-mutation-utils';

interface UseCampaignEntityCreatorsOptions {
  campaignId: string;
  onSaveStart?: () => void;
  onSaveEnd?: () => void;
  onNPCsChange?: () => void | Promise<void>;
  onLocationsChange?: () => void | Promise<void>;
  onOrganizationsChange?: () => void | Promise<void>;
  onQuestsChange?: () => void | Promise<void>;
}

/** Shared inline-entity creation callbacks used across campaign entity hooks. */
export function useCampaignEntityCreators({
  campaignId,
  onSaveStart,
  onSaveEnd,
  onNPCsChange,
  onLocationsChange,
  onOrganizationsChange,
  onQuestsChange,
}: UseCampaignEntityCreatorsOptions) {
  const handleCreateNPC = useCallback(
    async (name: string): Promise<string> => {
      const created = await runEntityMutation({
        onSaveStart: onSaveStart ?? (() => {}),
        onReload: onNPCsChange ?? (() => {}),
        onSaveEnd: onSaveEnd ?? (() => {}),
        mutate: () => addNPC(campaignId, defaultNPCPayload(name)),
        errorMessage: 'Could not create character',
      });
      if (!created) throw new Error('Failed to create NPC');
      return created.id;
    },
    [campaignId, onNPCsChange, onSaveEnd, onSaveStart]
  );

  const handleCreateLocation = useCallback(
    async (name: string, type: CampaignLocation['type']): Promise<string> => {
      const created = await runEntityMutation({
        onSaveStart: onSaveStart ?? (() => {}),
        onReload: onLocationsChange ?? (() => {}),
        onSaveEnd: onSaveEnd ?? (() => {}),
        mutate: () =>
          addLocation(campaignId, defaultLocationPayload(name, type)),
        errorMessage: 'Could not create location',
      });
      if (!created) throw new Error('Failed to create location');
      return created.id;
    },
    [campaignId, onLocationsChange, onSaveEnd, onSaveStart]
  );

  const handleCreateOrganization = useCallback(
    async (
      name: string,
      type: CampaignOrganization['type']
    ): Promise<string> => {
      const created = await runEntityMutation({
        onSaveStart: onSaveStart ?? (() => {}),
        onReload: onOrganizationsChange ?? (() => {}),
        onSaveEnd: onSaveEnd ?? (() => {}),
        mutate: () =>
          addOrganization(campaignId, defaultOrganizationPayload(name, type)),
        errorMessage: 'Could not create organization',
      });
      if (!created) throw new Error('Failed to create organization');
      return created.id;
    },
    [campaignId, onOrganizationsChange, onSaveEnd, onSaveStart]
  );

  const handleCreateQuest = useCallback(
    async (title: string, type: CampaignQuest['type']): Promise<string> => {
      const created = await runEntityMutation({
        onSaveStart: onSaveStart ?? (() => {}),
        onReload: onQuestsChange ?? (() => {}),
        onSaveEnd: onSaveEnd ?? (() => {}),
        mutate: () => addQuest(campaignId, defaultQuestPayload(title, type)),
        errorMessage: 'Could not create quest',
      });
      if (!created) throw new Error('Failed to create quest');
      return created.id;
    },
    [campaignId, onQuestsChange, onSaveEnd, onSaveStart]
  );

  return {
    handleCreateNPC,
    handleCreateLocation,
    handleCreateOrganization,
    handleCreateQuest,
  };
}
