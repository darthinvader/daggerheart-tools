import type { CharacterRecord } from '@/lib/api/characters';

import { isSameDeviceSync } from './device-id';
import { CharacterSyncConflictError } from './types';

export type CharacterRevisionPush = (
  characterId: string,
  payload: Partial<CharacterRecord>,
  expectedRevision: number
) => Promise<CharacterRecord>;

/**
 * Optimistic update with one same-device revision refresh retry.
 * Avoids false conflicts when this browser's revision cache lags the cloud.
 */
export async function pushWithSameDeviceRevisionRetry(
  characterId: string,
  payload: Partial<CharacterRecord>,
  expectedRevision: number,
  fetchServer: () => Promise<CharacterRecord>,
  push: CharacterRevisionPush
): Promise<CharacterRecord> {
  try {
    return await push(characterId, payload, expectedRevision);
  } catch (error) {
    if (!(error instanceof CharacterSyncConflictError)) {
      throw error;
    }

    let server: CharacterRecord;
    try {
      server = await fetchServer();
    } catch {
      throw error;
    }

    if (!isSameDeviceSync(server)) {
      throw error;
    }

    return push(
      characterId,
      payload,
      server.clientRevision ?? error.serverRevision
    );
  }
}

/** Strip sync-only fields before pushing character payload to Supabase. */
export function characterPayloadForPush(
  record: CharacterRecord
): Partial<CharacterRecord> {
  const { clientRevision: _r, syncMetadata: _m, ...payload } = record;
  return payload;
}
