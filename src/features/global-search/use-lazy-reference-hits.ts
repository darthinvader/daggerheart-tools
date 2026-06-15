import * as React from 'react';

import { loadReferenceSearchHits } from '@/features/global-search/load-reference-hits';
import type { GlobalSearchHit } from '@/lib/global-search/types';

const EMPTY_HITS: GlobalSearchHit[] = [];

interface UseLazyReferenceHitsOptions {
  /** Eagerly start loading on mount. */
  autoLoad?: boolean;
}

export function useLazyReferenceHits({
  autoLoad = false,
}: UseLazyReferenceHitsOptions = {}) {
  const [referenceHits, setReferenceHits] =
    React.useState<GlobalSearchHit[]>(EMPTY_HITS);
  const [referencesLoading, setReferencesLoading] = React.useState(false);
  const loadStartedRef = React.useRef(false);

  const loadReferences = React.useCallback(() => {
    if (loadStartedRef.current || referenceHits.length > 0) return;
    loadStartedRef.current = true;
    setReferencesLoading(true);
    void loadReferenceSearchHits()
      .then(setReferenceHits)
      .finally(() => setReferencesLoading(false));
  }, [referenceHits.length]);

  React.useEffect(() => {
    if (autoLoad) loadReferences();
  }, [autoLoad, loadReferences]);

  return {
    referenceHits,
    referencesLoading,
    referencesReady: referenceHits.length > 0,
    loadReferences,
  };
}
