import { RULES_PAGES } from '@/lib/data/rules/rules-content';

import {
  getReadAt,
  hasReadEntry,
  parseSectionKey,
  RECENT_READ_LIMIT,
  type RulesHistoryEntry,
  type RulesProgressData,
  type RulesProgressStore,
  type RulesProgressTrack,
  type RulesRecentRead,
  sectionKey,
} from './types';

export function pushHistoryEntry(
  history: RulesHistoryEntry[],
  entry: RulesHistoryEntry,
  limit = 20
): RulesHistoryEntry[] {
  const filtered = history.filter(
    h =>
      !(
        h.track === entry.track &&
        h.pageId === entry.pageId &&
        h.sectionId === entry.sectionId
      )
  );
  return [entry, ...filtered].slice(0, limit);
}

export function getRecentReadKeys(
  data: RulesProgressData,
  track: RulesProgressTrack,
  limit = RECENT_READ_LIMIT
): Set<string> {
  const fromHistory = data.history
    .filter(h => h.track === track)
    .slice(0, limit)
    .map(h => sectionKey(h.pageId, h.sectionId));

  if (fromHistory.length >= limit) {
    return new Set(fromHistory);
  }

  const fromStore = Object.entries(data.store[track])
    .sort(([, a], [, b]) => b.readAt - a.readAt)
    .slice(0, limit)
    .map(([key]) => key);

  return new Set(fromStore);
}

export function isRecentlyRead(
  data: RulesProgressData,
  track: RulesProgressTrack,
  pageId: string,
  sectionId: string
): boolean {
  return getRecentReadKeys(data, track).has(sectionKey(pageId, sectionId));
}

export function isRecentlyReadOnPage(
  data: RulesProgressData,
  pageId: string,
  sectionId: string,
  tracks: RulesProgressTrack[]
): boolean {
  return tracks.some(track => isRecentlyRead(data, track, pageId, sectionId));
}

export function resolveHistoryEntries(
  history: RulesHistoryEntry[],
  track?: RulesProgressTrack
): RulesRecentRead[] {
  const filtered = track ? history.filter(h => h.track === track) : history;
  return filtered
    .map(entry => {
      const page = RULES_PAGES[entry.pageId];
      const section = page?.sections.find(s => s.id === entry.sectionId);
      if (!page || !section) return null;
      return {
        track: entry.track,
        pageId: entry.pageId,
        sectionId: entry.sectionId,
        readAt: entry.readAt,
        pageTitle: page.title,
        sectionTitle: section.title,
      };
    })
    .filter((item): item is RulesRecentRead => item !== null);
}

export function getSuggestedNextSectionId(
  pageId: string,
  track: RulesProgressTrack,
  store: RulesProgressStore
): string | null {
  const page = RULES_PAGES[pageId];
  if (!page) return null;
  const unread = page.sections.find(
    s => !hasReadEntry(store, track, pageId, s.id)
  );
  return unread?.id ?? null;
}

export function mergeStoresWithTimestamps(
  local: RulesProgressStore,
  remote: RulesProgressStore
): RulesProgressStore {
  const merged: RulesProgressStore = {
    player: { ...local.player },
    gm: { ...local.gm },
  };

  for (const track of ['player', 'gm'] as const) {
    for (const [key, remoteEntry] of Object.entries(remote[track])) {
      const localEntry = merged[track][key];
      if (!localEntry || remoteEntry.readAt > localEntry.readAt) {
        merged[track][key] = remoteEntry;
      }
    }
  }

  return merged;
}

export function storeEntryCount(store: RulesProgressStore): number {
  return Object.keys(store.player).length + Object.keys(store.gm).length;
}

export function getNewestReadAt(
  store: RulesProgressStore,
  track: RulesProgressTrack,
  pageId: string,
  sectionId: string,
  tracks: RulesProgressTrack[]
): number | null {
  let newest: number | null = null;
  for (const t of tracks) {
    const at = getReadAt(store, t, pageId, sectionId);
    if (at !== null && (newest === null || at > newest)) {
      newest = at;
    }
  }
  return newest;
}

export function countReadKeysForPage(
  store: RulesProgressStore,
  track: RulesProgressTrack,
  pageId: string
): number {
  return Object.keys(store[track]).filter(key => {
    const parsed = parseSectionKey(key);
    return parsed?.pageId === pageId;
  }).length;
}
