import type { FilterChip, ListGroup } from '@/components/references/browser';
import { searchFilterItems } from '@/components/references/browser/filter-utils';
import type { DomainCard } from '@/lib/schemas/domains';

export function getCardId(card: DomainCard): string {
  return `${card.domain}-${card.name}`;
}

/** @public Used via dynamic import in global-search/load-reference-hits. */
export function getDomainCardSearchText(card: DomainCard): string {
  return [
    card.name,
    card.description,
    card.domain,
    card.type,
    String(card.level),
  ]
    .join(' ')
    .toLowerCase();
}

export function groupByDomain(cards: DomainCard[]): ListGroup<DomainCard>[] {
  const groups: Record<string, DomainCard[]> = {};
  for (const card of cards) {
    if (!groups[card.domain]) groups[card.domain] = [];
    groups[card.domain].push(card);
  }
  return Object.entries(groups)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([label, items]) => ({ label, items }));
}

export function generateDomainCardFilterChips(
  items: DomainCard[],
  activeFilters: Set<string>
): FilterChip[] {
  const chips: FilterChip[] = [];
  const domainCounts: Record<string, number> = {};
  const typeCounts: Record<string, number> = {};
  const levelCounts: Record<string, number> = {};

  for (const card of items) {
    domainCounts[card.domain] = (domainCounts[card.domain] ?? 0) + 1;
    typeCounts[card.type] = (typeCounts[card.type] ?? 0) + 1;
    levelCounts[String(card.level)] =
      (levelCounts[String(card.level)] ?? 0) + 1;
  }

  for (const domain of Object.keys(domainCounts).sort()) {
    const count = domainCounts[domain];
    chips.push({
      id: `domain:${domain}`,
      label: `${domain} (${count})`,
      active: activeFilters.has(`domain:${domain}`),
    });
  }

  for (const type of Object.keys(typeCounts).sort()) {
    chips.push({
      id: `type:${type}`,
      label: `${type} (${typeCounts[type]})`,
      active: activeFilters.has(`type:${type}`),
    });
  }

  for (let level = 1; level <= 10; level++) {
    const count = levelCounts[String(level)];
    if (count) {
      chips.push({
        id: `level:${level}`,
        label: `Lvl ${level} (${count})`,
        active: activeFilters.has(`level:${level}`),
      });
    }
  }

  return chips;
}

export function filterDomainCards(
  items: DomainCard[],
  search: string,
  activeFilters: Set<string>
): DomainCard[] {
  const domains = new Set<string>();
  const types = new Set<string>();
  const levels = new Set<string>();

  for (const id of activeFilters) {
    const [type, ...rest] = id.split(':');
    const value = rest.join(':');
    if (type === 'domain') domains.add(value);
    if (type === 'type') types.add(value);
    if (type === 'level') levels.add(value);
  }

  const chipFiltered = items.filter(card => {
    if (domains.size > 0 && !domains.has(card.domain)) return false;
    if (types.size > 0 && !types.has(card.type)) return false;
    if (levels.size > 0 && !levels.has(String(card.level))) return false;
    return true;
  });

  if (!search.trim()) return chipFiltered;

  return searchFilterItems(
    chipFiltered,
    search,
    getDomainCardSearchText,
    getCardId
  ).items;
}

export function getDomainCardCopyText(card: DomainCard): string {
  return `${card.name}\nLevel ${card.level} \u00b7 ${card.type} \u00b7 ${card.domain}\n\n${card.description}`;
}
