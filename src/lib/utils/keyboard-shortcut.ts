/** True on macOS, iOS, iPadOS — use ⌘ for modifier shortcuts. */
export function isApplePlatform(): boolean {
  if (typeof navigator === 'undefined') return false;

  const platform = navigator.platform ?? '';
  const userAgent = navigator.userAgent ?? '';

  return (
    /Mac|iPhone|iPad|iPod/i.test(platform) ||
    /Macintosh|iPad|iPhone/i.test(userAgent)
  );
}

/** Modifier label for keyboard hints: ⌘ on Apple platforms, Ctrl elsewhere. */
export function getModifierKeyLabel(): '⌘' | 'Ctrl' {
  return isApplePlatform() ? '⌘' : 'Ctrl';
}

/** Format a shortcut hint for display (e.g. Ctrl+K vs ⌘K). */
export function formatShortcut(
  key: string,
  options?: { shift?: boolean }
): string {
  const mod = getModifierKeyLabel();
  const shift = options?.shift ? (mod === '⌘' ? '⇧' : 'Shift+') : '';

  if (mod === '⌘') {
    return `${mod}${shift}${key.toUpperCase()}`;
  }

  return `${mod}+${shift}${key.toUpperCase()}`;
}

export function getSearchShortcutLabel(): string {
  return formatShortcut('k');
}
