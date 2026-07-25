/**
 * Homebrew List Toolbar Types
 *
 * Shared filter/sort/view state types for the HomebrewList hooks
 * (use-homebrew-content-filter, homebrew-filter-helpers). The legacy
 * CategoryTabs and FilterToolbar components were replaced by
 * HomebrewChipTabs (homebrew-chip-tabs.tsx) and HomebrewToolbar
 * (homebrew-toolbar.tsx); see HomebrewCategoryChipTabs and HomebrewFilterBar
 * in homebrew-list-sections.tsx for the wiring.
 */
export type SortOption = 'name' | 'created' | 'updated' | 'popular' | 'stars';
export type ViewMode = 'grid' | 'list';

export interface FilterState {
  tier: string;
  role: string;
  domain: string;
  level: string;
  equipmentCategory: string;
}
