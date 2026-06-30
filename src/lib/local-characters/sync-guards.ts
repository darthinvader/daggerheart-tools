import type { LocalCharacterEntry } from '@/lib/local-characters/types';

const SYNC_BLOCKED = 'Nothing to sync or already in conflict';

export function syncError(
  characterId: string,
  message: string
): {
  characterId: string;
  outcome: 'error';
  message: string;
} {
  return { characterId, outcome: 'error', message };
}

/** Cross-account guard for pending/conflict entries on a shared device. */
export function foreignEntrySyncError(
  characterId: string,
  entry: LocalCharacterEntry,
  activeUserId: string | null
): ReturnType<typeof syncError> | null {
  const ownerId = entry.record.userId ?? null;
  if (activeUserId && ownerId && ownerId !== activeUserId) {
    return syncError(
      characterId,
      'Character belongs to another account on this device'
    );
  }
  return null;
}

export function pendingEntrySyncError(
  characterId: string,
  entry: LocalCharacterEntry | null | undefined
): ReturnType<typeof syncError> | null {
  if (!entry) {
    return syncError(characterId, SYNC_BLOCKED);
  }
  if (entry.status === 'conflict' || entry.status !== 'pending') {
    return syncError(characterId, SYNC_BLOCKED);
  }
  return null;
}
