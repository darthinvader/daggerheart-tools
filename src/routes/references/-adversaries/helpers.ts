import {
  buildTierFilterChips,
  filterBySearchText,
  matchesFilterSet,
  parseFilterChips,
} from '@/components/references/browser/filter-utils';
import { TIERS } from '@/lib/constants';
import type { Adversary } from '@/lib/schemas/adversaries';

import { ADVERSARY_ROLES } from './constants';

export type AdversaryItem = Adversary;

const adversarySearchCache = new WeakMap<AdversaryItem, string>();

export function formatThresholds(thresholds: Adversary['thresholds']) {
  if (typeof thresholds === 'string') return thresholds;
  const major = thresholds.major ?? '—';
  const severe = thresholds.severe ?? '—';
  const massive =
    typeof thresholds.massive === 'number'
      ? thresholds.massive
      : typeof thresholds.severe === 'number'
        ? thresholds.severe * 2
        : '—';
  return `${major}/${severe}/${massive}`;
}

function formatExperience(exp: Adversary['experiences'][number]) {
  if (typeof exp === 'string') return exp;
  const bonus = exp.bonus >= 0 ? `+${exp.bonus}` : `${exp.bonus}`;
  const description = exp.description ? ` — ${exp.description}` : '';
  return `${exp.name} ${bonus}${description}`;
}

function formatFeature(feature: Adversary['features'][number]) {
  if (typeof feature === 'string') return feature;
  const type = feature.type ? `${feature.type}: ` : '';
  return `${feature.name} — ${type}${feature.description}`;
}

export interface ParsedFeature {
  name: string;
  type?: string;
  description: string;
}

export function parseFeature(
  feature: Adversary['features'][number]
): ParsedFeature {
  if (typeof feature === 'string') {
    const match = feature.match(/^(.+?)\s*-\s*([^:]+):\s*(.+)$/);
    if (match) {
      return {
        name: match[1].trim(),
        type: match[2].trim(),
        description: match[3].trim(),
      };
    }
    return { name: feature, description: '' };
  }
  return {
    name: feature.name,
    type: feature.type,
    description: feature.description,
  };
}

export interface ParsedExperience {
  name: string;
  bonus?: string;
  description?: string;
}

export function parseExperience(
  exp: Adversary['experiences'][number]
): ParsedExperience {
  if (typeof exp === 'string') {
    const match = exp.match(/^(.+?)\s*([+-]\d+)\s*$/);
    if (match) {
      return { name: match[1].trim(), bonus: match[2] };
    }
    return { name: exp };
  }
  const bonus = exp.bonus >= 0 ? `+${exp.bonus}` : `${exp.bonus}`;
  return {
    name: exp.name,
    bonus,
    description: exp.description,
  };
}

/** @public Used via dynamic import in global-search/load-reference-hits. */
export function getAdversarySearchText(adversary: AdversaryItem) {
  const cached = adversarySearchCache.get(adversary);
  if (cached) return cached;

  const experiences = adversary.experiences
    .map(exp => formatExperience(exp).toLowerCase())
    .join(' ');
  const features = adversary.features
    .map(feature => formatFeature(feature).toLowerCase())
    .join(' ');
  const text = [
    adversary.name,
    adversary.description,
    adversary.motivesAndTactics,
    adversary.role,
    adversary.attack.name,
    experiences,
    features,
  ]
    .join(' ')
    .toLowerCase();
  adversarySearchCache.set(adversary, text);
  return text;
}

export function getAdversaryId(adversary: AdversaryItem): string {
  return adversary.name;
}

export function getAdversaryCopyText(adversary: AdversaryItem): string {
  const lines: string[] = [];
  lines.push(adversary.name);
  lines.push(`Tier ${adversary.tier} · ${adversary.role}`);
  lines.push('');
  lines.push(adversary.description);
  if (adversary.motivesAndTactics) {
    lines.push('');
    lines.push(`Motives & Tactics: ${adversary.motivesAndTactics}`);
  }
  lines.push('');
  lines.push(`Difficulty: ${adversary.difficulty}`);
  lines.push(`Thresholds: ${formatThresholds(adversary.thresholds)}`);
  lines.push(`HP: ${adversary.hp}`);
  lines.push(`Stress: ${adversary.stress}`);
  lines.push('');
  lines.push(
    `Attack: ${adversary.attack.modifier} ${adversary.attack.name} · ${adversary.attack.range} · ${adversary.attack.damage}`
  );
  if (adversary.experiences.length > 0) {
    lines.push('');
    lines.push('Experiences:');
    for (const exp of adversary.experiences) {
      lines.push(`- ${formatExperience(exp)}`);
    }
  }
  if (adversary.features.length > 0) {
    lines.push('');
    lines.push('Features:');
    for (const feature of adversary.features) {
      lines.push(`- ${formatFeature(feature)}`);
    }
  }
  return lines.join('\n');
}

export function filterAdversaries(
  items: AdversaryItem[],
  search: string,
  activeFilters: Set<string>
) {
  const { tier: activeTiers, role: activeRoles } = parseFilterChips(
    activeFilters,
    ['tier', 'role']
  );

  const filtered = items.filter(
    adversary =>
      matchesFilterSet(activeTiers, adversary.tier) &&
      matchesFilterSet(activeRoles, adversary.role)
  );

  return filterBySearchText(
    filtered,
    search,
    getAdversarySearchText,
    adversarySearchCache,
    getAdversaryId,
    adversary => adversary.name.toLowerCase()
  );
}

export function generateAdversaryFilterChips(
  _items: AdversaryItem[],
  activeFilters: Set<string>
) {
  return [
    ...buildTierFilterChips(TIERS, activeFilters),
    ...ADVERSARY_ROLES.map(role => ({
      id: `role:${role}`,
      label: role,
      active: activeFilters.has(`role:${role}`),
    })),
  ];
}

export function groupAdversaries(items: AdversaryItem[]) {
  const groups: Record<string, AdversaryItem[]> = {};
  for (const item of items) {
    const key = `Tier ${item.tier}`;
    if (!groups[key]) groups[key] = [];
    groups[key].push(item);
  }
  const order = ['Tier 1', 'Tier 2', 'Tier 3', 'Tier 4'];
  return order
    .map(key => ({ label: key, items: groups[key] ?? [] }))
    .filter(g => g.items.length > 0);
}
