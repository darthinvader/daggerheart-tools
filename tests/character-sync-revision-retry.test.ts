import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createDefaultCharacter } from '@/lib/api/defaults';
import {
  getLocalEntry,
  markLocalConflict,
  putLocalCharacter,
} from '@/lib/local-characters/storage';
import { recoverPhantomSyncConflict } from '@/lib/local-characters/sync';
import { browserStorage } from '@/lib/ssr-safe';

import { installMockBrowserStorage } from './helpers/mock-browser-storage';

vi.mock('@/lib/api/characters', () => ({
  fetchCharacterRemote: vi.fn(),
  updateCharacterWithRevision: vi.fn(),
  createCharacter: vi.fn(),
}));

import { fetchCharacterRemote } from '@/lib/api/characters';

installMockBrowserStorage();

const DEVICE_ID = 'device-test-abc';

beforeEach(() => {
  vi.clearAllMocks();
  browserStorage.setItem('dht-device-id', DEVICE_ID);
});

describe('recoverPhantomSyncConflict', () => {
  it('clears conflict when local and cloud content match on same device', async () => {
    const record = createDefaultCharacter('phantom-1');
    putLocalCharacter(record, { baseRevision: 3, status: 'conflict' });
    markLocalConflict('phantom-1', 5);

    vi.mocked(fetchCharacterRemote).mockResolvedValue({
      ...record,
      clientRevision: 5,
      syncMetadata: {
        hlc: { wallTime: 1, logical: 0, deviceId: DEVICE_ID },
        deviceLabel: 'Linux',
      },
    });

    const result = await recoverPhantomSyncConflict('phantom-1');
    expect(result).toBe('recovered');
    expect(getLocalEntry('phantom-1')?.status).toBe('synced');
  });

  it('keeps conflict when section data differs', async () => {
    const local = createDefaultCharacter('phantom-2');
    local.identity = { ...local.identity, name: 'Local Name' };
    putLocalCharacter(local, { baseRevision: 1, status: 'conflict' });

    const cloud = createDefaultCharacter('phantom-2');
    cloud.identity = { ...cloud.identity, name: 'Cloud Name' };
    vi.mocked(fetchCharacterRemote).mockResolvedValue({
      ...cloud,
      clientRevision: 2,
      syncMetadata: {
        hlc: { wallTime: 1, logical: 0, deviceId: DEVICE_ID },
      },
    });

    const result = await recoverPhantomSyncConflict('phantom-2');
    expect(result).toBe('real_conflict');
    expect(getLocalEntry('phantom-2')?.status).toBe('conflict');
  });

  it('detects quickView layout differences', async () => {
    const local = createDefaultCharacter('phantom-3');
    local.quickView = { gridPanelFusion: true };
    putLocalCharacter(local, { baseRevision: 1, status: 'conflict' });

    const cloud = createDefaultCharacter('phantom-3');
    cloud.quickView = { gridPanelFusion: false };
    vi.mocked(fetchCharacterRemote).mockResolvedValue({
      ...cloud,
      clientRevision: 2,
      syncMetadata: {
        hlc: { wallTime: 1, logical: 0, deviceId: DEVICE_ID },
      },
    });

    const result = await recoverPhantomSyncConflict('phantom-3');
    expect(result).toBe('real_conflict');
  });

  it('returns unchanged when entry is not in conflict', async () => {
    const record = createDefaultCharacter('phantom-4');
    putLocalCharacter(record, { baseRevision: 1, status: 'synced' });

    const result = await recoverPhantomSyncConflict('phantom-4');
    expect(result).toBe('unchanged');
    expect(fetchCharacterRemote).not.toHaveBeenCalled();
  });

  it('returns unchanged when cloud fetch fails', async () => {
    const record = createDefaultCharacter('phantom-5');
    putLocalCharacter(record, { baseRevision: 1, status: 'conflict' });
    vi.mocked(fetchCharacterRemote).mockRejectedValue(new Error('offline'));

    const result = await recoverPhantomSyncConflict('phantom-5');
    expect(result).toBe('unchanged');
    expect(getLocalEntry('phantom-5')?.status).toBe('conflict');
  });

  it('keeps conflict when cloud copy is from another device', async () => {
    const record = createDefaultCharacter('phantom-6');
    putLocalCharacter(record, { baseRevision: 1, status: 'conflict' });

    vi.mocked(fetchCharacterRemote).mockResolvedValue({
      ...record,
      clientRevision: 2,
      syncMetadata: {
        hlc: { wallTime: 1, logical: 0, deviceId: 'other-device' },
      },
    });

    const result = await recoverPhantomSyncConflict('phantom-6');
    expect(result).toBe('real_conflict');
  });
});
