import {
  filterBySearchText,
  matchesFilterSet,
  parseFilterChips,
} from '@/components/references/browser/filter-utils';
import { TIERS } from '@/lib/constants';
import type { loadEnvironments } from '@/lib/data/reference-loaders';
import type { Environment } from '@/lib/schemas/environments';

import { typeOrder } from './constants';

export type EnvironmentItem = Awaited<
  ReturnType<typeof loadEnvironments>
>[number];

export function formatFeature(feature: Environment['features'][number]) {
  if (typeof feature === 'string') return feature;
  const type = feature.type ? `${feature.type}: ` : '';
  return `${feature.name} — ${type}${feature.description}`;
}

export function formatDifficulty(difficulty: Environment['difficulty']) {
  return typeof difficulty === 'number' ? difficulty : difficulty;
}

export function getEnvironmentId(environment: EnvironmentItem): string {
  return environment.name;
}

/** @public Used via dynamic import in global-search/load-reference-hits. */
export function getEnvironmentSearchText(environment: EnvironmentItem) {
  const impulses = environment.impulses.join(' ').toLowerCase();
  const adversaries = environment.potentialAdversaries.join(' ').toLowerCase();
  const features = environment.features
    .map(feature => formatFeature(feature).toLowerCase())
    .join(' ');
  return [
    environment.name,
    environment.description,
    environment.type,
    impulses,
    adversaries,
    features,
  ]
    .join(' ')
    .toLowerCase();
}

export function getEnvironmentCopyText(environment: EnvironmentItem): string {
  const lines: string[] = [];
  lines.push(environment.name);
  lines.push(
    `Tier ${environment.tier} · ${environment.type} · Difficulty ${formatDifficulty(environment.difficulty)}`
  );
  lines.push('');
  lines.push(environment.description);
  if (environment.impulses.length > 0) {
    lines.push('');
    lines.push('Impulses:');
    lines.push(...environment.impulses.map(i => `• ${i}`));
  }
  if (environment.features.length > 0) {
    lines.push('');
    lines.push('Features:');
    lines.push(...environment.features.map(f => `• ${formatFeature(f)}`));
  }
  if (environment.potentialAdversaries.length > 0) {
    lines.push('');
    lines.push(
      `Potential Adversaries: ${environment.potentialAdversaries.join(', ')}`
    );
  }
  return lines.join('\n');
}

export function filterEnvironments(
  items: EnvironmentItem[],
  search: string,
  activeFilters: Set<string>
) {
  const { tier: activeTiers, type: activeTypes } = parseFilterChips(
    activeFilters,
    ['tier', 'type']
  );

  const filtered = items.filter(
    environment =>
      matchesFilterSet(activeTiers, environment.tier) &&
      matchesFilterSet(activeTypes, environment.type)
  );

  return filterBySearchText(
    filtered,
    search,
    getEnvironmentSearchText,
    undefined,
    getEnvironmentId
  );
}

export function generateEnvironmentFilterChips(
  _items: EnvironmentItem[],
  activeFilters: Set<string>
) {
  const chips = [];
  for (const tier of TIERS) {
    chips.push({
      id: `tier:${tier}`,
      label: `Tier ${tier}`,
      active: activeFilters.has(`tier:${tier}`),
    });
  }
  for (const type of typeOrder) {
    chips.push({
      id: `type:${type}`,
      label: type,
      active: activeFilters.has(`type:${type}`),
    });
  }
  return chips;
}

export function groupEnvironments(items: EnvironmentItem[]) {
  const groups: Record<string, EnvironmentItem[]> = {};
  for (const item of items) {
    const key = item.type;
    if (!groups[key]) groups[key] = [];
    groups[key].push(item);
  }
  return typeOrder
    .map(key => ({ label: key, items: groups[key] ?? [] }))
    .filter(g => g.items.length > 0);
}
