import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createDefaultCharacter } from '@/lib/api/defaults';
import * as connectivity from '@/lib/connectivity';
import {
  resetActiveLocalUserId,
  setActiveLocalUserId,
} from '@/lib/local-characters/active-user';
import {
  cacheSyncedCharacter,
  dispatchCharacterRemoteUpdate,
  getLocalEntry,
  listAllLocalEntriesRaw,
  listLocalEntries,
  listSyncQueue,
  markLocalConflict,
  patchLocalCharacter,
  putLocalCharacter,
  subscribeCharacterRemoteUpdate,
  subscribeSyncChanged,
  summarizeSyncQueue,
} from '@/lib/local-characters/storage';
import {
  syncAllPendingCharacters,
  syncLocalCharacter,
} from '@/lib/local-characters/sync';
import { browserStorage } from '@/lib/ssr-safe';

import { installMockBrowserStorage } from './helpers/mock-browser-storage';

vi.mock('@/lib/api/characters', () => ({
  fetchCharacterRemote: vi.fn(),
  updateCharacterWithRevision: vi.fn(),
  createCharacter: vi.fn(),
}));

import {
  createCharacter,
  fetchCharacterRemote,
  updateCharacterWithRevision,
} from '@/lib/api/characters';

installMockBrowserStorage();

const USER_A = 'user-alice-111';
const USER_B = 'user-bob-222';

function characterForUser(id: string, userId: string | null) {
  return { ...createDefaultCharacter(id), userId };
}

beforeEach(() => {
  vi.clearAllMocks();
  resetActiveLocalUserId();
  vi.spyOn(connectivity, 'getBackendMode').mockReturnValue('online');
  vi.spyOn(connectivity, 'isLocalOnlyMode').mockReturnValue(false);
});

describe('multi-account local storage isolation', () => {
  it('hides another user pending characters after account switch', () => {
    setActiveLocalUserId(USER_A);
    putLocalCharacter(characterForUser('char-a', USER_A));

    setActiveLocalUserId(USER_B);
    expect(listLocalEntries()).toHaveLength(0);
    expect(getLocalEntry('char-a')).toBeNull();
    expect(listAllLocalEntriesRaw()).toHaveLength(1);
  });

  it('restores user A queue after switching back from user B', () => {
    setActiveLocalUserId(USER_A);
    putLocalCharacter(characterForUser('char-a', USER_A), {
      status: 'pending',
    });

    setActiveLocalUserId(USER_B);
    putLocalCharacter(characterForUser('char-b', USER_B), {
      status: 'pending',
    });

    setActiveLocalUserId(USER_A);
    expect(listLocalEntries()).toHaveLength(1);
    expect(getLocalEntry('char-a')?.status).toBe('pending');
    expect(getLocalEntry('char-b')).toBeNull();
  });

  it('stamps userId on offline writes for the active account', () => {
    setActiveLocalUserId(USER_A);
    putLocalCharacter(createDefaultCharacter('stamped'));
    expect(getLocalEntry('stamped')?.record.userId).toBe(USER_A);
  });

  it('blocks patching another account character on a shared device', () => {
    setActiveLocalUserId(USER_A);
    putLocalCharacter(characterForUser('shared-id', USER_A));

    setActiveLocalUserId(USER_B);
    expect(() =>
      patchLocalCharacter('shared-id', {
        identity: { name: 'Hijack' } as never,
      })
    ).toThrow(/another account/);
  });

  it('summarizeSyncQueue counts only the active account', () => {
    setActiveLocalUserId(USER_A);
    putLocalCharacter(characterForUser('a1', USER_A), { status: 'pending' });
    putLocalCharacter(characterForUser('a2', USER_A), { status: 'conflict' });

    setActiveLocalUserId(USER_B);
    putLocalCharacter(characterForUser('b1', USER_B), { status: 'pending' });

    expect(summarizeSyncQueue()).toEqual({
      pending: 1,
      conflicts: 0,
      total: 1,
    });

    setActiveLocalUserId(USER_A);
    expect(summarizeSyncQueue()).toEqual({
      pending: 1,
      conflicts: 1,
      total: 2,
    });
  });
});

describe('offline → online flush (shared device scenarios)', () => {
  it('syncAllPendingCharacters only pushes the signed-in user queue', async () => {
    setActiveLocalUserId(USER_A);
    const recordA = characterForUser('flush-a', USER_A);
    putLocalCharacter(recordA, { baseRevision: 1, status: 'pending' });

    setActiveLocalUserId(USER_B);
    const recordB = characterForUser('flush-b', USER_B);
    putLocalCharacter(recordB, { baseRevision: 2, status: 'pending' });

    vi.mocked(fetchCharacterRemote).mockImplementation(async id => {
      const base =
        id === 'flush-b'
          ? { ...recordB, clientRevision: 2 }
          : { ...recordA, clientRevision: 1 };
      return base;
    });
    vi.mocked(updateCharacterWithRevision).mockImplementation(
      async (id, record, revision) => ({
        ...(id === 'flush-b' ? recordB : recordA),
        ...record,
        clientRevision: revision + 1,
      })
    );

    const batch = await syncAllPendingCharacters();

    expect(batch.synced).toBe(1);
    expect(batch.results).toHaveLength(1);
    expect(batch.results[0]?.characterId).toBe('flush-b');
    expect(fetchCharacterRemote).not.toHaveBeenCalledWith('flush-a');
    expect(getLocalEntry('flush-b')?.status).toBe('synced');

    setActiveLocalUserId(USER_A);
    expect(getLocalEntry('flush-a')?.status).toBe('pending');
  });

  it('refuses to sync another account character even if id is known', async () => {
    setActiveLocalUserId(USER_A);
    putLocalCharacter(characterForUser('foreign', USER_A), {
      baseRevision: 1,
      status: 'pending',
    });

    setActiveLocalUserId(USER_B);
    const result = await syncLocalCharacter('foreign');
    expect(result.outcome).toBe('error');
    expect(result.message).toMatch(/another account/);

    setActiveLocalUserId(USER_A);
    expect(getLocalEntry('foreign')?.status).toBe('pending');
  });

  it('player A offline edits survive B login and sync when A returns online', async () => {
    setActiveLocalUserId(USER_A);
    const record = characterForUser('saga-a', USER_A);
    record.identity = { ...record.identity, name: 'Offline Edit' };
    putLocalCharacter(record, { baseRevision: 3, status: 'pending' });

    setActiveLocalUserId(USER_B);
    expect(listSyncQueue()).toHaveLength(0);

    setActiveLocalUserId(USER_A);
    expect(getLocalEntry('saga-a')?.record.identity.name).toBe('Offline Edit');

    vi.mocked(fetchCharacterRemote).mockResolvedValue({
      ...record,
      clientRevision: 3,
      identity: { ...record.identity, name: 'Cloud' },
    });
    vi.mocked(updateCharacterWithRevision).mockResolvedValue({
      ...record,
      clientRevision: 4,
    });

    const result = await syncLocalCharacter('saga-a');
    expect(result.outcome).toBe('synced');
    expect(getLocalEntry('saga-a')?.status).toBe('synced');
    expect(updateCharacterWithRevision).toHaveBeenCalledWith(
      'saga-a',
      expect.objectContaining({
        identity: expect.objectContaining({ name: 'Offline Edit' }),
      }),
      3
    );
  });

  it('skips flush while backend is local-only', async () => {
    setActiveLocalUserId(USER_A);
    putLocalCharacter(characterForUser('offline-only', USER_A), {
      status: 'pending',
    });
    vi.mocked(connectivity.isLocalOnlyMode).mockReturnValue(true);

    const batch = await syncAllPendingCharacters();
    expect(batch.results).toHaveLength(0);
    expect(fetchCharacterRemote).not.toHaveBeenCalled();
  });
});

describe('sync queue and conflict scoping', () => {
  it('excludes conflict entries from auto flush batch', async () => {
    setActiveLocalUserId(USER_A);
    putLocalCharacter(characterForUser('pending-one', USER_A), {
      baseRevision: 1,
      status: 'pending',
    });
    putLocalCharacter(characterForUser('conflict-one', USER_A), {
      baseRevision: 1,
      status: 'conflict',
    });

    vi.mocked(fetchCharacterRemote).mockResolvedValue({
      ...characterForUser('pending-one', USER_A),
      clientRevision: 1,
    });
    vi.mocked(updateCharacterWithRevision).mockResolvedValue({
      ...characterForUser('pending-one', USER_A),
      clientRevision: 2,
    });

    const batch = await syncAllPendingCharacters();
    expect(batch.synced).toBe(1);
    expect(batch.conflicts).toBe(0);
    expect(fetchCharacterRemote).toHaveBeenCalledTimes(1);
    expect(getLocalEntry('conflict-one')?.status).toBe('conflict');
  });

  it('creates on server when remote row is missing during flush', async () => {
    setActiveLocalUserId(USER_A);
    const record = characterForUser('new-offline', USER_A);
    putLocalCharacter(record, { baseRevision: 0, status: 'pending' });

    vi.mocked(fetchCharacterRemote).mockRejectedValue(
      Object.assign(new Error('not found'), { code: 'PGRST116' })
    );
    vi.mocked(createCharacter).mockResolvedValue({
      ...record,
      clientRevision: 1,
    });

    const result = await syncLocalCharacter('new-offline');
    expect(result.outcome).toBe('synced');
    expect(createCharacter).toHaveBeenCalledOnce();
  });

  it('flushes pending copy when same device advanced server revision', async () => {
    setActiveLocalUserId(USER_A);
    browserStorage.setItem('dht-device-id', 'shared-browser-id');
    const record = characterForUser('same-device-skew', USER_A);
    record.identity = { ...record.identity, name: 'Offline tweak' };
    putLocalCharacter(record, { baseRevision: 2, status: 'pending' });

    vi.mocked(fetchCharacterRemote).mockResolvedValue({
      ...record,
      clientRevision: 5,
      identity: { ...record.identity, name: 'Cloud interim' },
      syncMetadata: {
        hlc: { wallTime: 1, logical: 0, deviceId: 'shared-browser-id' },
      },
    });
    vi.mocked(updateCharacterWithRevision).mockResolvedValue({
      ...record,
      clientRevision: 6,
    });

    const result = await syncLocalCharacter('same-device-skew');
    expect(result.outcome).toBe('synced');
    expect(updateCharacterWithRevision).toHaveBeenCalledWith(
      'same-device-skew',
      expect.objectContaining({
        identity: expect.objectContaining({ name: 'Offline tweak' }),
      }),
      5
    );
    expect(getLocalEntry('same-device-skew')?.status).toBe('synced');
  });

  it('marks conflict when another device advanced server revision during offline edit', async () => {
    setActiveLocalUserId(USER_A);
    browserStorage.setItem('dht-device-id', 'my-laptop');
    const record = characterForUser('other-device-skew', USER_A);
    putLocalCharacter(record, { baseRevision: 2, status: 'pending' });

    vi.mocked(fetchCharacterRemote).mockResolvedValue({
      ...record,
      clientRevision: 5,
      syncMetadata: {
        hlc: { wallTime: 1, logical: 0, deviceId: 'phone-xyz' },
      },
    });

    const result = await syncLocalCharacter('other-device-skew');
    expect(result.outcome).toBe('conflict');
    expect(updateCharacterWithRevision).not.toHaveBeenCalled();
    expect(getLocalEntry('other-device-skew')?.status).toBe('conflict');
  });
});

describe('local character event bus', () => {
  it('notifies sync-changed subscribers immediately and on writes', () => {
    const listener = vi.fn();
    const unsubscribe = subscribeSyncChanged(listener);
    expect(listener).toHaveBeenCalledTimes(1);

    setActiveLocalUserId(USER_A);
    putLocalCharacter(characterForUser('evt-1', USER_A));
    expect(listener).toHaveBeenCalledTimes(2);
    unsubscribe();
  });

  it('delivers remote-update payloads to subscribers', () => {
    const listener = vi.fn();
    const unsubscribe = subscribeCharacterRemoteUpdate(listener);
    const record = characterForUser('evt-2', USER_A);

    dispatchCharacterRemoteUpdate({ characterId: 'evt-2', record });
    expect(listener).toHaveBeenCalledWith({
      characterId: 'evt-2',
      record,
    });
    unsubscribe();
  });

  it('does not apply remote cache while another user owns the pending entry', () => {
    setActiveLocalUserId(USER_A);
    putLocalCharacter(characterForUser('evt-3', USER_A), { status: 'pending' });

    setActiveLocalUserId(USER_B);
    cacheSyncedCharacter({
      ...characterForUser('evt-3', USER_A),
      identity: { ...createDefaultCharacter('evt-3').identity, name: 'Cloud' },
    });

    setActiveLocalUserId(USER_A);
    expect(getLocalEntry('evt-3')?.record.identity.name).not.toBe('Cloud');
  });

  it('preserves conflict status when a cloud snapshot arrives', () => {
    setActiveLocalUserId(USER_A);
    putLocalCharacter(characterForUser('evt-4', USER_A), { status: 'synced' });
    markLocalConflict('evt-4', 1);

    resetActiveLocalUserId();
    cacheSyncedCharacter({
      ...characterForUser('evt-4', USER_A),
      identity: { ...createDefaultCharacter('evt-4').identity, name: 'Cloud' },
    });

    setActiveLocalUserId(USER_A);
    expect(getLocalEntry('evt-4')?.status).toBe('conflict');
    expect(getLocalEntry('evt-4')?.record.identity.name).not.toBe('Cloud');
  });
});

describe('signed-out visibility', () => {
  it('shows only unattributed drafts when signed out', () => {
    setActiveLocalUserId(USER_A);
    putLocalCharacter(characterForUser('owned', USER_A));

    resetActiveLocalUserId();
    putLocalCharacter(createDefaultCharacter('anonymous'));

    expect(listLocalEntries()).toHaveLength(1);
    expect(getLocalEntry('anonymous')).not.toBeNull();
    expect(getLocalEntry('owned')).toBeNull();
  });
});
