import type { LocalCharacterEntry } from './types';

/** Active signed-in user — filters which local entries are visible/syncable. */
let activeLocalUserId: string | null = null;

export function setActiveLocalUserId(userId: string | null): void {
  activeLocalUserId = userId;
}

export function getActiveLocalUserId(): string | null {
  return activeLocalUserId;
}

/** Reset for tests. */
export function resetActiveLocalUserId(): void {
  activeLocalUserId = null;
}

export function isLocalEntryVisibleToActiveUser(
  entry: LocalCharacterEntry
): boolean {
  const ownerId = entry.record.userId ?? null;
  if (activeLocalUserId === null) {
    return ownerId === null;
  }
  return ownerId === null || ownerId === activeLocalUserId;
}

export function stampRecordUserId<T extends { userId?: string | null }>(
  record: T
): T {
  if (record.userId != null) return record;
  const active = getActiveLocalUserId();
  if (!active) return record;
  return { ...record, userId: active };
}
