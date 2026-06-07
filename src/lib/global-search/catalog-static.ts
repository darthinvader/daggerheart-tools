import {
  REFERENCE_GLOSSARY_CHIPS,
  REFERENCE_QUICK_LINKS,
  REFERENCE_SUGGESTED_SEARCHES,
  RULES_GLOSSARY_CHIPS,
  RULES_QUICK_LINKS,
  RULES_SUGGESTED_SEARCHES,
} from '@/lib/data/hub-onboarding';
import { RULES_INDEX_CARDS } from '@/lib/data/rules/rules-content';
import {
  buildRulesSearchIndex,
  getPageKeyFromCard,
} from '@/lib/data/rules/rules-meta';

import type { GlobalSearchHit } from './types';

const RULES_SECTION_HITS = buildRulesSearchIndex();

export interface NavSearchDestination {
  label: string;
  to: string;
  group: string;
}

const REFERENCE_BROWSER_PAGES: Array<{
  title: string;
  description: string;
  to: string;
}> = [
  {
    title: 'Equipment',
    description: 'Weapons, armor, and wheelchairs by tier.',
    to: '/references/equipment',
  },
  {
    title: 'Classes & Subclasses',
    description: 'Classes, subclasses, domains, and progression.',
    to: '/references/classes',
  },
  {
    title: 'Ancestries',
    description: 'Species, heritage traits, and features.',
    to: '/references/ancestries',
  },
  {
    title: 'Communities',
    description: 'Backgrounds, bonds, and community features.',
    to: '/references/communities',
  },
  {
    title: 'Domain Cards',
    description: 'Spells and abilities by domain and level.',
    to: '/references/domain-cards',
  },
  {
    title: 'Inventory Items',
    description: 'Consumables, potions, relics, and recipes.',
    to: '/references/inventory',
  },
  {
    title: 'Adversaries',
    description: 'Enemy stat blocks by tier and role.',
    to: '/references/adversaries',
  },
  {
    title: 'Environments',
    description: 'Scene hazards, impulses, and features.',
    to: '/references/environments',
  },
  {
    title: 'GM Moves',
    description: 'Soft, medium, and hard GM reactions.',
    to: '/references/gm-moves',
  },
];

const EXTRA_PAGES: NavSearchDestination[] = [
  { label: 'Home', to: '/', group: 'Navigation' },
  { label: 'Session scheduling', to: '/schedule/', group: 'Navigation' },
  { label: 'Sign in', to: '/login', group: 'Navigation' },
];

function hubLinkHit(
  link: {
    label: string;
    hint?: string;
    to: string;
    search?: Record<string, string | undefined>;
  },
  idPrefix: string
): GlobalSearchHit {
  const searchText = [link.label, link.hint ?? ''].join(' ').toLowerCase();
  return {
    id: `${idPrefix}:${link.to}:${link.label}`,
    category: 'guide',
    title: link.label,
    subtitle: link.hint,
    searchText,
    to: link.to,
    search: link.search,
  };
}

function glossaryHit(
  chip: {
    term: string;
    hint: string;
    to: string;
    search?: Record<string, string | undefined>;
  },
  idPrefix: string
): GlobalSearchHit {
  return {
    id: `${idPrefix}:${chip.term}`,
    category: 'guide',
    title: chip.term,
    subtitle: chip.hint,
    searchText: [chip.term, chip.hint].join(' ').toLowerCase(),
    to: chip.to,
    search: chip.search,
  };
}

/** Small, eager index: nav, hubs, rules topics/sections, SRD browser pages. */
export function buildStaticGlobalSearchHits(
  navDestinations: NavSearchDestination[]
): GlobalSearchHit[] {
  const hits: GlobalSearchHit[] = [];

  for (const dest of [...navDestinations, ...EXTRA_PAGES]) {
    hits.push({
      id: `nav:${dest.to}`,
      category: 'navigation',
      title: dest.label,
      subtitle: dest.group,
      searchText: [dest.label, dest.group, dest.to].join(' ').toLowerCase(),
      to: dest.to,
    });
  }

  for (const link of RULES_QUICK_LINKS) {
    hits.push(hubLinkHit(link, 'rules-guide'));
  }
  for (const link of REFERENCE_QUICK_LINKS) {
    hits.push(hubLinkHit(link, 'ref-guide'));
  }
  for (const chip of RULES_GLOSSARY_CHIPS) {
    hits.push(glossaryHit(chip, 'rules-gloss'));
  }
  for (const chip of REFERENCE_GLOSSARY_CHIPS) {
    hits.push(glossaryHit(chip, 'ref-gloss'));
  }

  for (const term of RULES_SUGGESTED_SEARCHES) {
    hits.push({
      id: `rules-suggest:${term}`,
      category: 'guide',
      title: term,
      subtitle: 'Suggested rules search',
      searchText: term.toLowerCase(),
      to: '/rules/',
      search: { q: term },
    });
  }

  for (const item of REFERENCE_SUGGESTED_SEARCHES) {
    hits.push({
      id: `ref-suggest:${item.label}`,
      category: 'guide',
      title: item.label,
      subtitle: 'Suggested SRD search',
      searchText: item.label.toLowerCase(),
      to: item.to,
      search: { ...item.search },
    });
  }

  for (const card of RULES_INDEX_CARDS) {
    const pageId = getPageKeyFromCard(card);
    hits.push({
      id: `rules-page:${pageId}`,
      category: 'rules-page',
      title: card.title,
      subtitle: card.description,
      searchText: [card.title, card.description, pageId]
        .join(' ')
        .toLowerCase(),
      to: card.to,
    });
  }

  for (const section of RULES_SECTION_HITS) {
    hits.push({
      id: `rules-section:${section.pageId}:${section.sectionId}`,
      category: 'rules-section',
      title: section.sectionTitle,
      subtitle: `${section.pageTitle} — ${section.snippet}`,
      searchText: [section.pageTitle, section.sectionTitle, section.snippet]
        .join(' ')
        .toLowerCase(),
      to: section.to,
      search: { section: section.sectionId, view: 'read' },
    });
  }

  for (const page of REFERENCE_BROWSER_PAGES) {
    hits.push({
      id: `ref-page:${page.to}`,
      category: 'reference-page',
      title: page.title,
      subtitle: page.description,
      searchText: [page.title, page.description, page.to]
        .join(' ')
        .toLowerCase(),
      to: page.to,
    });
  }

  return hits;
}
