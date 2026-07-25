/**
 * Homebrew Content Card
 *
 * Compact display card for homebrew content: tone stripe, small type icon
 * square, one-line description, meta chips, stat preview, and actions.
 */
import { Sparkles, Split } from 'lucide-react';
import type { ReactNode } from 'react';

import {
  CONTENT_TYPE_CONFIG,
  CONTENT_TYPE_STRIPE,
} from '@/components/homebrew/homebrew-list-config';
import type { HomebrewContent } from '@/lib/schemas/homebrew';
import { cn } from '@/lib/utils';

import {
  CardActionsMenu,
  CardBadges,
  CardStatPreview,
  CardStats,
} from './homebrew-card-sections';

export interface HomebrewCardProps {
  content: HomebrewContent;
  isOwner?: boolean;
  /** Editor collaborator access — shows Edit even when not the owner. */
  canEdit?: boolean;
  isStarred?: boolean;
  isLinkedToCampaign?: boolean;
  onView?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onFork?: () => void;
  onShare?: () => void;
  onToggleVisibility?: () => void;
  onLinkToCampaign?: () => void;
  onToggleStar?: () => void;
  onAddToCollection?: () => void;
  onAddToCharacter?: () => void;
  canInteract?: boolean;
  /** Extra chip rendered in the name row (e.g. a collaborator role badge). */
  headerAccessory?: ReactNode;
}

export function HomebrewCard({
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
  const TypeIcon = config.icon;

  const getDescription = (): string => {
    const inner =
      'description' in content.content ? content.content.description : '';
    return inner || content.description || 'No description available.';
  };

  // Whole card opens the read view; interactive children stopPropagation.
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!onView) return;
    if (e.key === 'Enter' && e.target === e.currentTarget) {
      e.preventDefault();
      onView();
    }
  };

  return (
    <div
      role={onView ? 'button' : undefined}
      tabIndex={onView ? 0 : undefined}
      aria-label={onView ? `View ${content.name}` : undefined}
      onClick={onView}
      onKeyDown={handleKeyDown}
      className={cn(
        'group border-border/60 bg-card relative flex overflow-hidden rounded-lg border',
        'hover:bg-muted/20 transition-colors',
        onView &&
          'focus-visible:ring-primary/40 cursor-pointer focus-visible:ring-2 focus-visible:outline-none'
      )}
    >
      {/* Tone stripe */}
      <div
        className={cn('w-1 shrink-0', CONTENT_TYPE_STRIPE[content.contentType])}
        aria-hidden
      />

      <div className="min-w-0 flex-1 p-2.5">
        <div className="flex items-start gap-2">
          {/* Type icon square */}
          <div
            className={cn(
              'flex size-7 shrink-0 items-center justify-center rounded-md',
              config.iconSquare
            )}
          >
            <TypeIcon className="size-3.5" aria-hidden />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <p className="truncate text-sm leading-tight font-medium">
                {content.name}
              </p>
              {content.forkedFrom && !content.forkedFromName && (
                <Split
                  className="text-muted-foreground size-3 shrink-0"
                  aria-hidden
                />
              )}
              {(content.starCount ?? 0) > 5 && (
                <Sparkles
                  className="size-3 shrink-0 text-amber-500"
                  aria-hidden
                />
              )}
              {headerAccessory}
            </div>
            <p className="text-muted-foreground mt-0.5 line-clamp-2 text-xs">
              {getDescription()}
            </p>
            {content.forkedFrom && content.forkedFromName && (
              <p className="text-muted-foreground mt-0.5 flex items-center gap-1 text-[11px]">
                <Split className="size-3 shrink-0" aria-hidden />
                <span className="truncate">
                  Split from {content.forkedFromName}
                </span>
              </p>
            )}
          </div>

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

        <CardStatPreview content={content} />

        <CardBadges content={content} />

        <CardStats
          starCount={content.starCount ?? 0}
          commentCount={content.commentCount ?? 0}
          viewCount={content.viewCount}
          forkCount={content.forkCount}
          campaignLinksCount={content.campaignLinks?.length}
          isStarred={isStarred}
          canInteract={canInteract}
          onToggleStar={onToggleStar}
          updatedAt={content.updatedAt}
        />
      </div>
    </div>
  );
}
