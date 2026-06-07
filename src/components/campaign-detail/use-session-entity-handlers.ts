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

import { useCampaignEntityCreators } from './use-campaign-entity-creators';

interface UseSessionEntityHandlersProps {
  campaignId: string;
  nextSessionNumber: number;
  onSaveStart: () => void;
  onSessionsChange: () => void;
  onNPCsChange?: () => void;
  onLocationsChange?: () => void;
  onQuestsChange?: () => void;
  onOrganizationsChange?: () => void;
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
    onNPCsChange,
    onLocationsChange,
    onQuestsChange,
    onOrganizationsChange,
  });

  const sessionOp = useCallback(
    async (label: string, op: () => Promise<unknown>) => {
      try {
        setError(null);
        onSaveStart();
        await op();
        onSessionsChange();
      } catch (err) {
        setError(formatError(label, err));
      }
    },
    [onSaveStart, onSessionsChange]
  );

  const handleAddSession = useCallback(
    () =>
      sessionOp('add session', () =>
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
        })
      ),
    [campaignId, nextSessionNumber, sessionOp]
  );

  const handleUpdateSession = useCallback(
    async (
      sessionId: string,
      updates: Partial<Omit<SessionNote, 'id' | 'createdAt' | 'updatedAt'>>
    ) => {
      if (Object.keys(updates).length === 0) return;
      await sessionOp('update session', () =>
        updateSession(campaignId, sessionId, updates)
      );
    },
    [campaignId, sessionOp]
  );

  const handleDeleteSession = useCallback(
    (sessionId: string) =>
      sessionOp('delete session', () => deleteSession(campaignId, sessionId)),
    [campaignId, sessionOp]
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
