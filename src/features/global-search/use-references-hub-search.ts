import * as React from 'react';

import {
  buildReferencesHubCatalog,
  type ReferencesHubAudience,
  searchReferencesHub,
} from '@/features/global-search/hub-search';
import { loadReferenceSearchHits } from '@/features/global-search/load-reference-hits';

export function useReferencesHubSearch(audience: ReferencesHubAudience) {
  const [referenceHits, setReferenceHits] = React.useState<
    Awaited<ReturnType<typeof loadReferenceSearchHits>>
  >([]);
  const [referencesLoading, setReferencesLoading] = React.useState(false);
  const loadStartedRef = React.useRef(false);

  const loadReferences = React.useCallback(() => {
    if (loadStartedRef.current && referenceHits.length > 0) return;
    loadStartedRef.current = true;
    setReferencesLoading(true);
    void loadReferenceSearchHits()
      .then(setReferenceHits)
      .finally(() => setReferencesLoading(false));
  }, [referenceHits.length]);

  React.useEffect(() => {
    loadReferences();
  }, [loadReferences]);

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
    referencesReady: referenceHits.length > 0,
    loadReferences,
  };
}
