import { keepPreviousData, useQuery } from '@tanstack/react-query';
import * as React from 'react';

import { useAuth } from '@/components/providers';
import {
  listCampaigns,
  listStandaloneBattles,
} from '@/features/campaigns/campaign-storage';
import { campaignKeys } from '@/features/campaigns/use-campaign-query';
import {
  listMyHomebrewContent,
  listPublicHomebrewContent,
} from '@/features/homebrew/homebrew-storage';
import { homebrewKeys } from '@/features/homebrew/use-homebrew-query';
import { fetchAllCharacters, toCharacterSummary } from '@/lib/api/characters';
import { characterQueryKeys } from '@/lib/api/query-client';
import {
  type GlobalSearchPools,
  searchGlobalPools,
} from '@/lib/global-search/search-hits';
import type { GlobalSearchHit } from '@/lib/global-search/types';

import {
  buildCampaignHits,
  buildCharacterHits,
  buildEncounterHits,
  buildMyHomebrewHits,
  buildPublicHomebrewHits,
  collectCampaignBattleRefs,
} from './build-user-hits';
import { loadReferenceSearchHits } from './load-reference-hits';
import { getStaticGlobalSearchHits } from './static-hits';

const EMPTY_HITS: GlobalSearchHit[] = [];

interface UseGlobalSearchOptions {
  /** Palette open or navbar field active — triggers lazy catalog loads. */
  active: boolean;
  query: string;
}

export function useGlobalSearch({ active, query }: UseGlobalSearchOptions) {
  const { isAuthenticated } = useAuth();
  const trimmedQuery = query.trim();

  const staticHits = getStaticGlobalSearchHits();

  const [referenceHits, setReferenceHits] = React.useState(EMPTY_HITS);
  const [referencesLoading, setReferencesLoading] = React.useState(false);
  const loadStartedRef = React.useRef(false);

  const loadReferences = React.useCallback(() => {
    if (loadStartedRef.current || referenceHits.length > 0) return;
    loadStartedRef.current = true;
    setReferencesLoading(true);
    void loadReferenceSearchHits()
      .then(hits => {
        setReferenceHits(hits);
      })
      .finally(() => {
        setReferencesLoading(false);
      });
  }, [referenceHits.length]);

  const { data: characters = [], isLoading: charactersLoading } = useQuery({
    queryKey: characterQueryKeys.list(),
    queryFn: async () => {
      const records = await fetchAllCharacters();
      return records;
    },
    enabled: active && isAuthenticated,
    staleTime: 1000 * 60,
    select: records => buildCharacterHits(records.map(toCharacterSummary)),
  });

  const {
    data: campaignSearchData = { hits: EMPTY_HITS, battleRefs: [] },
    isLoading: campaignsLoading,
  } = useQuery({
    queryKey: [...campaignKeys.all, 'list'] as const,
    queryFn: listCampaigns,
    enabled: active && isAuthenticated,
    staleTime: 1000 * 60,
    select: campaigns => ({
      hits: buildCampaignHits(campaigns),
      battleRefs: collectCampaignBattleRefs(campaigns),
    }),
  });

  const { data: myHomebrewHits = [], isLoading: myHomebrewLoading } = useQuery({
    queryKey: homebrewKeys.myContent({
      limit: 200,
      sortBy: 'updated_at',
      sortOrder: 'desc',
    }),
    queryFn: () =>
      listMyHomebrewContent({
        limit: 200,
        sortBy: 'updated_at',
        sortOrder: 'desc',
      }),
    enabled: active && isAuthenticated,
    staleTime: 1000 * 60 * 2,
    select: result => buildMyHomebrewHits(result.items),
  });

  const { data: standaloneBattles = [], isLoading: encountersLoading } =
    useQuery({
      queryKey: ['standalone-battles'],
      queryFn: listStandaloneBattles,
      enabled: active && isAuthenticated,
      staleTime: 1000 * 60,
    });

  const resolvedEncounterHits = React.useMemo(
    () =>
      isAuthenticated
        ? buildEncounterHits(standaloneBattles, campaignSearchData.battleRefs)
        : EMPTY_HITS,
    [isAuthenticated, standaloneBattles, campaignSearchData.battleRefs]
  );

  const { data: publicHomebrewHits = [], isFetching: publicHomebrewLoading } =
    useQuery({
      queryKey: homebrewKeys.publicContent({
        search: trimmedQuery,
        limit: 12,
      }),
      queryFn: () =>
        listPublicHomebrewContent({ search: trimmedQuery, limit: 12 }),
      enabled: active && trimmedQuery.length >= 2,
      staleTime: 1000 * 60,
      placeholderData: keepPreviousData,
      select: result => buildPublicHomebrewHits(result.items),
    });

  const userHits = React.useMemo(() => {
    if (!isAuthenticated) return EMPTY_HITS;
    return [
      ...characters,
      ...campaignSearchData.hits,
      ...myHomebrewHits,
      ...resolvedEncounterHits,
    ];
  }, [
    isAuthenticated,
    characters,
    campaignSearchData.hits,
    myHomebrewHits,
    resolvedEncounterHits,
  ]);

  const pools = React.useMemo<GlobalSearchPools>(
    () => ({
      static: staticHits as GlobalSearchHit[],
      reference: referenceHits,
      user: userHits,
    }),
    [staticHits, referenceHits, userHits]
  );

  const search = React.useCallback(
    (searchQuery: string) =>
      searchGlobalPools(
        pools,
        searchQuery,
        searchQuery.trim().length >= 2 ? publicHomebrewHits : EMPTY_HITS
      ),
    [pools, publicHomebrewHits]
  );

  return {
    search,
    referencesLoading,
    referencesReady: referenceHits.length > 0,
    userContentLoading:
      isAuthenticated &&
      (charactersLoading ||
        campaignsLoading ||
        myHomebrewLoading ||
        encountersLoading),
    publicHomebrewLoading,
    loadReferences,
  };
}
