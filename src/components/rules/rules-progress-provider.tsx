import * as React from 'react';

import { useAuth } from '@/components/providers/auth/auth-context';
import {
  deleteAllRemoteRulesProgress,
  deleteRulesProgressTrack,
  syncRulesProgressWithRemote,
  upsertRulesProgressEntry,
} from '@/lib/api/rules-progress';
import { RULES_PAGES } from '@/lib/data/rules/rules-content';
import {
  countSectionsForTrack,
  pageIdsForTrack,
} from '@/lib/data/rules/rules-meta';
import {
  countReadKeysForPage,
  getSuggestedNextSectionId,
  isRecentlyRead,
  isRecentlyReadOnPage,
  pushHistoryEntry,
  resolveHistoryEntries,
} from '@/lib/rules-progress/history';
import {
  loadLocalRulesProgress,
  saveLocalRulesProgress,
} from '@/lib/rules-progress/storage';
import {
  getTracksForPage,
  pageAppliesToTrack,
} from '@/lib/rules-progress/tracks';
import {
  emptyProgressData,
  hasReadEntry,
  HISTORY_LIMIT,
  type RulesProgressData,
  type RulesProgressTrack,
  sectionKey,
} from '@/lib/rules-progress/types';

import { RulesProgressContext } from './rules-progress-context';

function countReadForTrack(data: RulesProgressData, track: RulesProgressTrack) {
  const pageIds = new Set(pageIdsForTrack(track));
  return Object.keys(data.store[track]).filter(key => {
    const pageId = key.split(':')[0];
    return pageIds.has(pageId);
  }).length;
}

interface PendingUpsert {
  track: RulesProgressTrack;
  pageId: string;
  sectionId: string;
  readAt: number;
}

function applyMarkRead(
  prev: RulesProgressData,
  tracks: RulesProgressTrack[],
  key: string,
  pageId: string,
  sectionId: string,
  readAt: number,
  pendingUpserts: Map<string, PendingUpsert> | null
): RulesProgressData {
  const recentlyMarked = tracks.every(track => {
    const existing = prev.store[track][key];
    return existing && readAt - existing.readAt < 400;
  });
  if (recentlyMarked) return prev;

  const nextStore = {
    player: { ...prev.store.player },
    gm: { ...prev.store.gm },
  };
  let history = prev.history;

  for (const track of tracks) {
    nextStore[track][key] = { readAt };
    history = pushHistoryEntry(
      history,
      {
        track,
        pageId,
        sectionId,
        readAt,
      },
      HISTORY_LIMIT
    );

    pendingUpserts?.set(`${track}|${key}`, {
      track,
      pageId,
      sectionId,
      readAt,
    });
  }

  return {
    store: nextStore,
    history,
  };
}

async function deleteRemoteProgress(
  userId: string,
  track?: RulesProgressTrack
) {
  try {
    if (track) {
      await deleteRulesProgressTrack(userId, track);
    } else {
      await deleteAllRemoteRulesProgress(userId);
    }
  } catch (error) {
    console.error('Failed to reset remote rules progress:', error);
  }
}

function useRemoteProgressSync({
  isAuthenticated,
  isLoading,
  user,
  syncedUserIdRef,
  setData,
  setIsSyncing,
}: {
  isAuthenticated: boolean;
  isLoading: boolean;
  user: { id: string } | null;
  syncedUserIdRef: React.RefObject<string | null>;
  setData: React.Dispatch<React.SetStateAction<RulesProgressData>>;
  setIsSyncing: React.Dispatch<React.SetStateAction<boolean>>;
}) {
  React.useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated || !user) {
      syncedUserIdRef.current = null;
      return;
    }
    if (syncedUserIdRef.current === user.id) return;

    let cancelled = false;
    setIsSyncing(true);

    void (async () => {
      try {
        const local = loadLocalRulesProgress();
        const merged = await syncRulesProgressWithRemote(user.id, local);
        if (!cancelled) {
          setData(merged);
          syncedUserIdRef.current = user.id;
        }
      } catch (error) {
        console.error('Failed to sync rules reading progress:', error);
      } finally {
        if (!cancelled) setIsSyncing(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [
    isAuthenticated,
    isLoading,
    user,
    syncedUserIdRef,
    setData,
    setIsSyncing,
  ]);
}

export function RulesProgressProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isAuthenticated, isLoading } = useAuth();
  const [data, setData] = React.useState<RulesProgressData>(
    loadLocalRulesProgress
  );
  const [isSyncing, setIsSyncing] = React.useState(false);
  const syncedUserIdRef = React.useRef<string | null>(null);
  const pendingUpsertsRef = React.useRef<Map<string, PendingUpsert>>(new Map());

  React.useEffect(() => {
    saveLocalRulesProgress(data);
  }, [data]);

  useRemoteProgressSync({
    isAuthenticated,
    isLoading,
    user,
    syncedUserIdRef,
    setData,
    setIsSyncing,
  });

  const flushPendingUpserts = React.useCallback(async (userId: string) => {
    const pending = [...pendingUpsertsRef.current.values()];
    pendingUpsertsRef.current.clear();
    await Promise.all(
      pending.map(entry =>
        upsertRulesProgressEntry(
          userId,
          entry.track,
          entry.pageId,
          entry.sectionId,
          entry.readAt
        )
      )
    );
  }, []);

  const markRead = React.useCallback(
    (pageId: string, sectionId: string) => {
      const tracks = getTracksForPage(pageId);
      const key = sectionKey(pageId, sectionId);
      const readAt = Date.now();

      React.startTransition(() => {
        setData(prev =>
          applyMarkRead(
            prev,
            tracks,
            key,
            pageId,
            sectionId,
            readAt,
            user ? pendingUpsertsRef.current : null
          )
        );
      });

      if (user) {
        void flushPendingUpserts(user.id).catch(error => {
          console.error('Failed to upload rules reading progress:', error);
        });
      }
    },
    [flushPendingUpserts, user]
  );

  const isRead = React.useCallback(
    (track: RulesProgressTrack, pageId: string, sectionId: string) =>
      hasReadEntry(data.store, track, pageId, sectionId),
    [data.store]
  );

  const isReadOnPage = React.useCallback(
    (pageId: string, sectionId: string) => {
      const tracks = getTracksForPage(pageId);
      const key = sectionKey(pageId, sectionId);
      return tracks.some(track => Boolean(data.store[track][key]));
    },
    [data.store]
  );

  const isRecentlyReadCb = React.useCallback(
    (track: RulesProgressTrack, pageId: string, sectionId: string) =>
      isRecentlyRead(data, track, pageId, sectionId),
    [data]
  );

  const isRecentlyReadOnPageCb = React.useCallback(
    (pageId: string, sectionId: string) => {
      const tracks = getTracksForPage(pageId);
      return isRecentlyReadOnPage(data, pageId, sectionId, tracks);
    },
    [data]
  );

  const getPageProgress = React.useCallback(
    (
      track: RulesProgressTrack,
      pageId: string,
      totalSections = RULES_PAGES[pageId]?.sections.length ?? 0
    ) => {
      if (!pageAppliesToTrack(pageId, track)) {
        return { read: 0, total: 0 };
      }
      return {
        read: countReadKeysForPage(data.store, track, pageId),
        total: totalSections,
      };
    },
    [data.store]
  );

  const getTotalProgress = React.useCallback(
    (track: RulesProgressTrack) => ({
      read: countReadForTrack(data, track),
      total: countSectionsForTrack(track),
    }),
    [data]
  );

  const getRecentReads = React.useCallback(
    (track: RulesProgressTrack, limit = 5) =>
      resolveHistoryEntries(data.history, track).slice(0, limit),
    [data.history]
  );

  const getHistory = React.useCallback(
    (track?: RulesProgressTrack, limit = 20) =>
      resolveHistoryEntries(
        track ? data.history.filter(h => h.track === track) : data.history,
        track
      ).slice(0, limit),
    [data.history]
  );

  const getSuggestedNextSectionIdCb = React.useCallback(
    (pageId: string, track: RulesProgressTrack) =>
      getSuggestedNextSectionId(pageId, track, data.store),
    [data.store]
  );

  const resetProgress = React.useCallback(
    (track?: RulesProgressTrack) => {
      setData(prev => {
        if (!track) return emptyProgressData();
        const nextStore = {
          ...prev.store,
          [track]: {},
        };
        return {
          store: nextStore,
          history: prev.history.filter(h => h.track !== track),
        };
      });

      if (user) {
        void deleteRemoteProgress(user.id, track);
      }
    },
    [user]
  );

  const value = React.useMemo(
    () => ({
      isSyncing,
      markRead,
      isRead,
      isReadOnPage,
      isRecentlyRead: isRecentlyReadCb,
      isRecentlyReadOnPage: isRecentlyReadOnPageCb,
      getPageProgress,
      getTotalProgress,
      getRecentReads,
      getHistory,
      getSuggestedNextSectionId: getSuggestedNextSectionIdCb,
      resetProgress,
    }),
    [
      getHistory,
      getPageProgress,
      getRecentReads,
      getSuggestedNextSectionIdCb,
      getTotalProgress,
      isRead,
      isReadOnPage,
      isRecentlyReadCb,
      isRecentlyReadOnPageCb,
      isSyncing,
      markRead,
      resetProgress,
    ]
  );

  return (
    <RulesProgressContext.Provider value={value}>
      {children}
    </RulesProgressContext.Provider>
  );
}
