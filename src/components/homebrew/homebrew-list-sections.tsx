/**
 * HomebrewList Section Components
 *
 * Extracted section components for HomebrewList to reduce complexity.
 */
import { Beaker, Plus } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { CharacterSummary } from '@/lib/api/characters';
import type { Campaign } from '@/lib/schemas/campaign';
import type {
  HomebrewCollection,
  HomebrewContent,
  HomebrewContentType,
} from '@/lib/schemas/homebrew';
import { getContentTypeLabel } from '@/lib/schemas/homebrew';

import { HomebrewCampaignDialog } from './homebrew-campaign-dialog';
import { HomebrewCharacterDialog } from './homebrew-character-dialog';
import { HomebrewCollectionDialog } from './homebrew-collection-dialog';

// ─────────────────────────────────────────────────────────────────────────────
// Loading State
// ─────────────────────────────────────────────────────────────────────────────

export function HomebrewLoadingState() {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          className="bg-muted/50 h-40 animate-pulse rounded-lg border"
        />
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Toolbar Header (count + create button)
// ─────────────────────────────────────────────────────────────────────────────

interface FilterState {
  tier: string;
  role: string;
  domain: string;
  level: string;
  equipmentCategory: string;
}

interface ToolbarHeaderProps {
  Icon: LucideIcon;
  iconColor: string;
  filteredCount: number;
  categoryLabel: string;
  search: string;
  filterState: FilterState;
  showCreateButton: boolean;
  bgColor: string;
  activeCategory: HomebrewContentType;
  onCreateClick: () => void;
}

export function HomebrewToolbarHeader({
  Icon,
  iconColor,
  filteredCount,
  categoryLabel,
  search,
  filterState,
  showCreateButton,
  bgColor,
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
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <Icon className={`size-4 ${iconColor}`} />
        <span className="text-muted-foreground text-sm">
          {filteredCount} {categoryLabel.toLowerCase()}
          {hasFilters ? ' matching filters' : ''}
        </span>
      </div>

      {showCreateButton && (
        <Button
          onClick={onCreateClick}
          size="sm"
          className={`gap-1.5 ${bgColor} hover:opacity-90`}
          variant="outline"
        >
          <Plus className={`size-4 ${iconColor}`} />
          <span>
            Create{' '}
            {activeCategory === 'domain_card'
              ? 'Domain Card'
              : getContentTypeLabel(activeCategory)}
          </span>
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
  onCreate?: (type: HomebrewContentType) => void;
}

export function HomebrewEmptyStateSection({
  categoryItemsCount,
  categoryLabel,
  activeCategory,
  showCreateButton,
  onCreate,
}: EmptyStateSectionProps) {
  const handleCreateClick = () => onCreate?.(activeCategory);

  const isNoItems = categoryItemsCount === 0;

  return (
    <div className="flex flex-col items-center justify-center gap-4 py-16 text-center">
      <div className="bg-primary/5 ring-primary/10 flex size-20 items-center justify-center rounded-2xl ring-1">
        <Beaker className="text-primary/60 size-10" />
      </div>
      <div className="space-y-1">
        <p className="text-lg font-semibold">
          {isNoItems
            ? `No ${categoryLabel.toLowerCase()} yet`
            : 'No matches found'}
        </p>
        <p className="text-muted-foreground max-w-xs text-sm leading-relaxed">
          {isNoItems
            ? `Start building your collection by creating your first ${activeCategory === 'domain_card' ? 'domain card' : getContentTypeLabel(activeCategory).toLowerCase()}.`
            : "Try adjusting your search or filters to find what you're looking for."}
        </p>
      </div>
      {showCreateButton && onCreate && isNoItems && (
        <Button onClick={handleCreateClick} size="sm" className="gap-1.5">
          <Plus className="size-4" />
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
// Content Display Section
// ─────────────────────────────────────────────────────────────────────────────

interface GroupInfo {
  key: string;
  label: string;
  colorClass: string;
}

interface ContentDisplaySectionProps {
  viewMode: 'grid' | 'list';
  filteredItems: HomebrewContent[];
  groupedItems: Record<string, HomebrewContent[]>;
  orderedGroups: GroupInfo[];
  renderCard: (item: HomebrewContent) => ReactNode;
}

export function HomebrewContentDisplaySection({
  viewMode,
  filteredItems,
  groupedItems,
  orderedGroups,
  renderCard,
}: ContentDisplaySectionProps) {
  if (viewMode === 'list') {
    return (
      <div className="space-y-3">
        {filteredItems.map(item => (
          <div key={item.id}>{renderCard(item)}</div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {orderedGroups.map(group => {
        const groupItems = groupedItems[group.key] ?? [];
        if (groupItems.length === 0) return null;

        return (
          <div key={group.key} className="scroll-mt-24">
            {/* Group Header */}
            <div
              className={`mb-3 flex items-center gap-2 rounded-lg border px-3 py-2 ${group.colorClass}`}
            >
              <span className="text-lg font-bold">{group.label}</span>
              <Badge variant="secondary">{groupItems.length}</Badge>
            </div>

            {/* Items Grid */}
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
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
    </>
  );
}
