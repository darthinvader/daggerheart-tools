import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useRef } from 'react';
import { toast } from 'sonner';

import { useAuth } from '@/components/providers';
import { fetchCharacterRemote } from '@/lib/api/characters';
import { characterQueryKeys } from '@/lib/api/query-client';
import { getDeviceId } from '@/lib/local-characters/device-id';
import { dispatchCharacterRemoteUpdate } from '@/lib/local-characters/storage';
import {
  cacheSyncedCharacter,
  getLocalEntry,
} from '@/lib/local-characters/storage';
import { supabase } from '@/lib/supabase';

const DEBUG = process.env.NODE_ENV === 'development';

function log(...args: unknown[]) {
  if (DEBUG) console.info('[CharacterCloudRealtime]', ...args);
}

/**
 * Subscribe to Supabase Realtime for a single character sheet (Phase D).
 * Skips self-echoes from this device and defers refresh when local edits are pending.
 */
export function useCharacterCloudRealtime(
  characterId: string,
  options?: { readOnly?: boolean; enabled?: boolean }
) {
  const queryClient = useQueryClient();
  const { isLocalOnly } = useAuth();
  const enabled =
    (options?.enabled ?? true) && !isLocalOnly && Boolean(characterId);
  const readOnly = options?.readOnly ?? false;
  const deviceIdRef = useRef(getDeviceId());

  const applyRemoteSnapshot = useCallback(
    async (source: 'realtime' | 'manual') => {
      const entry = getLocalEntry(characterId);
      if (
        entry &&
        (entry.status === 'pending' || entry.status === 'conflict')
      ) {
        if (source === 'realtime') {
          toast.info('This character was updated on another device', {
            description: 'Sync or resolve conflicts before refreshing.',
          });
        }
        return;
      }

      try {
        const remote = await fetchCharacterRemote(characterId);
        const remoteDevice = remote.syncMetadata?.hlc?.deviceId;
        if (
          source === 'realtime' &&
          remoteDevice &&
          remoteDevice === deviceIdRef.current
        ) {
          log('Ignoring self-echo from same device');
          return;
        }

        cacheSyncedCharacter(remote);
        queryClient.setQueryData(
          characterQueryKeys.detail(characterId),
          remote
        );
        dispatchCharacterRemoteUpdate({ characterId, record: remote });

        if (source === 'realtime' && !readOnly) {
          const label = remote.syncMetadata?.deviceLabel ?? 'Another device';
          toast.info(`Updated from ${label}`, {
            description: 'Latest cloud copy loaded.',
          });
        }
      } catch (error) {
        console.error(
          '[CharacterCloudRealtime] refresh failed:',
          error instanceof Error ? error.message : error
        );
      }
    },
    [characterId, queryClient, readOnly]
  );

  useEffect(() => {
    if (!enabled) return;

    const channelName = `character-sheet-${characterId}`;
    const channel = supabase.channel(channelName);

    channel.on(
      'postgres_changes',
      {
        event: 'UPDATE',
        schema: 'public',
        table: 'characters',
        filter: `id=eq.${characterId}`,
      },
      payload => {
        const updatedId = (payload.new as { id?: string })?.id;
        if (updatedId !== characterId) return;
        log('Realtime UPDATE for', characterId);
        void applyRemoteSnapshot('realtime');
      }
    );

    channel.subscribe(status => {
      log('Subscription status:', status);
    });

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [applyRemoteSnapshot, characterId, enabled]);
}
