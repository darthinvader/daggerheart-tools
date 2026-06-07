import { useSyncExternalStore } from 'react';

import { getSearchShortcutLabel } from '@/lib/utils/keyboard-shortcut';

const subscribe = () => () => {};

/** OS-aware search shortcut label (Ctrl+K on Linux/Windows, ⌘K on Mac). */
export function useSearchShortcutLabel(): string {
  return useSyncExternalStore(
    subscribe,
    getSearchShortcutLabel,
    () => 'Ctrl+K'
  );
}
