export type GlobalSearchCategory =
  | 'navigation'
  | 'guide'
  | 'rules-page'
  | 'rules-section'
  | 'reference-page'
  | 'reference-item'
  | 'character'
  | 'campaign';

export interface GlobalSearchHit {
  id: string;
  category: GlobalSearchCategory;
  title: string;
  subtitle?: string;
  /** Full text blob used for indexing */
  searchText: string;
  to: string;
  params?: Record<string, string>;
  search?: Record<string, string | undefined>;
}

export const GLOBAL_SEARCH_GROUP_ORDER: GlobalSearchCategory[] = [
  'navigation',
  'guide',
  'character',
  'campaign',
  'rules-page',
  'rules-section',
  'reference-page',
  'reference-item',
];

export const GLOBAL_SEARCH_GROUP_LABELS: Record<GlobalSearchCategory, string> =
  {
    navigation: 'Pages',
    guide: 'Guides & tips',
    character: 'Characters',
    campaign: 'Campaigns',
    'rules-page': 'Rules topics',
    'rules-section': 'Rules sections',
    'reference-page': 'SRD browsers',
    'reference-item': 'SRD entries',
  };
