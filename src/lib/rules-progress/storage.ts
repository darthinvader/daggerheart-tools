import { browserStorage } from '@/lib/ssr-safe';

import {
  emptyProgressData,
  HISTORY_LIMIT,
  type RulesHistoryEntry,
  type RulesProgressData,
  type RulesProgressStore,
  type RulesProgressTrack,
} from './types';

const STORAGE_KEY = 'daggerheart-rules-progress';

interface StoredProgressV3 {
  version: 3;
  player: Record<string, number>;
  gm: Record<string, number>;
  history: RulesHistoryEntry[];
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

function trackStoreToTimestampMap(
  track: RulesProgressStore[RulesProgressTrack]
) {
  const map: Record<string, number> = {};
  for (const [key, entry] of Object.entries(track)) {
    map[key] = entry.readAt;
  }
  return map;
}

function parseV3(parsed: StoredProgressV3): RulesProgressData {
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
  return [...entries]
    .sort((a, b) => b.readAt - a.readAt)
    .slice(0, HISTORY_LIMIT);
}

export function loadLocalRulesProgress(): RulesProgressData {
  try {
    const raw = browserStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyProgressData();
    const parsed = JSON.parse(raw) as unknown;
    if (!isV3(parsed)) return emptyProgressData();
    return parseV3(parsed);
  } catch {
    return emptyProgressData();
  }
}

export function saveLocalRulesProgress(data: RulesProgressData): void {
  const payload: StoredProgressV3 = {
    version: 3,
    player: trackStoreToTimestampMap(data.store.player),
    gm: trackStoreToTimestampMap(data.store.gm),
    history: data.history.slice(0, HISTORY_LIMIT),
  };
  browserStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}
