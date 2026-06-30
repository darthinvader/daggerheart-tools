import { describe, expect, it } from 'vitest';

import { createDefaultCharacter } from '@/lib/api/defaults';
import {
  formatSyncMetadataLabel,
  mergeCharacterWithSectionPicks,
} from '@/lib/local-characters/conflict-diff';
import { getDeviceId, getDeviceLabel } from '@/lib/local-characters/device-id';
import { formatHlcTimestamp, tickHlc } from '@/lib/local-characters/hlc';
import { CharacterSyncConflictError } from '@/lib/local-characters/types';

import { installMockBrowserStorage } from './helpers/mock-browser-storage';

installMockBrowserStorage();

describe('CharacterSyncConflictError', () => {
  it('carries revision metadata for UI handlers', () => {
    const error = new CharacterSyncConflictError('char-1', 7, 4);
    expect(error.characterId).toBe('char-1');
    expect(error.serverRevision).toBe(7);
    expect(error.baseRevision).toBe(4);
    expect(error.name).toBe('CharacterSyncConflictError');
  });
});

describe('device identity', () => {
  it('returns stable device id and label from storage', () => {
    const first = getDeviceId();
    const second = getDeviceId();
    expect(first).toBeTruthy();
    expect(second).toBe(first);
    expect(getDeviceLabel()).toBeTruthy();
  });
});

describe('HLC formatting', () => {
  it('formats timestamps for conflict UI labels', () => {
    const hlc = tickHlc(null);
    expect(formatHlcTimestamp(hlc)).toMatch(/\d/);
    expect(
      formatSyncMetadataLabel({ hlc, deviceLabel: 'Test Device' })
    ).toContain('Test Device');
  });
});

describe('mergeCharacterWithSectionPicks defaults', () => {
  it('defaults unpicked sections to local copy', () => {
    const local = createDefaultCharacter('merge-defaults');
    const cloud = createDefaultCharacter('merge-defaults');
    local.notes = [{ id: '1', title: 'Local note' }] as never;
    cloud.notes = [{ id: '1', title: 'Cloud note' }] as never;

    const merged = mergeCharacterWithSectionPicks(local, cloud, {
      identity: 'cloud',
    });

    expect(merged.identity.name).toBe(cloud.identity.name);
    expect(merged.notes).toEqual(local.notes);
  });
});
