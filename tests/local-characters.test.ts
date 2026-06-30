import { describe, expect, it } from 'vitest';

import { createDefaultCharacter } from '@/lib/api/defaults';
import { isNetworkFailure } from '@/lib/connectivity';
import {
  getLocalEntry,
  listLocalEntries,
  patchLocalCharacter,
  putLocalCharacter,
} from '@/lib/local-characters/storage';

import { installMockBrowserStorage } from './helpers/mock-browser-storage';

installMockBrowserStorage();

describe('isNetworkFailure', () => {
  it('detects fetch and auth retry errors', () => {
    expect(isNetworkFailure(new TypeError('Failed to fetch'))).toBe(true);
    expect(isNetworkFailure({ name: 'AuthRetryableFetchError' })).toBe(true);
  });
});

describe('local character storage', () => {
  it('stores and retrieves pending characters', () => {
    const record = createDefaultCharacter('local-1');
    putLocalCharacter(record);
    expect(getLocalEntry('local-1')?.status).toBe('pending');
    expect(getLocalEntry('local-1')?.record.identity.name).toBeTruthy();
  });

  it('lists all local characters', () => {
    putLocalCharacter(createDefaultCharacter('local-1'));
    expect(listLocalEntries()).toHaveLength(1);
  });

  it('patches existing local characters', () => {
    putLocalCharacter(createDefaultCharacter('local-1'));
    patchLocalCharacter('local-1', {
      identity: { name: 'Offline Hero' } as never,
    });
    expect(getLocalEntry('local-1')?.record.identity.name).toBe('Offline Hero');
  });
});
