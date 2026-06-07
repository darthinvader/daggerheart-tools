import {
  defaultNavLinks,
  flattenNavLinksForSearch,
} from '@/components/navbar/nav-links';
import { buildStaticGlobalSearchHits } from '@/lib/global-search/catalog-static';
import type { GlobalSearchHit } from '@/lib/global-search/types';

const STATIC_GLOBAL_SEARCH_HITS = buildStaticGlobalSearchHits(
  flattenNavLinksForSearch(defaultNavLinks)
);

/** Built once per session — shared across hook instances and searches. */
export function getStaticGlobalSearchHits(): readonly GlobalSearchHit[] {
  return STATIC_GLOBAL_SEARCH_HITS;
}
