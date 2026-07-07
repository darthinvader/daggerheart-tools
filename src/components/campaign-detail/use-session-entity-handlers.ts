/**
 * Session Entity Handlers Hook
 */
import { useCallback, useState } from 'react';

import {
  addSession,
  deleteSession,
  updateSession,
} from '@/features/campaigns/campaign-storage';
import type { SessionNote } from '@/lib/schemas/campaign';

import { runEntityMutation } from './entity-mutation-utils';
import { useCampaignEntityCreators } from './use-campaign-entity-creators';

interface UseSessionEntityHandlersProps {
  campaignId: string;
  nextSessionNumber: number;
  onSaveStart: () => void;
  onSaveEnd: () => void;
  onSessionsChange: () => void | Promise<void>;
  onNPCsChange?: () => void | Promise<void>;
  onLocationsChange?: () => void | Promise<void>;
  onQuestsChange?: () => void | Promise<void>;
  onOrganizationsChange?: () => void | Promise<void>;
}

function formatError(label: string, err: unknown): string {
  console.error(
    `Failed to ${label}:`,
    err instanceof Error ? err.message : err
  );
  return err instanceof Error ? err.message : `Failed to ${label}`;
}

export function useSessionEntityHandlers({
  campaignId,
  nextSessionNumber,
  onSaveStart,
  onSaveEnd,
  onSessionsChange,
  onNPCsChange,
  onLocationsChange,
  onQuestsChange,
  onOrganizationsChange,
}: UseSessionEntityHandlersProps) {
  const [error, setError] = useState<string | null>(null);

  const {
    handleCreateNPC,
    handleCreateLocation,
    handleCreateQuest,
    handleCreateOrganization,
  } = useCampaignEntityCreators({
    campaignId,
    onSaveStart,
    onSaveEnd,
    onNPCsChange,
    onLocationsChange,
    onQuestsChange,
    onOrganizationsChange,
  });

  const handleAddSession = useCallback(async () => {
    setError(null);
    return runEntityMutation({
      onSaveStart,
      onReload: onSessionsChange,
      onSaveEnd,
      mutate: () =>
        addSession(campaignId, {
          sessionNumber: nextSessionNumber,
          title: `Session ${nextSessionNumber}`,
          date: new Date().toISOString().split('T')[0],
          summary: '',
          keyHighlights: [],
          playerNotes: [],
          npcsInvolved: [],
          npcsInvolvedIds: [],
          npcsInvolvedCustom: [],
          locationIds: [],
          locationsCustom: [],
          questIds: [],
          questsInvolvedCustom: [],
          organizationIds: [],
          questProgress: '',
          status: 'planned',
          agenda: '',
          rewards: '',
        }),
      errorMessage: 'Could not add session',
      successMessage: `Added Session ${nextSessionNumber}`,
    });
  }, [campaignId, nextSessionNumber, onSaveEnd, onSaveStart, onSessionsChange]);

  const handleUpdateSession = useCallback(
    async (
      sessionId: string,
      updates: Partial<Omit<SessionNote, 'id' | 'createdAt' | 'updatedAt'>>
    ) => {
      if (Object.keys(updates).length === 0) return;
      setError(null);
      try {
        await runEntityMutation({
          onSaveStart,
          onReload: onSessionsChange,
          onSaveEnd,
          mutate: async () => {
            const updated = await updateSession(campaignId, sessionId, updates);
            return updated ?? ({ id: sessionId } as SessionNote);
          },
          errorMessage: 'Could not update session',
        });
      } catch (err) {
        setError(formatError('update session', err));
      }
    },
    [campaignId, onSaveEnd, onSaveStart, onSessionsChange]
  );

  const handleDeleteSession = useCallback(
    async (sessionId: string) => {
      setError(null);
      await runEntityMutation({
        onSaveStart,
        onReload: onSessionsChange,
        onSaveEnd,
        mutate: async () => {
          await deleteSession(campaignId, sessionId);
          return { id: sessionId } as SessionNote;
        },
        errorMessage: 'Could not delete session',
        successMessage: 'Session removed',
      });
    },
    [campaignId, onSaveEnd, onSaveStart, onSessionsChange]
  );

  return {
    error,
    handleAddSession,
    handleUpdateSession,
    handleDeleteSession,
    handleCreateNPC,
    handleCreateLocation,
    handleCreateQuest,
    handleCreateOrganization,
  };
}
