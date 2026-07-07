import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { toast } from 'sonner';

import { fetchCharacter } from '@/lib/api/characters';
import { characterQueryKeys } from '@/lib/api/query-client';
import { supabase } from '@/lib/supabase';

import type { CharacterTracker } from './types';
import { characterRecordToTracker } from './utils';

const DEBUG_REALTIME = process.env.NODE_ENV === 'development';

function log(...args: unknown[]) {
  if (DEBUG_REALTIME) {
    console.info('[BattleRealtime]', ...args);
  }
}

/**
 * Subscribe to realtime updates for campaign characters in battle.
 * When a player updates their character (HP, stress, conditions, etc.),
 * the roster syncs automatically.
 *
 * Protocol:
 * 1. Watch Supabase realtime UPDATE events on the characters table
 * 2. When a linked character updates, fetch the full record from the API
 * 3. Convert it to a CharacterTracker and update the battle roster
 * 4. Preserve DM notes (battle-specific, not character-specific)
 */
export function useCharacterRealtimeSync(
  characters: CharacterTracker[],
  onCharacterUpdate: (
    id: string,
    fn: (prev: CharacterTracker) => CharacterTracker
  ) => void
) {
  const queryClient = useQueryClient();

  const onCharacterUpdateRef = useRef(onCharacterUpdate);

  const sourceCharacterIds = useMemo(() => {
    return characters
      .filter(
        (c): c is typeof c & { sourceCharacterId: string } =>
          Boolean(c.sourceCharacterId) && Boolean(c.isLinkedCharacter)
      )
      .map(c => ({
        trackerId: c.id,
        sourceId: c.sourceCharacterId,
      }));
  }, [characters]);

  // Stable string key so the subscription isn't recreated when the array
  // reference changes but the underlying IDs haven't.
  const subscriptionKey = useMemo(() => {
    const ids = sourceCharacterIds.map(c => c.sourceId).sort();
    return ids.join(',');
  }, [sourceCharacterIds]);

  const sourceCharacterIdsRef = useRef(sourceCharacterIds);

  // Update refs when values change (must be in an effect per React 19).
  useEffect(() => {
    onCharacterUpdateRef.current = onCharacterUpdate;
    sourceCharacterIdsRef.current = sourceCharacterIds;
  });

  const handleCharacterUpdate = useCallback(
    async (characterId: string) => {
      const mapping = sourceCharacterIdsRef.current.find(
        m => m.sourceId === characterId
      );

      if (!mapping) {
        log('No mapping found for character:', characterId);
        return;
      }

      log('Fetching updated character:', characterId);

      try {
        // Fetch the full record (not the realtime payload) to get properly
        // validated data with all computed fields.
        const character = await fetchCharacter(characterId);
        const newTracker = characterRecordToTracker(character);

        onCharacterUpdateRef.current(mapping.trackerId, prev => ({
          ...newTracker,
          id: prev.id, // Keep the tracker ID (battle-specific)
          notes: prev.notes, // Preserve DM notes (battle-specific)
        }));

        log('Updated tracker for character:', characterId);

        void queryClient.invalidateQueries({
          queryKey: characterQueryKeys.detail(characterId),
        });
      } catch (error) {
        console.error(
          '[BattleRealtime] Failed to fetch character:',
          characterId,
          error instanceof Error ? error.message : error
        );
      }
    },
    [queryClient]
  );

  useEffect(() => {
    if (subscriptionKey.length === 0) {
      log('No linked characters to watch');
      return;
    }

    const characterIds = subscriptionKey.split(',');
    log('Setting up realtime subscription for characters:', characterIds);

    const channelName = `battle-chars-${hashString(subscriptionKey)}`;
    const channel = supabase.channel(channelName);

    // Subscribe to ALL updates on the table and filter in the handler —
    // Supabase's filter syntax for multiple IDs can be problematic.
    channel.on(
      'postgres_changes',
      {
        event: 'UPDATE',
        schema: 'public',
        table: 'characters',
      },
      payload => {
        const updatedId = (payload.new as { id?: string })?.id;
        if (!updatedId) {
          log('Received update without ID');
          return;
        }

        if (!characterIds.includes(updatedId)) {
          return;
        }

        log('Received realtime update for character:', updatedId);

        handleCharacterUpdate(updatedId).catch(() => {
          // Error already handled by handleCharacterUpdate.
        });
      }
    );

    channel.subscribe(status => {
      log('Subscription status:', status);
      if (status === 'SUBSCRIBED') {
        log('Successfully subscribed to character updates');
      } else if (status === 'CHANNEL_ERROR') {
        console.error('[BattleRealtime] Failed to subscribe to channel');
        toast.error('Lost real-time connection');
      }
    });

    return () => {
      log('Cleaning up realtime subscription');
      void supabase.removeChannel(channel);
    };
  }, [subscriptionKey, handleCharacterUpdate]);
}

function hashString(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return Math.abs(hash).toString(36);
}

/**
 * Manually refresh a linked character's data from the backend.
 * Use when realtime might not trigger (initial load, reconnection).
 */
export function useRefreshLinkedCharacter() {
  const queryClient = useQueryClient();

  return useCallback(
    async (
      sourceCharacterId: string,
      trackerId: string,
      onUpdate: (
        id: string,
        fn: (prev: CharacterTracker) => CharacterTracker
      ) => void
    ) => {
      try {
        const character = await fetchCharacter(sourceCharacterId);
        const newTracker = characterRecordToTracker(character);

        onUpdate(trackerId, prev => ({
          ...newTracker,
          id: prev.id,
          notes: prev.notes,
        }));

        queryClient
          .invalidateQueries({
            queryKey: characterQueryKeys.detail(sourceCharacterId),
          })
          .catch(() => {
            // Cache invalidation failure is non-critical.
          });

        return true;
      } catch (error) {
        console.error(
          'Failed to refresh linked character:',
          error instanceof Error ? error.message : error
        );
        return false;
      }
    },
    [queryClient]
  );
}
