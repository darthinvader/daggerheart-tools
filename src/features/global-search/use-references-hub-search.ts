import * as React from 'react';

import {
  buildReferencesHubCatalog,
  type ReferencesHubAudience,
  searchReferencesHub,
} from '@/features/global-search/hub-search';
import { useLazyReferenceHits } from '@/features/global-search/use-lazy-reference-hits';

export function useReferencesHubSearch(audience: ReferencesHubAudience) {
  const { referenceHits, referencesLoading, referencesReady, loadReferences } =
    useLazyReferenceHits({ autoLoad: true });

  const catalog = React.useMemo(
    () => buildReferencesHubCatalog(audience, referenceHits),
    [audience, referenceHits]
  );

  const search = React.useCallback(
    (query: string) => searchReferencesHub(query, audience, referenceHits),
    [audience, referenceHits]
  );

  return {
    search,
    catalogSize: catalog.length,
    referencesLoading,
    referencesReady,
    loadReferences,
  };
}
