import * as React from 'react';

import {
  defaultNavLinks,
  flattenNavLinksForSearch,
} from '@/components/navbar/nav-links';
import { useAuth } from '@/components/providers';
import { useCampaigns } from '@/features/campaigns/use-campaign-query';
import { useCharactersQuery } from '@/features/characters/use-characters-query';
import { buildStaticGlobalSearchHits } from '@/lib/global-search/catalog-static';
import { searchGlobalHits } from '@/lib/global-search/search-hits';
import type { GlobalSearchHit } from '@/lib/global-search/types';

import { loadReferenceSearchHits } from './load-reference-hits';

function buildCharacterHits(
  characters: Array<{
    id: string;
    name: string;
    className: string;
    subclass: string;
    ancestry: string;
    community: string;
    level: number;
    deletedAt?: string | null;
  }>
): GlobalSearchHit[] {
  return characters
    .filter(character => !character.deletedAt)
    .map(character => {
      const subtitle = [
        character.className,
        character.subclass,
        character.ancestry,
        `Level ${character.level}`,
      ]
        .filter(Boolean)
        .join(' · ');

      return {
        id: `char:${character.id}`,
        category: 'character' as const,
        title: character.name,
        subtitle,
        searchText: [
          character.name,
          character.className,
          character.subclass,
          character.ancestry,
          character.community,
        ]
          .join(' ')
          .toLowerCase(),
        to: '/character/$characterId',
        params: { characterId: character.id },
      };
    });
}

function buildCampaignHits(
  campaigns: Array<{
    id: string;
    name: string;
    frame: {
      pitch: string;
      themes: string[];
      name: string;
    };
  }>
): GlobalSearchHit[] {
  return campaigns.map(campaign => ({
    id: `campaign:${campaign.id}`,
    category: 'campaign' as const,
    title: campaign.name,
    subtitle: campaign.frame.pitch || campaign.frame.name,
    searchText: [
      campaign.name,
      campaign.frame.name,
      campaign.frame.pitch,
      ...campaign.frame.themes,
    ]
      .join(' ')
      .toLowerCase(),
    to: '/gm/campaigns/$id',
    params: { id: campaign.id },
  }));
}

export function useGlobalSearch() {
  const { isAuthenticated } = useAuth();
  const { data: characters = [] } = useCharactersQuery();
  const { data: campaigns = [] } = useCampaigns();

  const staticHits = React.useMemo(
    () =>
      buildStaticGlobalSearchHits(flattenNavLinksForSearch(defaultNavLinks)),
    []
  );

  const [referenceHits, setReferenceHits] = React.useState<GlobalSearchHit[]>(
    []
  );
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

  const userHits = React.useMemo(() => {
    if (!isAuthenticated) return [];
    return [...buildCharacterHits(characters), ...buildCampaignHits(campaigns)];
  }, [isAuthenticated, characters, campaigns]);

  const catalog = React.useMemo(
    () => [...staticHits, ...referenceHits, ...userHits],
    [staticHits, referenceHits, userHits]
  );

  const search = React.useCallback(
    (query: string) => searchGlobalHits(catalog, query),
    [catalog]
  );

  return {
    search,
    catalogSize: catalog.length,
    referencesLoading,
    referencesReady: referenceHits.length > 0,
    loadReferences,
  };
}
