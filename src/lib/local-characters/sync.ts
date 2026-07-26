import {
  type CharacterRecord,
  createCharacter,
  fetchCharacterRemote,
  updateCharacterWithRevision,
} from '@/lib/api/characters';
import {
  getBackendMode,
  isLocalOnlyMode,
  isNetworkFailure,
  isSupabaseNotFoundError,
} from '@/lib/connectivity';
import { getActiveLocalUserId } from '@/lib/local-characters/active-user';
import {
  diffCharacterRecords,
  mergeCharacterWithSectionPicks,
} from '@/lib/local-characters/conflict-diff';
import { isSameDeviceSync } from '@/lib/local-characters/device-id';
import {
  characterPayloadForPush,
  pushWithSameDeviceRevisionRetry,
} from '@/lib/local-characters/revision-sync';
import {
  cacheSyncedCharacter,
  getLocalEntry,
  listAllLocalEntriesRaw,
  listSyncQueue,
  markLocalConflict,
  markLocalSynced,
  removeLocalEntry,
} from '@/lib/local-characters/storage';
import { CharacterSyncConflictError } from '@/lib/local-characters/types';

import {
  foreignEntrySyncError,
  pendingEntrySyncError,
  syncError,
} from './sync-guards';

export type SyncResult =
  | { characterId: string; outcome: 'synced' }
  | { characterId: string; outcome: 'conflict'; serverRevision: number }
  | { characterId: string; outcome: 'error'; message: string };

export interface SyncBatchResult {
  synced: number;
  conflicts: number;
  errors: number;
  results: SyncResult[];
}

function missingEntryError(characterId: string): SyncResult {
  const foreignEntry = listAllLocalEntriesRaw().find(
    e => e.record.id === characterId
  );
  const foreignError = foreignEntry
    ? foreignEntrySyncError(characterId, foreignEntry, getActiveLocalUserId())
    : null;
  return (
    foreignError ??
    syncError(characterId, 'Nothing to sync or already in conflict')
  );
}

/** Fetch remote copy; network/not-found failures map to a SyncResult or null server. */
async function fetchServerForSync(
  characterId: string
): Promise<{ server: CharacterRecord | null } | SyncResult> {
  try {
    return { server: await fetchCharacterRemote(characterId) };
  } catch (error) {
    if (isNetworkFailure(error)) {
      return { characterId, outcome: 'error', message: 'Still offline' };
    }
    if (isSupabaseNotFoundError(error)) {
      return { server: null };
    }
    return {
      characterId,
      outcome: 'error',
      message: error instanceof Error ? error.message : String(error),
    };
  }
}

/** Push with same-device revision retry; conflicts become results, other errors rethrow. */
async function pushWithSameDeviceFallback(
  characterId: string,
  record: CharacterRecord,
  revision: number
): Promise<SyncResult> {
  try {
    const payload = characterPayloadForPush(record);
    const updated = await pushWithSameDeviceRevisionRetry(
      characterId,
      payload,
      revision,
      () => fetchCharacterRemote(characterId),
      updateCharacterWithRevision
    );
    markLocalSynced(characterId, updated);
    return { characterId, outcome: 'synced' };
  } catch (error) {
    if (error instanceof CharacterSyncConflictError) {
      markLocalConflict(characterId, error.serverRevision);
      return {
        characterId,
        outcome: 'conflict',
        serverRevision: error.serverRevision,
      };
    }
    throw error;
  }
}

/** A push threw a conflict: retry once if the server copy is same-device, else mark conflict. */
async function resolveThrownSyncConflict(
  characterId: string,
  record: CharacterRecord,
  error: CharacterSyncConflictError
): Promise<SyncResult> {
  let server: CharacterRecord | null = null;
  try {
    server = await fetchCharacterRemote(characterId);
  } catch {
    server = null;
  }

  if (server && isSameDeviceSync(server)) {
    return pushWithSameDeviceFallback(
      characterId,
      record,
      server.clientRevision ?? error.serverRevision
    );
  }

  markLocalConflict(characterId, error.serverRevision);
  return {
    characterId,
    outcome: 'conflict',
    serverRevision: error.serverRevision,
  };
}

/** Push one pending local character to Supabase with revision check. */
export async function syncLocalCharacter(
  characterId: string
): Promise<SyncResult> {
  const entry = getLocalEntry(characterId);
  if (!entry) return missingEntryError(characterId);

  const blocked = pendingEntrySyncError(characterId, entry);
  if (blocked) return blocked;

  const ownerError = foreignEntrySyncError(
    characterId,
    entry,
    getActiveLocalUserId()
  );
  if (ownerError) return ownerError;

  try {
    const fetched = await fetchServerForSync(characterId);
    if (!('server' in fetched)) return fetched;
    const server = fetched.server;

    if (!server) {
      const created = await createCharacter(entry.record);
      markLocalSynced(created.id, created);
      return { characterId, outcome: 'synced' };
    }

    const serverRevision = server.clientRevision ?? 0;
    if (serverRevision !== entry.baseRevision) {
      if (!isSameDeviceSync(server)) {
        markLocalConflict(characterId, serverRevision);
        return {
          characterId,
          outcome: 'conflict',
          serverRevision,
        };
      }
      return await pushWithSameDeviceFallback(
        characterId,
        entry.record,
        serverRevision
      );
    }

    const payload = characterPayloadForPush(entry.record);
    const updated = await pushWithSameDeviceRevisionRetry(
      characterId,
      payload,
      entry.baseRevision,
      () => fetchCharacterRemote(characterId),
      updateCharacterWithRevision
    );
    markLocalSynced(characterId, updated);
    return { characterId, outcome: 'synced' };
  } catch (error) {
    if (error instanceof CharacterSyncConflictError) {
      return resolveThrownSyncConflict(characterId, entry.record, error);
    }
    if (isNetworkFailure(error)) {
      return { characterId, outcome: 'error', message: 'Still offline' };
    }
    return {
      characterId,
      outcome: 'error',
      message: error instanceof Error ? error.message : String(error),
    };
  }
}

/** Flush all pending local characters (batched, one pass per character). */
export async function syncAllPendingCharacters(): Promise<SyncBatchResult> {
  if (isLocalOnlyMode() || getBackendMode() === 'checking') {
    return { synced: 0, conflicts: 0, errors: 0, results: [] };
  }

  const queue = listSyncQueue().filter(e => e.status === 'pending');
  const results: SyncResult[] = [];

  for (const entry of queue) {
    results.push(await syncLocalCharacter(entry.record.id));
  }

  return {
    synced: results.filter(r => r.outcome === 'synced').length,
    conflicts: results.filter(r => r.outcome === 'conflict').length,
    errors: results.filter(r => r.outcome === 'error').length,
    results,
  };
}

/** User chose cloud copy — discard local conflict branch. */
export async function resolveConflictUseCloud(
  characterId: string
): Promise<CharacterRecord> {
  const cloud = await fetchCharacterRemote(characterId);
  removeLocalEntry(characterId);
  cacheSyncedCharacter(cloud);
  return cloud;
}

/** User chose this device — overwrite cloud with local conflict copy. */
export async function resolveConflictKeepLocal(
  characterId: string
): Promise<CharacterRecord> {
  const entry = getLocalEntry(characterId);
  if (!entry) {
    throw new Error(`No local copy for character ${characterId}`);
  }
  const server = await fetchCharacterRemote(characterId);
  const { clientRevision: _r, syncMetadata: _m, ...payload } = entry.record;
  const updated = await updateCharacterWithRevision(
    characterId,
    payload,
    server.clientRevision ?? 0
  );
  markLocalSynced(characterId, updated);
  return updated;
}

/** Phase C — merge selected sections then push to cloud. */
export async function resolveConflictWithSectionPicks(
  characterId: string,
  picks: Record<string, 'local' | 'cloud'>
): Promise<CharacterRecord> {
  const entry = getLocalEntry(characterId);
  if (!entry) {
    throw new Error(`No local copy for character ${characterId}`);
  }
  const cloud = await fetchCharacterRemote(characterId);
  const merged = mergeCharacterWithSectionPicks(entry.record, cloud, picks);
  const { clientRevision: _r, syncMetadata: _m, ...payload } = merged;
  const updated = await updateCharacterWithRevision(
    characterId,
    payload,
    cloud.clientRevision ?? 0
  );
  markLocalSynced(characterId, updated);
  return updated;
}

export type PhantomConflictRecovery =
  | 'recovered'
  | 'unchanged'
  | 'real_conflict';

/** Clear false conflicts when local and cloud data already match (same device). */
export async function recoverPhantomSyncConflict(
  characterId: string
): Promise<PhantomConflictRecovery> {
  const entry = getLocalEntry(characterId);
  if (!entry || entry.status !== 'conflict') return 'unchanged';

  let cloud: CharacterRecord;
  try {
    cloud = await fetchCharacterRemote(characterId);
  } catch {
    return 'unchanged';
  }

  if (!isSameDeviceSync(cloud)) return 'real_conflict';

  const sections = diffCharacterRecords(entry.record, cloud);
  if (sections.length > 0) return 'real_conflict';

  markLocalSynced(characterId, cloud);
  return 'recovered';
}
