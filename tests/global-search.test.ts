import { describe, expect, it } from 'vitest';

import { flattenNavLinksForSearch } from '@/components/navbar/nav-links';
import { buildStaticGlobalSearchHits } from '@/lib/global-search/catalog-static';
import { searchGlobalHits } from '@/lib/global-search/search-hits';

describe('global search static catalog', () => {
  const hits = buildStaticGlobalSearchHits(flattenNavLinksForSearch([]));

  it('includes rules sections and navigation destinations', () => {
    expect(hits.some(hit => hit.category === 'rules-section')).toBe(true);
    expect(hits.some(hit => hit.to === '/')).toBe(true);
  });

  it('finds hope rules content from a natural-language query', () => {
    const { hits: results } = searchGlobalHits(hits, 'how does hope work');

    expect(results.length).toBeGreaterThan(0);
    expect(
      results.some(
        hit =>
          hit.category === 'rules-section' ||
          hit.category === 'rules-page' ||
          hit.category === 'guide'
      )
    ).toBe(true);
  });

  it('finds equipment browser from gear-related queries', () => {
    const { hits: results } = searchGlobalHits(hits, 'weapons armor tier');

    expect(
      results.some(
        hit =>
          hit.to === '/references/equipment' ||
          hit.category === 'reference-page'
      )
    ).toBe(true);
  });
});
