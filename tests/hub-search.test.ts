import { describe, expect, it } from 'vitest';

import { flattenNavLinksForSearch } from '@/components/navbar/nav-links';
import {
  buildReferencesHubCatalog,
  buildRulesHubCatalog,
  searchReferencesHub,
  searchRulesHub,
} from '@/features/global-search/hub-search';
import { matchesAudience } from '@/lib/data/rules/rules-meta';
import { buildStaticGlobalSearchHits } from '@/lib/global-search/catalog-static';
import {
  isReferencesHubHit,
  isRulesHubHit,
} from '@/lib/global-search/hub-scopes';

describe('hub search scopes', () => {
  const staticHits = buildStaticGlobalSearchHits(flattenNavLinksForSearch([]));

  it('keeps rules and reference hub catalogs separate', () => {
    const rulesCatalog = buildRulesHubCatalog('all', matchesAudience);
    const refsCatalog = buildReferencesHubCatalog('all');

    expect(rulesCatalog.every(isRulesHubHit)).toBe(true);
    expect(refsCatalog.every(isReferencesHubHit)).toBe(true);
    expect(rulesCatalog.some(hit => hit.category === 'navigation')).toBe(false);
    expect(refsCatalog.some(hit => hit.category === 'rules-section')).toBe(
      false
    );
  });

  it('finds hope in rules hub search', () => {
    const { hits } = searchRulesHub('hope', 'all', matchesAudience);

    expect(hits.length).toBeGreaterThan(0);
    expect(hits.every(isRulesHubHit)).toBe(true);
  });

  it('finds equipment browser in references hub search', () => {
    const { hits } = searchReferencesHub('weapons armor', 'all');

    expect(hits.length).toBeGreaterThan(0);
    expect(hits.every(isReferencesHubHit)).toBe(true);
    expect(hits.some(hit => hit.to === '/references/equipment')).toBe(true);
  });

  it('does not leak navigation hits into scoped catalogs', () => {
    expect(staticHits.some(hit => hit.category === 'navigation')).toBe(true);

    const { hits: rulesResults } = searchRulesHub(
      'home',
      'all',
      matchesAudience
    );
    expect(rulesResults.some(hit => hit.to === '/')).toBe(false);
  });
});
