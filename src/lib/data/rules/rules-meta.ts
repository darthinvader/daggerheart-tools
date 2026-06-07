import type {
  RuleSection,
  RulesIndexCard,
} from '@/lib/data/rules/rules-content';
import { RULES_INDEX_CARDS, RULES_PAGES } from '@/lib/data/rules/rules-content';
import {
  buildSearchIndex,
  searchIndexed,
} from '@/lib/utils/search/inverted-index';

export type RulesAudience = 'player' | 'gm' | 'both';

export interface RulesPageMeta {
  audience: RulesAudience;
  readingMinutes: number;
  referenceLinks?: Array<{ to: string; label: string }>;
}

export const RULES_PAGE_META: Record<string, RulesPageMeta> = {
  'character-creation': {
    audience: 'player',
    readingMinutes: 12,
    referenceLinks: [
      { to: '/references/classes', label: 'Classes & Subclasses' },
      { to: '/references/ancestries', label: 'Ancestries' },
      { to: '/references/communities', label: 'Communities' },
      { to: '/references/equipment', label: 'Starting Equipment' },
    ],
  },
  'core-mechanics': {
    audience: 'both',
    readingMinutes: 18,
    referenceLinks: [
      { to: '/references/domain-cards', label: 'Domain Cards' },
      { to: '/references/gm-moves', label: 'GM Moves' },
    ],
  },
  combat: {
    audience: 'both',
    readingMinutes: 15,
    referenceLinks: [{ to: '/references/equipment', label: 'Weapons & Armor' }],
  },
  'downtime-advancement': {
    audience: 'player',
    readingMinutes: 8,
    referenceLinks: [{ to: '/references/inventory', label: 'Inventory Items' }],
  },
  'gm-guide': {
    audience: 'gm',
    readingMinutes: 14,
    referenceLinks: [
      { to: '/references/gm-moves', label: 'GM Moves' },
      { to: '/references/adversaries', label: 'Adversaries' },
    ],
  },
  'adversaries-environments': {
    audience: 'gm',
    readingMinutes: 10,
    referenceLinks: [
      { to: '/references/adversaries', label: 'Adversary Stat Blocks' },
      { to: '/references/environments', label: 'Environments' },
    ],
  },
  'campaign-frames': {
    audience: 'gm',
    readingMinutes: 7,
  },
};

export interface RulesLearningStep {
  pageId: string;
  title: string;
  description: string;
  why: string;
}

/** Curated path for first-time players. */
export const RULES_PLAYER_PATH: RulesLearningStep[] = [
  {
    pageId: 'core-mechanics',
    title: 'Learn the Core Loop',
    description: 'Spotlight, Duality Dice, Hope & Fear — how every roll works.',
    why: 'Start here',
  },
  {
    pageId: 'character-creation',
    title: 'Build Your Hero',
    description: 'Class, ancestry, community, traits, and starting gear.',
    why: 'Step 2',
  },
  {
    pageId: 'combat',
    title: 'Fight & Survive',
    description: 'Damage, thresholds, conditions, and death moves.',
    why: 'Step 3',
  },
  {
    pageId: 'downtime-advancement',
    title: 'Rest & Level Up',
    description: 'Healing, downtime moves, and character advancement.',
    why: 'Step 4',
  },
];

/** Curated path for first-time GMs. */
export const RULES_GM_PATH: RulesLearningStep[] = [
  {
    pageId: 'core-mechanics',
    title: 'Master the Core Loop',
    description: 'Understand rolls so you can adjudicate confidently.',
    why: 'Start here',
  },
  {
    pageId: 'gm-guide',
    title: 'GM Principles',
    description: 'Spotlight, Fear economy, and common pitfalls.',
    why: 'Step 2',
  },
  {
    pageId: 'adversaries-environments',
    title: 'Run Encounters',
    description: 'Adversary roles, stat blocks, and environment features.',
    why: 'Step 3',
  },
  {
    pageId: 'campaign-frames',
    title: 'Frame Your Campaign',
    description: 'Session zero, complexity, and campaign tone.',
    why: 'Step 4',
  },
];

export interface RulesSearchHit {
  pageId: string;
  pageTitle: string;
  sectionId: string;
  sectionTitle: string;
  snippet: string;
  to: `/rules/${string}`;
}

export function getPageKeyFromCard(card: RulesIndexCard): string {
  return card.to.replace('/rules/', '');
}

export function matchesAudience(
  pageId: string,
  filter: RulesAudience | 'all'
): boolean {
  if (filter === 'all') return true;
  const meta = RULES_PAGE_META[pageId];
  if (!meta) return true;
  return meta.audience === filter || meta.audience === 'both';
}

export function isGmRulesTopic(pageId: string): boolean {
  return RULES_PAGE_META[pageId]?.audience === 'gm';
}

export function isPlayerRulesTopic(pageId: string): boolean {
  const audience = RULES_PAGE_META[pageId]?.audience ?? 'both';
  return audience === 'player' || audience === 'both';
}

function cardSearchBlob(card: RulesIndexCard): string {
  const pageId = getPageKeyFromCard(card);
  const page = RULES_PAGES[pageId];
  const sectionText = page
    ? page.sections
        .map(section =>
          [
            section.title,
            section.summary,
            ...section.bullets,
            ...(section.tags?.map(tag => tag.label) ?? []),
          ].join(' ')
        )
        .join(' ')
    : '';
  return [card.title, card.description, sectionText].join(' ');
}

function sectionSearchBlob(hit: RulesSearchHit): string {
  const page = RULES_PAGES[hit.pageId];
  const section = page?.sections.find(s => s.id === hit.sectionId);
  if (!section) {
    return [hit.pageTitle, hit.sectionTitle, hit.snippet].join(' ');
  }
  return [
    hit.pageTitle,
    section.title,
    section.summary,
    ...section.bullets,
    ...(section.details ?? []),
    ...(section.tags?.map(tag => tag.label) ?? []),
  ].join(' ');
}

const FALLBACK_CARD_LIMIT = 6;
const FALLBACK_SECTION_LIMIT = 8;

const RULES_CARD_SEARCH_INDEX = buildSearchIndex(
  RULES_INDEX_CARDS.map(card => {
    const pageId = getPageKeyFromCard(card);
    return {
      id: pageId,
      item: card,
      text: cardSearchBlob(card),
    };
  })
);

function sectionHitId(hit: RulesSearchHit): string {
  return `${hit.pageId}:${hit.sectionId}`;
}

const RULES_SECTION_SEARCH_INDEX = buildSearchIndex(
  buildRulesSearchIndex().map(hit => ({
    id: sectionHitId(hit),
    item: hit,
    text: sectionSearchBlob(hit),
  }))
);

export function estimateSectionMinutes(section: RuleSection): number {
  const text = [
    section.summary,
    ...section.bullets,
    ...(section.details ?? []),
    ...(section.mechanics ?? []),
    ...(section.math ?? []),
    ...(section.examples ?? []),
    ...(section.tips ?? []),
    ...(section.cautions ?? []),
  ].join(' ');
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

export function buildRulesSearchIndex(): RulesSearchHit[] {
  const hits: RulesSearchHit[] = [];
  for (const card of RULES_INDEX_CARDS) {
    const pageId = getPageKeyFromCard(card);
    const page = RULES_PAGES[pageId];
    if (!page) continue;
    for (const section of page.sections) {
      hits.push({
        pageId,
        pageTitle: page.title,
        sectionId: section.id,
        sectionTitle: section.title,
        snippet: section.summary,
        to: `/rules/${pageId}` as `/rules/${string}`,
      });
    }
  }
  return hits;
}

export function searchRules(
  query: string,
  audienceFilter: RulesAudience | 'all' = 'all'
): {
  cards: RulesIndexCard[];
  sections: RulesSearchHit[];
  approximate: boolean;
  queryTokens: string[];
} {
  const audiencePool = RULES_INDEX_CARDS.filter(card =>
    matchesAudience(getPageKeyFromCard(card), audienceFilter)
  );

  const cardResult = searchIndexed(
    RULES_CARD_SEARCH_INDEX,
    audiencePool,
    query,
    cardSearchBlob,
    card => getPageKeyFromCard(card),
    FALLBACK_CARD_LIMIT,
    card => card.title
  );

  const trimmed = query.trim();
  if (!trimmed) {
    return {
      cards: cardResult.items,
      sections: [],
      approximate: false,
      queryTokens: [],
    };
  }

  const sectionPool = buildRulesSearchIndex().filter(hit =>
    matchesAudience(hit.pageId, audienceFilter)
  );

  const sectionResult = searchIndexed(
    RULES_SECTION_SEARCH_INDEX,
    sectionPool,
    query,
    sectionSearchBlob,
    sectionHitId,
    FALLBACK_SECTION_LIMIT,
    hit => hit.sectionTitle
  );

  return {
    cards: cardResult.items,
    sections: sectionResult.items.slice(0, 12),
    approximate: cardResult.approximate || sectionResult.approximate,
    queryTokens: cardResult.queryTokens.length
      ? cardResult.queryTokens
      : sectionResult.queryTokens,
  };
}

export function countAllSections(): number {
  return Object.values(RULES_PAGES).reduce(
    (sum, page) => sum + page.sections.length,
    0
  );
}

export function countSectionsForTrack(
  track: Exclude<RulesAudience, 'both'>
): number {
  return Object.entries(RULES_PAGES).reduce((sum, [pageId, page]) => {
    const audience = RULES_PAGE_META[pageId]?.audience ?? 'both';
    if (audience === track || audience === 'both') {
      return sum + page.sections.length;
    }
    return sum;
  }, 0);
}

export function pageIdsForTrack(
  track: Exclude<RulesAudience, 'both'>
): string[] {
  return Object.keys(RULES_PAGES).filter(pageId => {
    const audience = RULES_PAGE_META[pageId]?.audience ?? 'both';
    return audience === track || audience === 'both';
  });
}

export const RULES_AUDIENCE_LABELS: Record<
  RulesAudience | 'all',
  { label: string; description: string }
> = {
  all: { label: 'Everyone', description: 'All rules topics' },
  player: { label: 'Players', description: 'Character building & play' },
  gm: { label: 'GMs', description: 'Running the game' },
  both: { label: 'Both', description: 'Shared rules' },
};
