import { beforeEach, vi } from 'vitest';

import { resetActiveLocalUserId } from '@/lib/local-characters/active-user';
import { invalidateLocalCharacterStoreCache } from '@/lib/local-characters/storage';
import { browserStorage } from '@/lib/ssr-safe';

const memory = new Map<string, string>();

export function installMockBrowserStorage(): void {
  beforeEach(() => {
    memory.clear();
    invalidateLocalCharacterStoreCache();
    resetActiveLocalUserId();
    vi.spyOn(browserStorage, 'getItem').mockImplementation(
      key => memory.get(key) ?? null
    );
    vi.spyOn(browserStorage, 'setItem').mockImplementation((key, value) => {
      memory.set(key, value);
    });
    vi.spyOn(browserStorage, 'removeItem').mockImplementation(key => {
      memory.delete(key);
    });
  });
}
