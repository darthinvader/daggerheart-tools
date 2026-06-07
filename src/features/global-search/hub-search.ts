import { getStaticGlobalSearchHits } from '@/features/global-search/static-hits';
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
