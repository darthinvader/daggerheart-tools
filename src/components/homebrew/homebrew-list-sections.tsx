/**
 * HomebrewList Section Components
 *
 * Extracted section components for HomebrewList to reduce complexity.
 */
import { Plus, Split, Star } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { Fragment } from 'react';

import type { GmPageTone } from '@/components/gm/gm-page-shell';
import {
  GmEmptyState,
  GmListRow,
  GmListStack,
} from '@/components/gm/gm-surface';
import { MetaBadge } from '@/components/references/browser/reference-detail-layout';
import { Button } from '@/components/ui/button';
import type { CharacterSummary } from '@/lib/api/characters';
import type { Campaign } from '@/lib/schemas/campaign';
import type {
  HomebrewCollection,
  HomebrewContent,
  HomebrewContentType,
} from '@/lib/schemas/homebrew';
import {
  getContentTypeLabel,
  getVisibilityLabel,
} from '@/lib/schemas/homebrew';
import { cn } from '@/lib/utils';

import { HomebrewCampaignDialog } from './homebrew-campaign-dialog';
import type { HomebrewCardProps } from './homebrew-card';
import {
  CardActionsMenu,
  formatShortDate,
  getMetaChips,
  VisibilityIcon,
} from './homebrew-card-sections';
import { HomebrewCharacterDialog } from './homebrew-character-dialog';
import {
  type HomebrewChipTabItem,
  HomebrewChipTabs,
} from './homebrew-chip-tabs';
import { HomebrewCollectionDialog } from './homebrew-collection-dialog';
import {
  type CategoryFilterConfig,
  CONTENT_TYPE_CONFIG,
  CONTENT_TYPES,
  type HomebrewTone,
} from './homebrew-list-config';
import type {
  FilterState,
  SortOption,
  ViewMode,
} from './homebrew-list-toolbar';
import { HomebrewShareDialog } from './homebrew-share-dialog';
import {
  HomebrewToolbar,
  type HomebrewToolbarOption,
  type HomebrewToolbarSelect,
} from './homebrew-toolbar';

// ─────────────────────────────────────────────────────────────────────────────
// Loading State
// ─────────────────────────────────────────────────────────────────────────────

export function HomebrewLoadingState() {
  return (
    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          className="bg-muted/40 border-border/60 h-28 animate-pulse rounded-lg border"
        />
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Category Chip Tabs
// ─────────────────────────────────────────────────────────────────────────────

interface CategoryChipTabsProps {
  activeCategory: HomebrewContentType;
  itemCounts: Record<HomebrewContentType, number>;
  onCategoryChange: (category: HomebrewContentType) => void;
}

export function HomebrewCategoryChipTabs({
  activeCategory,
  itemCounts,
  onCategoryChange,
}: CategoryChipTabsProps) {
  const items: HomebrewChipTabItem[] = CONTENT_TYPES.map(type => {
    const config = CONTENT_TYPE_CONFIG[type];
    return {
      value: type,
      label: config.label,
      icon: config.icon,
      count: itemCounts[type] ?? 0,
      tone: config.tone,
    };
  });

  return (
    <HomebrewChipTabs
      items={items}
      value={activeCategory}
      onValueChange={value => onCategoryChange(value as HomebrewContentType)}
    />
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Filter Bar (search + category selects + sort + view toggle)
// ─────────────────────────────────────────────────────────────────────────────

const SORT_OPTIONS: HomebrewToolbarOption[] = [
  { value: 'updated', label: 'Recently Updated' },
  { value: 'created', label: 'Recently Created' },
  { value: 'name', label: 'Name' },
  { value: 'popular', label: 'Most Popular' },
  { value: 'stars', label: 'Most Starred' },
];

interface FilterBarProps {
  search: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder: string;
  categoryFilters: CategoryFilterConfig;
  filterState: FilterState;
  onFilterChange: <K extends keyof FilterState>(key: K, value: string) => void;
  sortBy: SortOption;
  onSortChange: (value: SortOption) => void;
  viewMode: ViewMode;
  onViewModeChange: (value: ViewMode) => void;
}

export function HomebrewFilterBar({
  search,
  onSearchChange,
  searchPlaceholder,
  categoryFilters,
  filterState,
  onFilterChange,
  sortBy,
  onSortChange,
  viewMode,
  onViewModeChange,
}: FilterBarProps) {
  const selects: HomebrewToolbarSelect[] = [];

  if (categoryFilters.tierOptions) {
    selects.push({
      key: 'tier',
      label: 'Tier',
      value: filterState.tier,
      options: categoryFilters.tierOptions.map(t => ({
        value: t,
        label: t === 'all' ? 'All Tiers' : `Tier ${t}`,
      })),
      onChange: v => onFilterChange('tier', v),
    });
  }

  if (categoryFilters.roleOptions) {
    selects.push({
      key: 'role',
      label: 'Role',
      value: filterState.role,
      options: categoryFilters.roleOptions.map(r => ({
        value: r,
        label: r === 'all' ? 'All Roles' : r,
      })),
      onChange: v => onFilterChange('role', v),
    });
  }

  if (categoryFilters.domainOptions) {
    selects.push({
      key: 'domain',
      label: 'Domain',
      value: filterState.domain,
      options: categoryFilters.domainOptions.map(d => ({
        value: d,
        label: d === 'all' ? 'All Domains' : d,
      })),
      onChange: v => onFilterChange('domain', v),
    });
  }

  if (categoryFilters.levelOptions) {
    selects.push({
      key: 'level',
      label: 'Level',
      value: filterState.level,
      options: categoryFilters.levelOptions.map(l => ({
        value: l,
        label: l === 'all' ? 'All Levels' : `Level ${l}`,
      })),
      onChange: v => onFilterChange('level', v),
    });
  }

  if (categoryFilters.categoryOptions) {
    selects.push({
      key: 'equipmentCategory',
      label: 'Type',
      value: filterState.equipmentCategory,
      options: categoryFilters.categoryOptions.map(c => ({
        value: c,
        label:
          c === 'all'
            ? 'All Types'
            : c === 'Primary Weapon'
              ? 'Primary'
              : c === 'Secondary Weapon'
                ? 'Secondary'
                : c,
      })),
      onChange: v => onFilterChange('equipmentCategory', v),
    });
  }

  return (
    <HomebrewToolbar
      search={search}
      onSearchChange={onSearchChange}
      searchPlaceholder={searchPlaceholder}
      selects={selects}
      sort={{
        value: sortBy,
        options: SORT_OPTIONS,
        onChange: v => onSortChange(v as SortOption),
      }}
      view={{ value: viewMode, onChange: onViewModeChange }}
    />
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Toolbar Header (count + create button)
// ─────────────────────────────────────────────────────────────────────────────

interface ToolbarHeaderProps {
  Icon: LucideIcon;
  iconClassName: string;
  filteredCount: number;
  categoryLabel: string;
  search: string;
  filterState: FilterState;
  showCreateButton: boolean;
  activeCategory: HomebrewContentType;
  onCreateClick: () => void;
}

export function HomebrewToolbarHeader({
  Icon,
  iconClassName,
  filteredCount,
  categoryLabel,
  search,
  filterState,
  showCreateButton,
  activeCategory,
  onCreateClick,
}: ToolbarHeaderProps) {
  const hasFilters =
    search ||
    filterState.tier !== 'all' ||
    filterState.role !== 'all' ||
    filterState.domain !== 'all' ||
    filterState.level !== 'all' ||
    filterState.equipmentCategory !== 'all';

  return (
    <div className="flex items-center justify-between gap-2">
      <div className="flex min-w-0 items-center gap-1.5">
        <div
          className={cn(
            'flex size-6 shrink-0 items-center justify-center rounded-md',
            iconClassName
          )}
        >
          <Icon className="size-3.5" aria-hidden />
        </div>
        <span className="text-muted-foreground truncate text-xs">
          {filteredCount} {categoryLabel.toLowerCase()}
          {hasFilters ? ' matching filters' : ''}
        </span>
      </div>

      {showCreateButton && (
        <Button
          onClick={onCreateClick}
          size="sm"
          variant="outline"
          className="h-7 shrink-0 gap-1 text-xs"
        >
          <Plus className="size-3.5" />
          Create{' '}
          {activeCategory === 'domain_card'
            ? 'Domain Card'
            : getContentTypeLabel(activeCategory)}
        </Button>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Empty State Section
// ─────────────────────────────────────────────────────────────────────────────

interface EmptyStateSectionProps {
  categoryItemsCount: number;
  categoryLabel: string;
  activeCategory: HomebrewContentType;
  showCreateButton: boolean;
  /** False when the whole tab list is empty — shows the tab-level message. */
  hasAnyItems: boolean;
  /** Tab-level empty message supplied by the route (per dashboard tab). */
  emptyMessage?: string;
  onCreate?: (type: HomebrewContentType) => void;
}

export function HomebrewEmptyStateSection({
  categoryItemsCount,
  categoryLabel,
  activeCategory,
  showCreateButton,
  hasAnyItems,
  emptyMessage,
  onCreate,
}: EmptyStateSectionProps) {
  const handleCreateClick = () => onCreate?.(activeCategory);

  const isNoItems = categoryItemsCount === 0;
  const config = CONTENT_TYPE_CONFIG[activeCategory];
  const Icon = config.icon;

  const description = !isNoItems
    ? "Try adjusting your search or filters to find what you're looking for."
    : !hasAnyItems && emptyMessage
      ? emptyMessage
      : `Start building your collection by creating your first ${activeCategory === 'domain_card' ? 'domain card' : getContentTypeLabel(activeCategory).toLowerCase()}.`;

  return (
    <GmEmptyState
      icon={Icon}
      title={isNoItems ? `No ${categoryLabel.toLowerCase()} yet` : 'No matches'}
      description={description}
      action={
        showCreateButton && onCreate && isNoItems ? (
          <Button
            onClick={handleCreateClick}
            size="sm"
            variant="outline"
            className="h-7 gap-1 text-xs"
          >
            <Plus className="size-3.5" />
            Create{' '}
            {activeCategory === 'domain_card'
              ? 'Domain Card'
              : getContentTypeLabel(activeCategory)}
          </Button>
        ) : undefined
      }
    />
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// List Row (dense list view)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * GmListRow stripes only support the GM page-tone palette, so each homebrew
 * tone maps to its nearest GM tone. The icon square keeps the exact homebrew
 * tone via `iconClassName` — only the 1px stripe is approximated.
 */
const GM_STRIPE_TONE: Record<HomebrewTone, GmPageTone> = {
  red: 'rose',
  emerald: 'emerald',
  violet: 'violet',
  blue: 'blue',
  indigo: 'violet',
  amber: 'amber',
  teal: 'emerald',
  orange: 'orange',
  cyan: 'blue',
  sky: 'blue',
};

function getRowDescription(content: HomebrewContent): string {
  const inner =
    'description' in content.content ? content.content.description : '';
  return inner || content.description || 'No description available.';
}

export function HomebrewListRow({
  content,
  isOwner = false,
  canEdit = false,
  isStarred = false,
  isLinkedToCampaign = false,
  onView,
  onEdit,
  onDelete,
  onFork,
  onShare,
  onToggleVisibility,
  onLinkToCampaign,
  onToggleStar,
  onAddToCollection,
  onAddToCharacter,
  canInteract = true,
  headerAccessory,
}: HomebrewCardProps) {
  const config = CONTENT_TYPE_CONFIG[content.contentType];
  const chips = getMetaChips(content);
  const updatedLabel = content.updatedAt
    ? formatShortDate(content.updatedAt)
    : '';

  return (
    <GmListRow
      onClick={onView}
      stripeTone={GM_STRIPE_TONE[config.tone]}
      icon={config.icon}
      iconClassName={config.iconSquare}
      title={content.name}
      meta={
        <>
          <MetaBadge compact className={config.chip}>
            {config.singularLabel}
          </MetaBadge>
          {content.forkedFrom && content.forkedFromName && (
            <span className="text-muted-foreground inline-flex min-w-0 items-center gap-1 text-[10px]">
              <Split className="size-3 shrink-0" aria-hidden />
              <span className="truncate">
                Split from {content.forkedFromName}
              </span>
            </span>
          )}
          {headerAccessory}
        </>
      }
      subtitle={
        <span className="line-clamp-1">{getRowDescription(content)}</span>
      }
      trailing={
        <>
          {chips.slice(0, 2).map(chip => (
            <MetaBadge
              key={chip.label}
              compact
              className={cn(
                'hidden sm:inline-flex',
                chip.colorClass ?? 'bg-muted/60 text-muted-foreground'
              )}
            >
              {chip.label}
            </MetaBadge>
          ))}
          <MetaBadge
            compact
            variant="outline"
            title={getVisibilityLabel(content.visibility)}
            className="text-muted-foreground hidden md:inline-flex"
          >
            <VisibilityIcon visibility={content.visibility} />
          </MetaBadge>
          {onToggleStar && (
            <button
              type="button"
              onClick={e => {
                e.stopPropagation();
                onToggleStar();
              }}
              onKeyDown={e => e.stopPropagation()}
              disabled={!canInteract}
              aria-pressed={isStarred}
              aria-label={
                isStarred ? 'Remove from Quicklist' : 'Add to Quicklist'
              }
              className="text-muted-foreground flex items-center gap-1 rounded px-1 py-0.5 text-[11px] tabular-nums transition-colors hover:bg-amber-500/10 disabled:opacity-50"
            >
              <Star
                className={cn(
                  'size-3',
                  isStarred && 'fill-amber-500 text-amber-500'
                )}
                aria-hidden
              />
              {content.starCount ?? 0}
            </button>
          )}
          {updatedLabel && (
            <span className="text-muted-foreground hidden text-[10px] lg:inline">
              {updatedLabel}
            </span>
          )}
          {/* Row click = View — keep menu interactions from bubbling */}
          <div
            onClick={e => e.stopPropagation()}
            onKeyDown={e => e.stopPropagation()}
          >
            <CardActionsMenu
              isOwner={isOwner}
              canEdit={canEdit}
              isLinkedToCampaign={isLinkedToCampaign}
              isPublic={content.visibility === 'public'}
              onView={onView}
              onEdit={onEdit}
              onDelete={onDelete}
              onFork={onFork}
              onShare={onShare}
              onToggleVisibility={onToggleVisibility}
              onLinkToCampaign={onLinkToCampaign}
              onAddToCollection={onAddToCollection}
              onAddToCharacter={onAddToCharacter}
            />
          </div>
        </>
      }
    />
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Content Display Section
// ─────────────────────────────────────────────────────────────────────────────

interface GroupInfo {
  key: string;
  label: string;
  colorClass: string;
}

interface ContentDisplaySectionProps {
  viewMode: ViewMode;
  filteredItems: HomebrewContent[];
  groupedItems: Record<string, HomebrewContent[]>;
  orderedGroups: GroupInfo[];
  renderCard: (item: HomebrewContent) => ReactNode;
  renderRow: (item: HomebrewContent) => ReactNode;
}

export function HomebrewContentDisplaySection({
  viewMode,
  filteredItems,
  groupedItems,
  orderedGroups,
  renderCard,
  renderRow,
}: ContentDisplaySectionProps) {
  if (viewMode === 'list') {
    // Fragment keeps .gm-list-row elements as DOM siblings so the stack's
    // hairline dividers (.gm-list-row + .gm-list-row) still apply.
    return (
      <GmListStack>
        {filteredItems.map(item => (
          <Fragment key={item.id}>{renderRow(item)}</Fragment>
        ))}
      </GmListStack>
    );
  }

  return (
    <div className="space-y-5">
      {orderedGroups.map(group => {
        const groupItems = groupedItems[group.key] ?? [];
        if (groupItems.length === 0) return null;

        return (
          <div key={group.key} className="scroll-mt-24">
            {/* Group Header */}
            <div className="border-border/60 mb-2 flex items-center gap-2 border-b pb-1.5">
              <span
                className={cn(
                  'rounded px-1.5 py-0.5 text-[10px] font-semibold',
                  group.colorClass
                )}
              >
                {group.label}
              </span>
              <span className="text-muted-foreground text-[11px] tabular-nums">
                {groupItems.length}
              </span>
            </div>

            {/* Items Grid */}
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
              {groupItems.map(item => (
                <div key={item.id}>{renderCard(item)}</div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Dialogs Section
// ─────────────────────────────────────────────────────────────────────────────

interface DialogsSectionProps {
  // Collection dialog
  collectionDialogOpen: boolean;
  collectionDialogTarget: HomebrewContent | null;
  setCollectionDialogOpen: (open: boolean) => void;
  collections: HomebrewCollection[];
  onCreateCollection: (
    name: string,
    description?: string
  ) => Promise<HomebrewCollection>;
  onAddToCollection: (collectionId: string) => Promise<void>;
  isCollectionSubmitting: boolean;
  // Campaign dialog
  campaignDialogOpen: boolean;
  campaignDialogTarget: HomebrewContent | null;
  setCampaignDialogOpen: (open: boolean) => void;
  campaigns: Campaign[];
  onLinkToCampaign: (campaignId: string) => Promise<void>;
  isCampaignSubmitting: boolean;
  // Character dialog
  characterDialogOpen: boolean;
  characterDialogTarget: HomebrewContent | null;
  setCharacterDialogOpen: (open: boolean) => void;
  characters: CharacterSummary[];
  onLinkToCharacter: (characterId: string) => Promise<void>;
  isCharacterSubmitting: boolean;
  // Share dialog
  shareDialogOpen: boolean;
  shareDialogTarget: HomebrewContent | null;
  setShareDialogOpen: (open: boolean) => void;
}

export function HomebrewDialogsSection({
  collectionDialogOpen,
  collectionDialogTarget,
  setCollectionDialogOpen,
  collections,
  onCreateCollection,
  onAddToCollection,
  isCollectionSubmitting,
  campaignDialogOpen,
  campaignDialogTarget,
  setCampaignDialogOpen,
  campaigns,
  onLinkToCampaign,
  isCampaignSubmitting,
  characterDialogOpen,
  characterDialogTarget,
  setCharacterDialogOpen,
  characters,
  onLinkToCharacter,
  isCharacterSubmitting,
  shareDialogOpen,
  shareDialogTarget,
  setShareDialogOpen,
}: DialogsSectionProps) {
  return (
    <>
      {collectionDialogTarget && (
        <HomebrewCollectionDialog
          open={collectionDialogOpen}
          onOpenChange={setCollectionDialogOpen}
          homebrewName={collectionDialogTarget.name}
          collections={collections}
          onCreateCollection={onCreateCollection}
          onAddToCollection={onAddToCollection}
          isSubmitting={isCollectionSubmitting}
        />
      )}

      {campaignDialogTarget && (
        <HomebrewCampaignDialog
          open={campaignDialogOpen}
          onOpenChange={setCampaignDialogOpen}
          homebrewName={campaignDialogTarget.name}
          campaigns={campaigns}
          onLink={onLinkToCampaign}
          isSubmitting={isCampaignSubmitting}
        />
      )}

      {characterDialogTarget && (
        <HomebrewCharacterDialog
          open={characterDialogOpen}
          onOpenChange={setCharacterDialogOpen}
          homebrewName={characterDialogTarget.name}
          characters={characters}
          onLink={onLinkToCharacter}
          isSubmitting={isCharacterSubmitting}
        />
      )}

      {shareDialogTarget && (
        <HomebrewShareDialog
          open={shareDialogOpen}
          onOpenChange={setShareDialogOpen}
          content={shareDialogTarget}
        />
      )}
    </>
  );
}
