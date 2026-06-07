import { mergeStoresWithTimestamps } from '@/lib/rules-progress/history';
import { buildHistoryFromStore } from '@/lib/rules-progress/storage';
import {
  cloneProgressData,
  type RulesProgressData,
  type RulesProgressRow,
  type RulesProgressStore,
  type RulesProgressTrack,
  sectionKey,
} from '@/lib/rules-progress/types';
import { supabase } from '@/lib/supabase';

function rowsToStore(rows: RulesProgressRow[]): RulesProgressStore {
  const store: RulesProgressStore = {
    player: {},
    gm: {},
  };
  for (const row of rows) {
    const key = sectionKey(row.page_id, row.section_id);
    const readAt = row.read_at ? Date.parse(row.read_at) : Date.now();
    const existing = store[row.track][key];
    if (!existing || readAt > existing.readAt) {
      store[row.track][key] = { readAt };
    }
  }
  return store;
}

function storeToRows(
  userId: string,
  store: RulesProgressStore
): Array<{
  user_id: string;
  track: RulesProgressTrack;
  page_id: string;
  section_id: string;
  read_at: string;
}> {
  const rows: Array<{
    user_id: string;
    track: RulesProgressTrack;
    page_id: string;
    section_id: string;
    read_at: string;
  }> = [];

  for (const track of ['player', 'gm'] as const) {
    for (const [key, entry] of Object.entries(store[track])) {
      const separator = key.indexOf(':');
      if (separator <= 0) continue;
      rows.push({
        user_id: userId,
        track,
        page_id: key.slice(0, separator),
        section_id: key.slice(separator + 1),
        read_at: new Date(entry.readAt).toISOString(),
      });
    }
  }
  return rows;
}

export function mergeRulesProgressData(
  local: RulesProgressData,
  remote: RulesProgressData
): RulesProgressData {
  const store = mergeStoresWithTimestamps(local.store, remote.store);
  const historyMap = new Map<string, (typeof local.history)[number]>();

  for (const entry of [...local.history, ...remote.history]) {
    const id = `${entry.track}:${entry.pageId}:${entry.sectionId}`;
    const existing = historyMap.get(id);
    if (!existing || entry.readAt > existing.readAt) {
      historyMap.set(id, entry);
    }
  }

  const history = [...historyMap.values()]
    .sort((a, b) => b.readAt - a.readAt)
    .slice(0, 20);

  return { store, history };
}

export async function fetchRemoteRulesProgress(
  userId: string
): Promise<RulesProgressData> {
  const { data, error } = await supabase
    .from('rules_reading_progress')
    .select('track, page_id, section_id, read_at')
    .eq('user_id', userId);

  if (error) throw error;
  const store = rowsToStore((data ?? []) as RulesProgressRow[]);
  return {
    store,
    history: buildHistoryFromStore(store),
  };
}

export async function upsertRulesProgressStore(
  userId: string,
  store: RulesProgressStore
): Promise<void> {
  const rows = storeToRows(userId, store);
  if (rows.length === 0) return;

  const chunkSize = 200;
  for (let index = 0; index < rows.length; index += chunkSize) {
    const chunk = rows.slice(index, index + chunkSize);
    const { error } = await supabase
      .from('rules_reading_progress')
      .upsert(chunk, {
        onConflict: 'user_id,track,page_id,section_id',
        ignoreDuplicates: false,
      });
    if (error) throw error;
  }
}

export async function upsertRulesProgressEntry(
  userId: string,
  track: RulesProgressTrack,
  pageId: string,
  sectionId: string,
  readAt: number
): Promise<void> {
  const { error } = await supabase.from('rules_reading_progress').upsert(
    {
      user_id: userId,
      track,
      page_id: pageId,
      section_id: sectionId,
      read_at: new Date(readAt).toISOString(),
    },
    { onConflict: 'user_id,track,page_id,section_id' }
  );
  if (error) throw error;
}

export async function deleteRulesProgressTrack(
  userId: string,
  track: RulesProgressTrack
): Promise<void> {
  const { error } = await supabase
    .from('rules_reading_progress')
    .delete()
    .eq('user_id', userId)
    .eq('track', track);
  if (error) throw error;
}

export async function deleteAllRemoteRulesProgress(
  userId: string
): Promise<void> {
  const { error } = await supabase
    .from('rules_reading_progress')
    .delete()
    .eq('user_id', userId);
  if (error) throw error;
}

export async function syncRulesProgressWithRemote(
  userId: string,
  local: RulesProgressData
): Promise<RulesProgressData> {
  const remote = await fetchRemoteRulesProgress(userId);
  const merged = mergeRulesProgressData(local, remote);
  await upsertRulesProgressStore(userId, merged.store);
  return cloneProgressData(merged);
}
