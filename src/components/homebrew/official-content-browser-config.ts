/**
 * Official content browser — tab order.
 *
 * Type presentation (icon, tone colors, labels, stripes) is canonical in
 * homebrew-list-config (CONTENT_TYPE_CONFIG / CONTENT_TYPE_STRIPE) — import
 * from there.
 */
import type { OfficialContentType } from './use-official-content-filter';

// Order for category tabs
export const CATEGORY_ORDER: OfficialContentType[] = [
  'adversary',
  'environment',
  'class',
  'subclass',
  'ancestry',
  'community',
  'domain_card',
  'equipment',
  'item',
];
