export type RulesProgressTrack = 'player' | 'gm';

export const RECENT_READ_LIMIT = 5;
export const HISTORY_LIMIT = 20;

export interface RulesSectionProgress {
  readAt: number;
}

/** Per-track map of sectionKey → read timestamp. */
export type RulesTrackStore = Record<string, RulesSectionProgress>;

export interface RulesProgressStore {
  player: RulesTrackStore;
  gm: RulesTrackStore;
}

export interface RulesHistoryEntry {
  track: RulesProgressTrack;
  pageId: string;
  sectionId: string;
  readAt: number;
}

export interface RulesProgressData {
  store: RulesProgressStore;
  history: RulesHistoryEntry[];
}

export interface RulesProgressRow {
  track: RulesProgressTrack;
  page_id: string;
  section_id: string;
  read_at?: string;
}

export interface RulesRecentRead {
  track: RulesProgressTrack;
  pageId: string;
  sectionId: string;
  readAt: number;
  pageTitle: string;
  sectionTitle: string;
}

export function sectionKey(pageId: string, sectionId: string): string {
  return `${pageId}:${sectionId}`;
}

export function parseSectionKey(key: string): {
  pageId: string;
  sectionId: string;
} | null {
  const separator = key.indexOf(':');
  if (separator <= 0) return null;
  return {
    pageId: key.slice(0, separator),
    sectionId: key.slice(separator + 1),
  };
}

export function emptyTrackStore(): RulesTrackStore {
  return {};
}

export function emptyProgressStore(): RulesProgressStore {
  return {
    player: emptyTrackStore(),
    gm: emptyTrackStore(),
  };
}

export function emptyProgressData(): RulesProgressData {
  return {
    store: emptyProgressStore(),
    history: [],
  };
}

export function cloneProgressStore(
  store: RulesProgressStore
): RulesProgressStore {
  return {
    player: { ...store.player },
    gm: { ...store.gm },
  };
}

export function cloneProgressData(data: RulesProgressData): RulesProgressData {
  return {
    store: cloneProgressStore(data.store),
    history: [...data.history],
  };
}

export function hasReadEntry(
  store: RulesProgressStore,
  track: RulesProgressTrack,
  pageId: string,
  sectionId: string
): boolean {
  return Boolean(store[track][sectionKey(pageId, sectionId)]);
}

export function getReadAt(
  store: RulesProgressStore,
  track: RulesProgressTrack,
  pageId: string,
  sectionId: string
): number | null {
  return store[track][sectionKey(pageId, sectionId)]?.readAt ?? null;
}
