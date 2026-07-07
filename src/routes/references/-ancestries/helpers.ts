import { filterBySearchText } from '@/components/references/browser/filter-utils';
import type { loadAncestries } from '@/lib/data/reference-loaders';

export type Ancestry = Awaited<ReturnType<typeof loadAncestries>>[number];
export type SortKey = 'name' | 'primary' | 'secondary';

export const SORTERS: Record<SortKey, (a: Ancestry, b: Ancestry) => number> = {
  name: (a, b) => a.name.localeCompare(b.name),
  primary: (a, b) => a.primaryFeature.name.localeCompare(b.primaryFeature.name),
  secondary: (a, b) =>
    a.secondaryFeature.name.localeCompare(b.secondaryFeature.name),
};

export function getAncestryId(ancestry: Ancestry): string {
  return ancestry.name;
}

/** @public Used via dynamic import in global-search/load-reference-hits. */
export function getAncestrySearchText(ancestry: Ancestry): string {
  return [
    ancestry.name,
    ancestry.description,
    ancestry.primaryFeature.name,
    ancestry.primaryFeature.description,
    ancestry.secondaryFeature.name,
    ancestry.secondaryFeature.description,
  ]
    .join(' ')
    .toLowerCase();
}

export function filterAncestries(
  items: Ancestry[],
  search: string
): Ancestry[] {
  return filterBySearchText(
    items,
    search,
    getAncestrySearchText,
    undefined,
    getAncestryId
  );
}

export function getAncestryCopyText(ancestry: Ancestry): string {
  const lines: string[] = [];
  lines.push(ancestry.name);
  lines.push(`${ancestry.heightRange} · ${ancestry.lifespan}`);
  lines.push('');
  lines.push(ancestry.description);
  lines.push('');
  lines.push(`Primary Feature: ${ancestry.primaryFeature.name}`);
  lines.push(ancestry.primaryFeature.description);
  lines.push('');
  lines.push(`Secondary Feature: ${ancestry.secondaryFeature.name}`);
  lines.push(ancestry.secondaryFeature.description);
  return lines.join('\n');
}
