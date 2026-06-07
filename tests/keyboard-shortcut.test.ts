import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  formatShortcut,
  getSearchShortcutLabel,
  isApplePlatform,
} from '@/lib/utils/keyboard-shortcut';

function mockNavigator(platform: string, userAgent = '') {
  vi.stubGlobal('navigator', {
    platform,
    userAgent,
  });
}

describe('keyboard shortcut labels', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('detects Apple platforms', () => {
    mockNavigator('MacIntel', 'Mozilla/5.0 Macintosh');
    expect(isApplePlatform()).toBe(true);
    expect(getSearchShortcutLabel()).toBe('⌘K');
  });

  it('uses Ctrl on Linux and Windows', () => {
    mockNavigator('Linux x86_64', 'Mozilla/5.0 X11; Linux x86_64');
    expect(isApplePlatform()).toBe(false);
    expect(getSearchShortcutLabel()).toBe('Ctrl+K');

    mockNavigator('Win32', 'Mozilla/5.0 Windows NT 10.0');
    expect(getSearchShortcutLabel()).toBe('Ctrl+K');
  });

  it('formats shifted shortcuts per platform', () => {
    mockNavigator('Linux x86_64');
    expect(formatShortcut('z', { shift: true })).toBe('Ctrl+Shift+Z');

    mockNavigator('MacIntel', 'Macintosh');
    expect(formatShortcut('z', { shift: true })).toBe('⌘⇧Z');
  });
});
