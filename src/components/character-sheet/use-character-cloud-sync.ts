import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useEffectEvent, useMemo, useState } from 'react';
import { toast } from 'sonner';

import {
  useCharacterState,
  useSessionState,
} from '@/components/character-sheet/character-state-hooks';
import { useAutoSave } from '@/hooks/use-auto-save';
import type { CharacterRecord } from '@/lib/api/characters';
import { updateCharacter } from '@/lib/api/characters';
import { characterQueryKeys } from '@/lib/api/query-client';
import {
  getLocalEntry,
  subscribeCharacterRemoteUpdate,
} from '@/lib/local-characters/storage';
import { CharacterSyncConflictError } from '@/lib/local-characters/types';
import { deepMerge } from '@/lib/utils/deep-merge';

import { hydrateCharacterState } from './character-record-bridge';

const SHEET_SAVE_DELAY = 1000;
const EMPTY_SAVE_PENDING = {} as Partial<CharacterRecord>;
const NOOP_SCHEDULE_SAVE = () => {};

export function useSheetAutoSave(
  characterId: string,
  options?: { readOnly?: boolean }
) {
  const readOnly = options?.readOnly ?? false;
  const queryClient = useQueryClient();
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);

  const { scheduleAutoSave, flush, hasPendingChanges } = useAutoSave({
    delay: SHEET_SAVE_DELAY,
    initialPending: EMPTY_SAVE_PENDING,
    mergePending: (pending, update) =>
      deepMerge(
        pending as Record<string, unknown>,
        update as Record<string, unknown>
      ) as Partial<CharacterRecord>,
    onSaveStart: () => setIsSaving(true),
    onSave: async updates => {
      try {
        const data = await updateCharacter(characterId, updates);
        queryClient.setQueryData(characterQueryKeys.detail(characterId), data);
        setLastSaved(new Date());
      } catch (error) {
        if (error instanceof CharacterSyncConflictError) {
          toast.error('Sync conflict', {
            description:
              'Another device updated this character. Use Resolve on the banner to choose which copy to keep.',
          });
        }
        throw error;
      } finally {
        setIsSaving(false);
      }
    },
  });

  const scheduleSave = useMemo(
    () => (readOnly ? NOOP_SCHEDULE_SAVE : scheduleAutoSave),
    [readOnly, scheduleAutoSave]
  );

  const flushSave = useMemo(
    () => (readOnly ? NOOP_SCHEDULE_SAVE : flush),
    [readOnly, flush]
  );

  useEffect(() => {
    if (readOnly) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasPendingChanges()) {
        e.preventDefault();
      }
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [hasPendingChanges, readOnly]);

  return {
    isSaving: readOnly ? false : isSaving,
    lastSaved: readOnly ? null : lastSaved,
    scheduleSave,
    flushSave,
  };
}

export function useHydrateCharacterState({
  serverData,
  charState,
  sessionState,
  isHydratedRef,
  setIsHydrated,
  setIsNewCharacterState,
}: {
  serverData: CharacterRecord | undefined;
  charState: ReturnType<typeof useCharacterState>;
  sessionState: ReturnType<typeof useSessionState>;
  isHydratedRef: React.RefObject<boolean | null>;
  setIsHydrated: (value: boolean) => void;
  setIsNewCharacterState: (value: boolean) => void;
}) {
  useEffect(() => {
    if (serverData && !isHydratedRef.current) {
      isHydratedRef.current = true;
      hydrateCharacterState(serverData, charState, sessionState);
      setIsNewCharacterState(Boolean(serverData.isNewCharacter));
      requestAnimationFrame(() => {
        setIsHydrated(true);
      });
    }
  }, [
    charState,
    isHydratedRef,
    serverData,
    sessionState,
    setIsHydrated,
    setIsNewCharacterState,
  ]);
}

export function useRemoteCharacterRehydrate({
  characterId,
  isHydrated,
  charState,
  sessionState,
}: {
  characterId: string;
  isHydrated: boolean;
  charState: ReturnType<typeof useCharacterState>;
  sessionState: ReturnType<typeof useSessionState>;
}) {
  const rehydrateFromRemote = useEffectEvent((record: CharacterRecord) => {
    hydrateCharacterState(record, charState, sessionState);
  });

  useEffect(() => {
    if (!isHydrated) return;

    return subscribeCharacterRemoteUpdate(detail => {
      if (detail.characterId !== characterId) return;

      const entry = getLocalEntry(characterId);
      if (entry && entry.status !== 'synced') return;

      rehydrateFromRemote(detail.record);
    });
  }, [characterId, isHydrated]);
}
