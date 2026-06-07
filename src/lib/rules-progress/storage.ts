import {
  emptyProgressData,
  emptyTrackStore,
  HISTORY_LIMIT,
  type RulesHistoryEntry,
  type RulesProgressData,
  type RulesProgressStore,
  type RulesProgressTrack,
} from './types';

const STORAGE_KEY = 'daggerheart-rules-progress';

interface StoredProgressV2 {
  version: 2;
  player: string[];
  gm: string[];
}

interface StoredProgressV3 {
  version: 3;
  player: Record<string, number>;
  gm: Record<string, number>;
  history: RulesHistoryEntry[];
}

function isV2(value: unknown): value is StoredProgressV2 {
  if (!value || typeof value !== 'object') return false;
  const r = value as Record<string, unknown>;
  return r.version === 2 && Array.isArray(r.player) && Array.isArray(r.gm);
}

function isV3(value: unknown): value is StoredProgressV3 {
  if (!value || typeof value !== 'object') return false;
  const r = value as Record<string, unknown>;
  return (
    r.version === 3 &&
    typeof r.player === 'object' &&
    typeof r.gm === 'object' &&
    Array.isArray(r.history)
  );
}

function keysToTrackStore(keys: string[], readAt: number) {
  const store = emptyTrackStore();
  for (const key of keys) {
    store[key] = { readAt };
  }
  return store;
}

function trackStoreToTimestampMap(
  track: RulesProgressStore[RulesProgressTrack]
) {
  const map: Record<string, number> = {};
  for (const [key, entry] of Object.entries(track)) {
    map[key] = entry.readAt;
  }
  return map;
}

function migrateToV3(parsed: unknown): RulesProgressData | null {
  const now = Date.now();

  if (Array.isArray(parsed)) {
    const legacy = parsed.filter((k): k is string => typeof k === 'string');
    const store = {
      player: keysToTrackStore(legacy, now),
      gm: keysToTrackStore(legacy, now),
    };
    return { store, history: buildHistoryFromStore(store) };
  }

  if (isV2(parsed)) {
    const store = {
      player: keysToTrackStore(parsed.player, now),
      gm: keysToTrackStore(parsed.gm, now),
    };
    return { store, history: buildHistoryFromStore(store) };
  }

  if (isV3(parsed)) {
    const store: RulesProgressStore = {
      player: {},
      gm: {},
    };
    for (const [key, readAt] of Object.entries(parsed.player)) {
      if (typeof readAt === 'number') {
        store.player[key] = { readAt };
      }
    }
    for (const [key, readAt] of Object.entries(parsed.gm)) {
      if (typeof readAt === 'number') {
        store.gm[key] = { readAt };
      }
    }
    return {
      store,
      history: parsed.history.slice(0, HISTORY_LIMIT),
    };
  }

  return null;
}

export function buildHistoryFromStore(
  store: RulesProgressStore
): RulesHistoryEntry[] {
  const entries: RulesHistoryEntry[] = [];
  for (const track of ['player', 'gm'] as const) {
    for (const [key, progress] of Object.entries(store[track])) {
      const separator = key.indexOf(':');
      if (separator <= 0) continue;
      entries.push({
        track,
        pageId: key.slice(0, separator),
        sectionId: key.slice(separator + 1),
        readAt: progress.readAt,
      });
    }
  }
  return entries.sort((a, b) => b.readAt - a.readAt).slice(0, HISTORY_LIMIT);
}

export function loadLocalRulesProgress(): RulesProgressData {
  if (typeof window === 'undefined') return emptyProgressData();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyProgressData();
    const migrated = migrateToV3(JSON.parse(raw) as unknown);
    return migrated ?? emptyProgressData();
  } catch {
    return emptyProgressData();
  }
}

export function saveLocalRulesProgress(data: RulesProgressData): void {
  if (typeof window === 'undefined') return;
  try {
    const payload: StoredProgressV3 = {
      version: 3,
      player: trackStoreToTimestampMap(data.store.player),
      gm: trackStoreToTimestampMap(data.store.gm),
      history: data.history.slice(0, HISTORY_LIMIT),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore quota errors
  }
}
