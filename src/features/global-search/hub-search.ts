import {
  defaultNavLinks,
  flattenNavLinksForSearch,
} from '@/components/navbar/nav-links';
import { buildStaticGlobalSearchHits } from '@/lib/global-search/catalog-static';
import {
  isReferencesHubHit,
  isRulesHubHit,
  matchesReferencesHubAudience,
  matchesRulesHubAudience,
  type ReferencesHubAudience,
  type RulesHubAudience,
} from '@/lib/global-search/hub-scopes';
import { searchGlobalHits } from '@/lib/global-search/search-hits';
import type { GlobalSearchHit } from '@/lib/global-search/types';

export type { ReferencesHubAudience, RulesHubAudience };

const STATIC_GLOBAL_SEARCH_HITS = buildStaticGlobalSearchHits(
  flattenNavLinksForSearch(defaultNavLinks)
);

/** Built once per session — shared across hook instances and searches. */
export function getStaticGlobalSearchHits(): readonly GlobalSearchHit[] {
  return STATIC_GLOBAL_SEARCH_HITS;
}

export function buildRulesHubCatalog(
  audience: RulesHubAudience,
  matchesAudience: (pageId: string, filter: RulesHubAudience) => boolean
): GlobalSearchHit[] {
  return getStaticGlobalSearchHits().filter(
    hit =>
      isRulesHubHit(hit) &&
      matchesRulesHubAudience(hit, audience, matchesAudience)
  );
}

export function buildReferencesHubCatalog(
  audience: ReferencesHubAudience,
  referenceItems: GlobalSearchHit[] = []
): GlobalSearchHit[] {
  const staticHits = getStaticGlobalSearchHits().filter(
    hit =>
      isReferencesHubHit(hit) && matchesReferencesHubAudience(hit, audience)
  );
  const itemHits = referenceItems.filter(
    hit =>
      hit.category === 'reference-item' &&
      matchesReferencesHubAudience(hit, audience)
  );
  return [...staticHits, ...itemHits];
}

export function searchRulesHub(
  query: string,
  audience: RulesHubAudience,
  matchesAudience: (pageId: string, filter: RulesHubAudience) => boolean,
  limit = 48
) {
  const catalog = buildRulesHubCatalog(audience, matchesAudience);
  return searchGlobalHits(catalog, query, limit);
}

export function searchReferencesHub(
  query: string,
  audience: ReferencesHubAudience,
  referenceItems: GlobalSearchHit[] = [],
  limit = 48
) {
  const catalog = buildReferencesHubCatalog(audience, referenceItems);
  return searchGlobalHits(catalog, query, limit);
}
