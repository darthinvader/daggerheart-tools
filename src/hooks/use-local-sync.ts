import { useEffect, useState } from 'react';

import {
  getLocalEntry,
  subscribeSyncChanged,
  summarizeSyncQueue,
} from '@/lib/local-characters/storage';
import type {
  CharacterSyncSummary,
  LocalCharacterEntry,
} from '@/lib/local-characters/types';

/** Reactive local sync summary and optional per-character entry. */
export function useLocalSync(characterId?: string): {
  summary: CharacterSyncSummary;
  entry: LocalCharacterEntry | null;
} {
  const [summary, setSummary] = useState(summarizeSyncQueue);
  const [entry, setEntry] = useState(() =>
    characterId ? getLocalEntry(characterId) : null
  );

  useEffect(() => {
    const refresh = () => {
      setSummary(summarizeSyncQueue());
      if (characterId) setEntry(getLocalEntry(characterId));
    };
    return subscribeSyncChanged(refresh);
  }, [characterId]);

  return { summary, entry };
}
