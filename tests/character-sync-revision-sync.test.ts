import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createDefaultCharacter } from '@/lib/api/defaults';
import { isSameDeviceSync } from '@/lib/local-characters/device-id';
import {
  characterPayloadForPush,
  pushWithSameDeviceRevisionRetry,
} from '@/lib/local-characters/revision-sync';
import { CharacterSyncConflictError } from '@/lib/local-characters/types';
import { browserStorage } from '@/lib/ssr-safe';

import { installMockBrowserStorage } from './helpers/mock-browser-storage';

installMockBrowserStorage();

const DEVICE_ID = 'device-revision-test';
const OTHER_DEVICE_ID = 'device-other-phone';

describe('isSameDeviceSync', () => {
  beforeEach(() => {
    browserStorage.setItem('dht-device-id', DEVICE_ID);
  });

  it('returns true when cloud metadata matches this browser', () => {
    expect(
      isSameDeviceSync({
        syncMetadata: {
          hlc: { wallTime: 1, logical: 0, deviceId: DEVICE_ID },
        },
      })
    ).toBe(true);
  });

  it('returns false when cloud metadata is from another device', () => {
    expect(
      isSameDeviceSync({
        syncMetadata: {
          hlc: { wallTime: 1, logical: 0, deviceId: OTHER_DEVICE_ID },
        },
      })
    ).toBe(false);
  });

  it('treats missing metadata as same device (legacy rows)', () => {
    expect(isSameDeviceSync({})).toBe(true);
    expect(isSameDeviceSync({ syncMetadata: {} })).toBe(true);
  });
});

describe('characterPayloadForPush', () => {
  it('strips clientRevision and syncMetadata', () => {
    const record = createDefaultCharacter('payload-1');
    record.clientRevision = 9;
    record.syncMetadata = {
      deviceLabel: 'Linux',
      hlc: { wallTime: 1, logical: 0, deviceId: DEVICE_ID },
    };

    const payload = characterPayloadForPush(record);
    expect(payload).not.toHaveProperty('clientRevision');
    expect(payload).not.toHaveProperty('syncMetadata');
    expect(payload.id).toBe('payload-1');
  });
});

describe('pushWithSameDeviceRevisionRetry', () => {
  const record = createDefaultCharacter('push-1');

  beforeEach(() => {
    browserStorage.setItem('dht-device-id', DEVICE_ID);
  });

  it('returns first push result when revision matches', async () => {
    const push = vi.fn().mockResolvedValue({ ...record, clientRevision: 2 });
    const fetchServer = vi.fn();

    const result = await pushWithSameDeviceRevisionRetry(
      'push-1',
      { quickView: { gridPanelFusion: true } },
      1,
      fetchServer,
      push
    );

    expect(result.clientRevision).toBe(2);
    expect(push).toHaveBeenCalledOnce();
    expect(fetchServer).not.toHaveBeenCalled();
  });

  it('retries with fresh server revision on same-device conflict', async () => {
    const push = vi
      .fn()
      .mockRejectedValueOnce(new CharacterSyncConflictError('push-1', 4, 2))
      .mockResolvedValueOnce({ ...record, clientRevision: 5 });

    const fetchServer = vi.fn().mockResolvedValue({
      ...record,
      clientRevision: 4,
      syncMetadata: {
        hlc: { wallTime: 1, logical: 0, deviceId: DEVICE_ID },
      },
    });

    const result = await pushWithSameDeviceRevisionRetry(
      'push-1',
      { quickView: { gridPanelFusion: true } },
      2,
      fetchServer,
      push
    );

    expect(result.clientRevision).toBe(5);
    expect(push).toHaveBeenCalledTimes(2);
    expect(push).toHaveBeenLastCalledWith(
      'push-1',
      { quickView: { gridPanelFusion: true } },
      4
    );
  });

  it('does not retry when cloud metadata is from another device', async () => {
    const conflict = new CharacterSyncConflictError('push-1', 8, 2);
    const push = vi.fn().mockRejectedValue(conflict);
    const fetchServer = vi.fn().mockResolvedValue({
      ...record,
      clientRevision: 8,
      syncMetadata: {
        hlc: { wallTime: 1, logical: 0, deviceId: OTHER_DEVICE_ID },
      },
    });

    await expect(
      pushWithSameDeviceRevisionRetry(
        'push-1',
        { identity: record.identity },
        2,
        fetchServer,
        push
      )
    ).rejects.toBe(conflict);

    expect(push).toHaveBeenCalledOnce();
  });

  it('rethrows original conflict when server fetch fails during retry', async () => {
    const conflict = new CharacterSyncConflictError('push-1', 3, 1);
    const push = vi.fn().mockRejectedValue(conflict);
    const fetchServer = vi.fn().mockRejectedValue(new Error('network down'));

    await expect(
      pushWithSameDeviceRevisionRetry('push-1', {}, 1, fetchServer, push)
    ).rejects.toBe(conflict);
  });

  it('propagates second failure after same-device retry', async () => {
    const first = new CharacterSyncConflictError('push-1', 4, 2);
    const second = new CharacterSyncConflictError('push-1', 5, 4);
    const push = vi
      .fn()
      .mockRejectedValueOnce(first)
      .mockRejectedValueOnce(second);
    const fetchServer = vi.fn().mockResolvedValue({
      ...record,
      clientRevision: 4,
      syncMetadata: {
        hlc: { wallTime: 1, logical: 0, deviceId: DEVICE_ID },
      },
    });

    await expect(
      pushWithSameDeviceRevisionRetry('push-1', {}, 2, fetchServer, push)
    ).rejects.toBe(second);
  });
});
