/**
 * Homebrew Content Card
 *
 * Display card for homebrew content with preview and actions.
 */
import { GitFork, Sparkles } from 'lucide-react';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import type { HomebrewContent } from '@/lib/schemas/homebrew';
import { cn } from '@/lib/utils';

import {
  CardActionsMenu,
  CardBadges,
  CardStats,
  CONTENT_TYPE_CONFIG,
} from './homebrew-card-sections';

interface HomebrewCardProps {
  content: HomebrewContent;
  isOwner?: boolean;
  isStarred?: boolean;
  isLinkedToCampaign?: boolean;
  onView?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onFork?: () => void;
  onLinkToCampaign?: () => void;
  onToggleStar?: () => void;
  onAddToCollection?: () => void;
  onAddToCharacter?: () => void;
  canInteract?: boolean;
}

export function HomebrewCard({
  content,
  isOwner = false,
  isStarred = false,
  isLinkedToCampaign = false,
  onView,
  onEdit,
  onDelete,
  onFork,
  onLinkToCampaign,
  onToggleStar,
  onAddToCollection,
  onAddToCharacter,
  canInteract = true,
}: HomebrewCardProps) {
  const config = CONTENT_TYPE_CONFIG[content.contentType];
  const TypeIcon = config.icon as React.ComponentType<{ className?: string }>;

  const getDescription = (): string => {
    if ('description' in content.content && content.content.description) {
      return content.content.description;
    }
    return 'No description available.';
  };

  return (
    <Card
      className={cn(
        'group relative overflow-hidden border-l-4 transition-all duration-200',
        'hover:-translate-y-0.5 hover:shadow-lg',
        config.borderColor
      )}
    >
      {/* Subtle top gradient bar */}
      <div
        className={cn(
          'h-1 w-full opacity-60',
          config.bgColor.replace('/10', '')
        )}
      />

      <CardHeader className="pt-4 pb-2">
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 flex-1 gap-3">
            {/* Type Icon */}
            <div
              className={cn(
                'flex size-11 shrink-0 items-center justify-center rounded-xl',
                'ring-1 ring-black/5',
                config.bgColor
              )}
            >
              <TypeIcon className={cn('size-5', config.color)} />
            </div>
            <div className="min-w-0 flex-1">
              <CardTitle className="flex items-center gap-2 text-base leading-tight">
                <span className="truncate font-semibold">{content.name}</span>
                {content.forkedFrom && (
                  <span className="shrink-0">
                    <GitFork className="text-muted-foreground size-3.5" />
                  </span>
                )}
                {(content.starCount ?? 0) > 5 && (
                  <Sparkles className="size-3.5 shrink-0 text-amber-500" />
                )}
              </CardTitle>
              <CardDescription className="mt-1 line-clamp-2 text-sm leading-relaxed">
                {getDescription()}
              </CardDescription>
            </div>
          </div>

          <CardActionsMenu
            isOwner={isOwner}
            isLinkedToCampaign={isLinkedToCampaign}
            onView={onView}
            onEdit={onEdit}
            onDelete={onDelete}
            onFork={onFork}
            onLinkToCampaign={onLinkToCampaign}
            onAddToCollection={onAddToCollection}
            onAddToCharacter={onAddToCharacter}
          />
        </div>
      </CardHeader>

      <CardContent className="pt-0">
        <CardBadges
          contentType={content.contentType}
          visibility={content.visibility}
          tags={content.tags}
          config={config}
        />

        <CardStats
          starCount={content.starCount ?? 0}
          commentCount={content.commentCount ?? 0}
          viewCount={content.viewCount}
          forkCount={content.forkCount}
          campaignLinksCount={content.campaignLinks?.length}
          isStarred={isStarred}
          canInteract={canInteract}
          onToggleStar={onToggleStar}
        />
      </CardContent>
    </Card>
  );
}
