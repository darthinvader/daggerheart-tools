import type { GlobalSearchCategory, GlobalSearchHit } from './types';

export type RulesHubAudience = 'all' | 'player' | 'gm' | 'both';
export type ReferencesHubAudience = 'all' | 'player' | 'gm';

const GM_REFERENCE_PREFIXES = [
  '/references/adversaries',
  '/references/environments',
  '/references/gm-moves',
] as const;

export const RULES_HUB_GROUP_ORDER: GlobalSearchCategory[] = [
  'rules-page',
  'rules-section',
  'guide',
];

export const REFERENCES_HUB_GROUP_ORDER: GlobalSearchCategory[] = [
  'reference-item',
  'reference-page',
  'guide',
];

function isGmReferenceHit(hit: GlobalSearchHit): boolean {
  return GM_REFERENCE_PREFIXES.some(prefix => hit.to.startsWith(prefix));
}

export function rulesPageIdFromHit(hit: GlobalSearchHit): string | null {
  if (hit.category === 'rules-page') {
    return hit.id.replace('rules-page:', '');
  }
  if (hit.category === 'rules-section') {
    return hit.id.replace('rules-section:', '').split(':')[0] ?? null;
  }
  return null;
}

export function matchesRulesHubAudience(
  hit: GlobalSearchHit,
  audience: RulesHubAudience,
  matchesAudience: (pageId: string, filter: RulesHubAudience) => boolean
): boolean {
  if (audience === 'all') return true;
  const pageId = rulesPageIdFromHit(hit);
  if (!pageId) return true;
  return matchesAudience(pageId, audience);
}

export function matchesReferencesHubAudience(
  hit: GlobalSearchHit,
  audience: ReferencesHubAudience
): boolean {
  if (audience === 'all') return true;
  const isGm = isGmReferenceHit(hit);
  if (audience === 'gm') return isGm;
  return !isGm;
}

export function isRulesHubHit(hit: GlobalSearchHit): boolean {
  if (hit.category === 'rules-page' || hit.category === 'rules-section') {
    return true;
  }
  if (hit.category === 'guide') {
    return hit.id.startsWith('rules-') || hit.to.startsWith('/rules');
  }
  return false;
}

export function isReferencesHubHit(hit: GlobalSearchHit): boolean {
  if (hit.category === 'reference-page' || hit.category === 'reference-item') {
    return true;
  }
  if (hit.category === 'guide') {
    return hit.id.startsWith('ref-') || hit.to.startsWith('/references');
  }
  return false;
}

export function groupHubSearchHits(
  hits: GlobalSearchHit[],
  scope: 'rules' | 'references'
) {
  const order =
    scope === 'rules' ? RULES_HUB_GROUP_ORDER : REFERENCES_HUB_GROUP_ORDER;
  const groups = new Map<GlobalSearchCategory, GlobalSearchHit[]>();

  for (const hit of hits) {
    const bucket = groups.get(hit.category) ?? [];
    bucket.push(hit);
    groups.set(hit.category, bucket);
  }

  return order.flatMap(category => {
    const items = groups.get(category);
    if (!items?.length) return [];
    return [{ category, items }];
  });
}
