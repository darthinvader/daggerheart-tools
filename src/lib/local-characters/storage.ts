import type { CharacterRecord } from '@/lib/api/characters';
import { browserStorage } from '@/lib/ssr-safe';
import { deepMerge } from '@/lib/utils/deep-merge';

import {
  isLocalEntryVisibleToActiveUser,
  stampRecordUserId,
} from './active-user';
import { getDeviceLabel } from './device-id';
import { tickHlc } from './hlc';
import type {
  CharacterSyncSummary,
  LocalCharacterEntry,
  LocalSyncStatus,
} from './types';

const STORAGE_KEY = 'dht-local-characters:v2';
const LEGACY_KEY = 'dht-local-characters:v1';

const LOCAL_CHARACTERS_EVENT = 'dht-local-characters';

type LocalCharactersEventDetail =
  | { kind: 'sync-changed' }
  | ({ kind: 'remote-update' } & CharacterRemoteUpdateDetail);

export interface CharacterRemoteUpdateDetail {
  characterId: string;
  record: CharacterRecord;
}

interface LocalCharacterStore {
  version: 2;
  entries: Record<string, LocalCharacterEntry>;
}

let cachedStore: LocalCharacterStore | null = null;

if (typeof window !== 'undefined') {
  window.addEventListener('storage', event => {
    if (event.key === STORAGE_KEY) cachedStore = null;
  });
}

function isCharacterRecord(value: unknown): value is CharacterRecord {
  return (
    !!value &&
    typeof value === 'object' &&
    typeof (value as CharacterRecord).id === 'string'
  );
}

function emptyStore(): LocalCharacterStore {
  return { version: 2, entries: {} };
}

function migrateLegacyStore(): LocalCharacterStore {
  try {
    const raw = browserStorage.getItem(LEGACY_KEY);
    if (!raw) return emptyStore();
    const parsed = JSON.parse(raw) as {
      version: number;
      characters?: Record<string, CharacterRecord>;
    };
    if (parsed?.version !== 1 || !parsed.characters) return emptyStore();
    const entries: Record<string, LocalCharacterEntry> = {};
    const now = new Date().toISOString();
    for (const [id, record] of Object.entries(parsed.characters)) {
      if (!isCharacterRecord(record)) continue;
      entries[id] = {
        record,
        baseRevision: record.clientRevision ?? 0,
        status: 'pending',
        lastEditedAt: record.updatedAt ?? now,
      };
    }
    browserStorage.removeItem(LEGACY_KEY);
    return { version: 2, entries };
  } catch {
    return emptyStore();
  }
}

function readStoreFromDisk(): LocalCharacterStore {
  try {
    const raw = browserStorage.getItem(STORAGE_KEY);
    if (!raw) return migrateLegacyStore();
    const parsed = JSON.parse(raw) as LocalCharacterStore;
    if (parsed?.version !== 2 || typeof parsed.entries !== 'object') {
      return emptyStore();
    }
    return parsed;
  } catch {
    return emptyStore();
  }
}

function loadStore(): LocalCharacterStore {
  if (!cachedStore) {
    cachedStore = readStoreFromDisk();
  }
  return cachedStore;
}

function notifySyncChanged(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent<LocalCharactersEventDetail>(LOCAL_CHARACTERS_EVENT, {
      detail: { kind: 'sync-changed' },
    })
  );
}

/** Subscribe to local sync store changes (single listener pattern for hooks). */
export function subscribeSyncChanged(listener: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = (event: Event) => {
    const detail = (event as CustomEvent<LocalCharactersEventDetail>).detail;
    if (detail?.kind === 'sync-changed') listener();
  };
  listener();
  window.addEventListener(LOCAL_CHARACTERS_EVENT, handler);
  return () => window.removeEventListener(LOCAL_CHARACTERS_EVENT, handler);
}

export function subscribeCharacterRemoteUpdate(
  listener: (detail: CharacterRemoteUpdateDetail) => void
): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = (event: Event) => {
    const detail = (event as CustomEvent<LocalCharactersEventDetail>).detail;
    if (detail?.kind === 'remote-update') {
      listener({
        characterId: detail.characterId,
        record: detail.record,
      });
    }
  };
  window.addEventListener(LOCAL_CHARACTERS_EVENT, handler);
  return () => window.removeEventListener(LOCAL_CHARACTERS_EVENT, handler);
}

function saveStore(store: LocalCharacterStore): void {
  cachedStore = store;
  browserStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  notifySyncChanged();
}

function touchEntry(
  record: CharacterRecord,
  entry: Partial<LocalCharacterEntry> & {
    status: LocalSyncStatus;
    advanceHlc?: boolean;
  }
): LocalCharacterEntry {
  const now = new Date().toISOString();
  const advanceHlc = entry.advanceHlc ?? true;
  const lastEditedHlc = advanceHlc
    ? tickHlc(entry.lastEditedHlc ?? null)
    : entry.lastEditedHlc;
  return {
    record: { ...record, updatedAt: now },
    baseRevision: entry.baseRevision ?? record.clientRevision ?? 0,
    status: entry.status,
    lastEditedAt: now,
    lastEditedHlc,
    deviceLabel: entry.deviceLabel ?? getDeviceLabel(),
  };
}

function visibleEntries(store: LocalCharacterStore): LocalCharacterEntry[] {
  return Object.values(store.entries).filter(isLocalEntryVisibleToActiveUser);
}

export function listLocalEntries(): LocalCharacterEntry[] {
  const store = loadStore();
  return visibleEntries(store).sort((a, b) =>
    b.lastEditedAt.localeCompare(a.lastEditedAt)
  );
}

export function getLocalEntry(id: string): LocalCharacterEntry | null {
  const entry = loadStore().entries[id] ?? null;
  if (!entry || !isLocalEntryVisibleToActiveUser(entry)) return null;
  return entry;
}

/** All entries regardless of active user — tests and account isolation audits. */
export function listAllLocalEntriesRaw(): LocalCharacterEntry[] {
  return Object.values(loadStore().entries);
}

/** Cache a server snapshot after a successful online load/save. */
export function cacheSyncedCharacter(record: CharacterRecord): void {
  const store = loadStore();
  const existing = store.entries[record.id];
  if (existing?.status === 'conflict' || existing?.status === 'pending') {
    return;
  }
  if (existing && !isLocalEntryVisibleToActiveUser(existing)) {
    return;
  }
  store.entries[record.id] = touchEntry(record, {
    baseRevision: record.clientRevision ?? 0,
    status: 'synced',
    advanceHlc: false,
  });
  saveStore(store);
}

export function stageLocalConflict(
  id: string,
  serverRevision: number,
  updates: Partial<CharacterRecord>,
  baseRecord?: CharacterRecord
): void {
  const store = loadStore();
  const existing = store.entries[id];
  assertEntryAccessible(existing, id);
  const base = existing?.record ?? baseRecord;
  if (!base) return;

  const merged = deepMerge(
    base as Record<string, unknown>,
    updates as Record<string, unknown>
  ) as CharacterRecord;
  merged.id = id;

  store.entries[id] = touchEntry(merged, {
    baseRevision: serverRevision,
    status: 'conflict',
    lastEditedHlc: existing?.lastEditedHlc,
    deviceLabel: existing?.deviceLabel,
  });
  saveStore(store);
}

function assertEntryAccessible(
  entry: LocalCharacterEntry | undefined,
  id: string
): void {
  if (entry && !isLocalEntryVisibleToActiveUser(entry)) {
    throw new Error(
      `Local character ${id} belongs to another account on this device`
    );
  }
}

/** Offline or failed-remote write — marks pending for later sync. */
export function putLocalCharacter(
  character: CharacterRecord,
  options?: { baseRevision?: number; status?: LocalSyncStatus }
): CharacterRecord {
  const store = loadStore();
  const existing = store.entries[character.id];
  assertEntryAccessible(existing, character.id);
  const now = new Date().toISOString();
  const stamped = stampRecordUserId(character);
  const record: CharacterRecord = {
    ...stamped,
    updatedAt: now,
    createdAt: stamped.createdAt ?? now,
  };
  store.entries[character.id] = touchEntry(record, {
    baseRevision:
      options?.baseRevision ??
      existing?.baseRevision ??
      character.clientRevision ??
      0,
    status: options?.status ?? 'pending',
    lastEditedHlc: existing?.lastEditedHlc,
    deviceLabel: existing?.deviceLabel,
  });
  saveStore(store);
  return store.entries[character.id].record;
}

export function patchLocalCharacter(
  id: string,
  updates: Partial<CharacterRecord>,
  options?: {
    markPending?: boolean;
    status?: LocalSyncStatus;
    baseRevision?: number;
  }
): CharacterRecord {
  const store = loadStore();
  const existing = store.entries[id];
  assertEntryAccessible(existing, id);
  const base = existing?.record ?? ({ id } as CharacterRecord);
  const merged = deepMerge(
    base as Record<string, unknown>,
    updates as Record<string, unknown>
  ) as CharacterRecord;
  merged.id = id;
  const stamped = stampRecordUserId(merged);
  const markPending = options?.markPending ?? true;
  const status =
    options?.status ??
    (markPending ? 'pending' : (existing?.status ?? 'pending'));
  store.entries[id] = touchEntry(stamped, {
    baseRevision:
      options?.baseRevision ??
      existing?.baseRevision ??
      stamped.clientRevision ??
      0,
    status,
    lastEditedHlc: existing?.lastEditedHlc,
    deviceLabel: existing?.deviceLabel,
  });
  saveStore(store);
  return store.entries[id].record;
}

export function markLocalConflict(id: string, serverRevision: number): void {
  const store = loadStore();
  const entry = store.entries[id];
  if (!entry) return;
  assertEntryAccessible(entry, id);
  entry.status = 'conflict';
  entry.baseRevision = serverRevision;
  saveStore(store);
}

export function markLocalSynced(id: string, record: CharacterRecord): void {
  const store = loadStore();
  store.entries[id] = touchEntry(record, {
    baseRevision: record.clientRevision ?? 0,
    status: 'synced',
    advanceHlc: false,
  });
  saveStore(store);
}

export function removeLocalEntry(id: string): void {
  const store = loadStore();
  delete store.entries[id];
  saveStore(store);
}

export function deleteLocalCharacter(id: string): void {
  patchLocalCharacter(id, { deletedAt: new Date().toISOString() });
}

export function restoreLocalCharacter(id: string): void {
  patchLocalCharacter(id, { deletedAt: null });
}

export function emptyLocalRecyclingBin(): void {
  const store = loadStore();
  for (const [id, entry] of Object.entries(store.entries)) {
    if (entry.record.deletedAt) delete store.entries[id];
  }
  saveStore(store);
}

/** Entries needing user attention or sync flush. */
export function listSyncQueue(): LocalCharacterEntry[] {
  return listLocalEntries().filter(
    e => e.status === 'pending' || e.status === 'conflict'
  );
}

export function summarizeSyncQueue(): CharacterSyncSummary {
  const queue = listSyncQueue();
  let pending = 0;
  let conflicts = 0;
  for (const entry of queue) {
    if (entry.status === 'pending') pending++;
    else if (entry.status === 'conflict') conflicts++;
  }
  return { pending, conflicts, total: queue.length };
}

export function dispatchCharacterRemoteUpdate(
  detail: CharacterRemoteUpdateDetail
): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent<LocalCharactersEventDetail>(LOCAL_CHARACTERS_EVENT, {
      detail: { kind: 'remote-update', ...detail },
    })
  );
}

/** Clear in-memory cache — for tests only. */
export function invalidateLocalCharacterStoreCache(): void {
  cachedStore = null;
}
