import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createDefaultCharacter } from '@/lib/api/defaults';
import {
  diffCharacterRecords,
  mergeCharacterWithSectionPicks,
} from '@/lib/local-characters/conflict-diff';
import { tickHlc } from '@/lib/local-characters/hlc';
import {
  getLocalEntry,
  markLocalConflict,
  putLocalCharacter,
  stageLocalConflict,
} from '@/lib/local-characters/storage';
import { browserStorage } from '@/lib/ssr-safe';

import { installMockBrowserStorage } from './helpers/mock-browser-storage';

vi.mock('@/lib/api/characters', () => ({
  fetchCharacterRemote: vi.fn(),
  updateCharacterWithRevision: vi.fn(),
  createCharacter: vi.fn(),
}));

import {
  fetchCharacterRemote,
  updateCharacterWithRevision,
} from '@/lib/api/characters';
import * as connectivity from '@/lib/connectivity';
import {
  resolveConflictKeepLocal,
  resolveConflictUseCloud,
  resolveConflictWithSectionPicks,
  syncAllPendingCharacters,
  syncLocalCharacter,
} from '@/lib/local-characters/sync';

installMockBrowserStorage();

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(connectivity, 'getBackendMode').mockReturnValue('online');
  vi.spyOn(connectivity, 'isLocalOnlyMode').mockReturnValue(false);
});

describe('hybrid logical clock', () => {
  it('orders events on the same wall time', () => {
    const now = 5_000_000;
    vi.spyOn(Date, 'now').mockReturnValue(now);
    const first = tickHlc(null);
    const second = tickHlc(first);
    expect(second.wallTime).toBe(now);
    expect(second.logical).toBe(1);
  });

  it('uses max wall time when clock lags', () => {
    const past = { wallTime: 1000, logical: 0, deviceId: 'a' };
    const next = tickHlc(past);
    expect(next.wallTime).toBeGreaterThanOrEqual(1000);
  });
});

describe('conflict diff', () => {
  it('detects identity changes only', () => {
    const local = createDefaultCharacter('c1');
    const cloud = createDefaultCharacter('c1');
    local.identity = { ...local.identity, name: 'Local Hero' };
    cloud.identity = { ...cloud.identity, name: 'Cloud Hero' };

    const sections = diffCharacterRecords(local, cloud);
    expect(sections.some(s => s.id === 'identity')).toBe(true);
    expect(sections.find(s => s.id === 'identity')?.localSummary).toContain(
      'Local Hero'
    );
  });

  it('merges per-section picks', () => {
    const local = createDefaultCharacter('c2');
    const cloud = createDefaultCharacter('c2');
    local.identity = { ...local.identity, name: 'Local' };
    cloud.identity = { ...cloud.identity, name: 'Cloud' };
    local.progression.currentLevel = 3;
    cloud.progression.currentLevel = 2;

    const merged = mergeCharacterWithSectionPicks(local, cloud, {
      identity: 'local',
      progression: 'cloud',
    });

    expect(merged.identity.name).toBe('Local');
    expect(merged.progression.currentLevel).toBe(2);
  });
});

describe('syncLocalCharacter', () => {
  it('syncs when server revision matches base', async () => {
    const record = createDefaultCharacter('sync-1');
    putLocalCharacter(record, { baseRevision: 2, status: 'pending' });
    vi.mocked(fetchCharacterRemote).mockResolvedValue({
      ...record,
      clientRevision: 2,
    });
    vi.mocked(updateCharacterWithRevision).mockResolvedValue({
      ...record,
      clientRevision: 3,
      identity: { ...record.identity, name: 'Synced' },
    });

    const result = await syncLocalCharacter('sync-1');
    expect(result.outcome).toBe('synced');
    expect(getLocalEntry('sync-1')?.status).toBe('synced');
  });

  it('marks conflict when another device advanced server revision', async () => {
    const record = createDefaultCharacter('sync-2');
    putLocalCharacter(record, { baseRevision: 1, status: 'pending' });
    vi.mocked(fetchCharacterRemote).mockResolvedValue({
      ...record,
      clientRevision: 4,
      syncMetadata: {
        hlc: { wallTime: 1, logical: 0, deviceId: 'other-device' },
      },
    });

    const result = await syncLocalCharacter('sync-2');
    expect(result.outcome).toBe('conflict');
    expect(getLocalEntry('sync-2')?.status).toBe('conflict');
    expect(updateCharacterWithRevision).not.toHaveBeenCalled();
  });

  it('auto-pushes when same device advanced server revision', async () => {
    browserStorage.setItem('dht-device-id', 'same-browser');
    const record = createDefaultCharacter('sync-2b');
    putLocalCharacter(record, { baseRevision: 1, status: 'pending' });
    vi.mocked(fetchCharacterRemote).mockResolvedValue({
      ...record,
      clientRevision: 4,
      syncMetadata: {
        hlc: { wallTime: 1, logical: 0, deviceId: 'same-browser' },
      },
    });
    vi.mocked(updateCharacterWithRevision).mockResolvedValue({
      ...record,
      clientRevision: 5,
    });

    const result = await syncLocalCharacter('sync-2b');
    expect(result.outcome).toBe('synced');
    expect(updateCharacterWithRevision).toHaveBeenCalledWith(
      'sync-2b',
      expect.any(Object),
      4
    );
  });

  it('does not create duplicate when remote fetch fails transiently', async () => {
    const record = createDefaultCharacter('sync-3');
    putLocalCharacter(record, { baseRevision: 1, status: 'pending' });
    vi.mocked(fetchCharacterRemote).mockRejectedValue(
      new TypeError('Failed to fetch')
    );

    const result = await syncLocalCharacter('sync-3');
    expect(result.outcome).toBe('error');
    expect(result.message).toBe('Still offline');
  });
});

describe('stageLocalConflict', () => {
  it('creates conflict entry when none existed', () => {
    const cloud = createDefaultCharacter('new-conflict');
    cloud.identity = { ...cloud.identity, name: 'Cloud' };
    stageLocalConflict(
      'new-conflict',
      2,
      { identity: { ...cloud.identity, name: 'Local edit' } },
      cloud
    );
    expect(getLocalEntry('new-conflict')?.status).toBe('conflict');
    expect(getLocalEntry('new-conflict')?.record.identity.name).toBe(
      'Local edit'
    );
  });
});

describe('conflict resolution', () => {
  it('keep local overwrites with current server revision', async () => {
    const record = createDefaultCharacter('conflict-1');
    const localRecord = {
      ...record,
      identity: { ...record.identity, name: 'Local Wins' },
    };
    putLocalCharacter(localRecord, { baseRevision: 4, status: 'pending' });
    markLocalConflict('conflict-1', 5);

    vi.mocked(fetchCharacterRemote).mockResolvedValue({
      ...record,
      clientRevision: 5,
    });
    vi.mocked(updateCharacterWithRevision).mockResolvedValue({
      ...record,
      clientRevision: 6,
    });

    await resolveConflictKeepLocal('conflict-1');
    expect(updateCharacterWithRevision).toHaveBeenCalledWith(
      'conflict-1',
      expect.any(Object),
      5
    );
    expect(getLocalEntry('conflict-1')?.status).toBe('synced');
  });

  it('use cloud drops conflict branch', async () => {
    const record = createDefaultCharacter('conflict-2');
    putLocalCharacter(record, { status: 'conflict', baseRevision: 3 });
    vi.mocked(fetchCharacterRemote).mockResolvedValue({
      ...record,
      clientRevision: 3,
      identity: { ...record.identity, name: 'Cloud Wins' },
    });

    const cloud = await resolveConflictUseCloud('conflict-2');
    expect(cloud.identity.name).toBe('Cloud Wins');
    expect(getLocalEntry('conflict-2')?.status).toBe('synced');
  });

  it('section merge pushes merged payload at cloud revision', async () => {
    const record = createDefaultCharacter('conflict-3');
    const local = {
      ...record,
      identity: { ...record.identity, name: 'Local Name' },
    };
    const cloud = {
      ...record,
      identity: { ...record.identity, name: 'Cloud Name' },
      progression: { ...record.progression, currentLevel: 5 },
      clientRevision: 8,
    };
    putLocalCharacter(local, { status: 'conflict', baseRevision: 8 });

    vi.mocked(fetchCharacterRemote).mockResolvedValue(cloud);
    vi.mocked(updateCharacterWithRevision).mockResolvedValue({
      ...cloud,
      identity: local.identity,
      clientRevision: 9,
    });

    const merged = await resolveConflictWithSectionPicks('conflict-3', {
      identity: 'local',
      progression: 'cloud',
    });

    expect(merged.identity.name).toBe('Local Name');
    expect(merged.progression.currentLevel).toBe(5);
    expect(updateCharacterWithRevision).toHaveBeenCalledWith(
      'conflict-3',
      expect.objectContaining({
        identity: expect.objectContaining({ name: 'Local Name' }),
        progression: expect.objectContaining({ currentLevel: 5 }),
      }),
      8
    );
    expect(getLocalEntry('conflict-3')?.status).toBe('synced');
  });
});

describe('syncAllPendingCharacters batch', () => {
  it('reports mixed outcomes for a multi-character queue', async () => {
    const ok = createDefaultCharacter('batch-ok');
    const conflict = createDefaultCharacter('batch-conflict');
    putLocalCharacter(ok, { baseRevision: 1, status: 'pending' });
    putLocalCharacter(conflict, { baseRevision: 1, status: 'pending' });

    vi.mocked(fetchCharacterRemote).mockImplementation(async id => {
      if (id === 'batch-ok') {
        return { ...ok, clientRevision: 1 };
      }
      return {
        ...conflict,
        clientRevision: 9,
        syncMetadata: {
          hlc: { wallTime: 1, logical: 0, deviceId: 'other-device' },
        },
      };
    });
    vi.mocked(updateCharacterWithRevision).mockResolvedValue({
      ...ok,
      clientRevision: 2,
    });

    const batch = await syncAllPendingCharacters();
    expect(batch.results).toHaveLength(2);
    expect(batch.synced).toBe(1);
    expect(batch.conflicts).toBe(1);
    expect(getLocalEntry('batch-ok')?.status).toBe('synced');
    expect(getLocalEntry('batch-conflict')?.status).toBe('conflict');
  });
});
