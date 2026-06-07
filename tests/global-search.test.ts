import { describe, expect, it } from 'vitest';

import { flattenNavLinksForSearch } from '@/components/navbar/nav-links';
import { buildStaticGlobalSearchHits } from '@/lib/global-search/catalog-static';
import {
  searchGlobalHits,
  searchGlobalPools,
} from '@/lib/global-search/search-hits';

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

  it('searches segmented pools without merging indexes', () => {
    const staticOnly = hits.filter(hit => hit.category !== 'reference-item');
    const referenceOnly = hits.filter(hit => hit.category === 'rules-section');

    const { hits: results } = searchGlobalPools(
      {
        static: staticOnly,
        reference: referenceOnly,
        user: [],
      },
      'hope'
    );

    expect(results.length).toBeGreaterThan(0);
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

  it('ranks SRD entries with title matches above navigation noise', () => {
    const referenceHits = [
      {
        id: 'adv:horde-captain',
        category: 'reference-item' as const,
        title: 'Horde Captain',
        subtitle: 'Adversary',
        searchText: 'horde captain bruiser tier 2 adversary',
        to: '/references/adversaries',
        search: { q: 'horde captain' },
      },
      {
        id: 'nav:home',
        category: 'navigation' as const,
        title: 'Home',
        searchText: 'home dashboard overview horde of links',
        to: '/',
      },
    ];

    const { hits: results } = searchGlobalPools(
      { static: [referenceHits[1]], reference: [referenceHits[0]], user: [] },
      'horde'
    );

    expect(results[0]?.title).toBe('Horde Captain');
  });
});
