export type CreationMode = 'starter' | 'advanced';

export interface CreationCapabilities {
  allowHomebrew: boolean;
  allowCustom: boolean;
  strictValidation: boolean;
  showGuidance: boolean;
}

const storageKey = (characterId: string) => `dh-creation-mode:${characterId}`;
const dismissedKey = (characterId: string) =>
  `dh-creation-dismissed:${characterId}`;

export function loadCreationMode(characterId: string): CreationMode | null {
  if (typeof window === 'undefined') return null;
  const value = window.localStorage.getItem(storageKey(characterId));
  return value === 'starter' || value === 'advanced' ? value : null;
}

export function saveCreationMode(
  characterId: string,
  mode: CreationMode
): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(storageKey(characterId), mode);
}

/** 'Finish later' escape hatch — lets the sheet open without bouncing back. */
export function loadCreationDismissed(characterId: string): boolean {
  if (typeof window === 'undefined') return false;
  return window.localStorage.getItem(dismissedKey(characterId)) === '1';
}

export function saveCreationDismissed(characterId: string): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(dismissedKey(characterId), '1');
}

export function clearCreationDismissed(characterId: string): void {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(dismissedKey(characterId));
}

export function getCreationCapabilities(
  mode: CreationMode
): CreationCapabilities {
  if (mode === 'advanced') {
    return {
      allowHomebrew: true,
      allowCustom: true,
      strictValidation: false,
      showGuidance: false,
    };
  }
  return {
    allowHomebrew: false,
    allowCustom: false,
    strictValidation: true,
    showGuidance: true,
  };
}
