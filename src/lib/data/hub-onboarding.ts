export interface HubQuickLink {
  label: string;
  hint?: string;
  to: string;
  search?: Record<string, string | undefined>;
}

export interface HubGlossaryChip {
  term: string;
  hint: string;
  to: string;
  search?: Record<string, string | undefined>;
}

export interface HubWorkflowTip {
  id: string;
  title: string;
  body: string;
  icon?: 'search' | 'layout' | 'book' | 'sparkles' | 'users' | 'compass';
}

export const RULES_SUGGESTED_SEARCHES = [
  'hope',
  'fear',
  'spotlight',
  'duality dice',
  'thresholds',
  'death move',
  'domain cards',
  'armor slots',
] as const;

export const RULES_QUICK_LINKS: HubQuickLink[] = [
  {
    label: 'How do rolls work?',
    hint: 'Duality Dice & action rolls',
    to: '/rules/core-mechanics',
    search: { section: 'duality', view: 'read' },
  },
  {
    label: 'Hope & Fear',
    hint: 'What they do on every roll',
    to: '/rules/core-mechanics',
    search: { section: 'hope-uses' },
  },
  {
    label: 'Build a character',
    hint: 'Step-by-step creation',
    to: '/rules/character-creation',
    search: { view: 'read' },
  },
  {
    label: 'Damage & thresholds',
    hint: 'How hits mark HP',
    to: '/rules/combat',
    search: { section: 'armor-thresholds' },
  },
  {
    label: 'Death moves',
    hint: 'When your last HP is marked',
    to: '/rules/combat',
    search: { section: 'death' },
  },
  {
    label: 'GM Fear economy',
    hint: 'Spending Fear at the table',
    to: '/rules/gm-guide',
    search: { section: 'fear-economy' },
  },
];

export const RULES_GLOSSARY_CHIPS: HubGlossaryChip[] = [
  {
    term: 'Hope',
    hint: 'Hero resource from rolls — spend on powers & assists',
    to: '/rules/core-mechanics',
    search: { section: 'hope-uses' },
  },
  {
    term: 'Fear',
    hint: 'GM resource — fuels adversary spotlight & reactions',
    to: '/rules/gm-guide',
    search: { section: 'fear-economy' },
  },
  {
    term: 'Spotlight',
    hint: 'Whose turn it is to act in the scene',
    to: '/rules/core-mechanics',
    search: { section: 'spotlight' },
  },
  {
    term: 'Stress',
    hint: 'Strain from pushing yourself — full = Vulnerable',
    to: '/rules/core-mechanics',
    search: { section: 'stress-hp' },
  },
  {
    term: 'Thresholds',
    hint: 'How much damage marks 1, 2, or 3 HP',
    to: '/rules/combat',
    search: { section: 'armor-thresholds' },
  },
  {
    term: 'Domain Cards',
    hint: 'Class spells & abilities powered by Hope/Stress',
    to: '/rules/core-mechanics',
    search: { section: 'domain-cards' },
  },
];

export const REFERENCE_PLAYER_CATEGORIES = [
  'equipment',
  'classes',
  'ancestries',
  'communities',
  'domain-cards',
  'inventory',
] as const;

export const REFERENCE_GM_CATEGORIES = [
  'adversaries',
  'environments',
  'gm-moves',
] as const;

export const REFERENCE_HUB_SEARCH_TERMS = [
  'ranger',
  'longsword',
  'goblin',
  'fireball',
  'healing',
  'armor',
] as const;

export const REFERENCE_SUGGESTED_SEARCHES = [
  { label: 'Ranger', to: '/references/classes', search: { q: 'ranger' } },
  {
    label: 'Longsword',
    to: '/references/equipment',
    search: { q: 'longsword' },
  },
  { label: 'Goblin', to: '/references/adversaries', search: { q: 'goblin' } },
  { label: 'Fireball', to: '/references/domain-cards', search: { q: 'fire' } },
  {
    label: 'Healing potion',
    to: '/references/inventory',
    search: { q: 'healing' },
  },
  { label: 'Soft move', to: '/references/gm-moves', search: { q: 'soft' } },
] as const;

export const REFERENCE_QUICK_LINKS: HubQuickLink[] = [
  {
    label: 'Pick a class',
    hint: '9 classes & subclasses',
    to: '/references/classes',
  },
  {
    label: 'Starting gear',
    hint: 'Tier 1 weapons & armor',
    to: '/references/equipment',
    search: { f: 'tier:1' },
  },
  {
    label: 'Ancestry traits',
    hint: 'Species & heritage features',
    to: '/references/ancestries',
  },
  {
    label: 'Spell cards',
    hint: 'Browse by domain',
    to: '/references/domain-cards',
  },
  {
    label: 'Enemy stat blocks',
    hint: 'Adversaries by tier & role',
    to: '/references/adversaries',
  },
  {
    label: 'Scene environments',
    hint: 'Hazards & impulses for GMs',
    to: '/references/environments',
  },
];

export const REFERENCE_GLOSSARY_CHIPS: HubGlossaryChip[] = [
  {
    term: 'Hope',
    hint: 'Spend on class features, assists, and domain cards',
    to: '/rules/core-mechanics',
    search: { section: 'hope-uses' },
  },
  {
    term: 'Tier',
    hint: 'Power level 1–4 for gear, cards, and foes',
    to: '/references/equipment',
  },
  {
    term: 'Evasion',
    hint: 'How hard you are to hit in combat',
    to: '/references/classes',
  },
  {
    term: 'Domain',
    hint: 'School of magic your class can learn from',
    to: '/references/domain-cards',
  },
  {
    term: 'Adversary role',
    hint: 'Bruiser, skirmisher, leader, etc.',
    to: '/references/adversaries',
  },
  {
    term: 'GM move',
    hint: 'Soft, medium, or hard reactions to players',
    to: '/references/gm-moves',
  },
];

export const REFERENCE_BROWSER_TIPS: HubWorkflowTip[] = [
  {
    id: 'split-pane',
    title: 'List + detail layout',
    body: 'Pick an entry on the left; full stats open on the right. On mobile, tap a row to open a drawer.',
    icon: 'layout',
  },
  {
    id: 'search',
    title: 'Press / to search',
    body: 'Type to filter instantly. Combine search with filter chips for tier, domain, role, and more.',
    icon: 'search',
  },
  {
    id: 'tooltips',
    title: 'Hover for glossary hints',
    body: 'Field labels and badges explain SRD terms in plain language — great when learning Daggerheart.',
    icon: 'book',
  },
  {
    id: 'compare',
    title: 'Compare side by side',
    body: 'Use the compare toggle on list rows to pin two items and diff stats — handy for gear or subclasses.',
    icon: 'sparkles',
  },
  {
    id: 'pair-rules',
    title: 'Pair with the rules guide',
    body: 'References show exact stats; the rules guide explains how to use them at the table.',
    icon: 'compass',
  },
  {
    id: 'character',
    title: 'Building a hero?',
    body: 'Browse classes & ancestries here, then use the character builder to save your sheet.',
    icon: 'users',
  },
];
