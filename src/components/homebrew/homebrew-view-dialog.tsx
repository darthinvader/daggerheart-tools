/**
 * Homebrew View Dialog
 *
 * Read-only dialog for viewing homebrew content details.
 * Provides view-only display with options to edit (if owner) or split a copy.
 * Uses the same detail components as the official content browser.
 * Body pieces live in homebrew-view-shared.tsx (shared with the inline panel).
 */
import { Pencil, Share2, Split, Trash2 } from 'lucide-react';

import { MetaBadge } from '@/components/references/browser/reference-detail-layout';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import type { HomebrewContent } from '@/lib/schemas/homebrew';
import {
  getContentTypeLabel,
  getVisibilityLabel,
} from '@/lib/schemas/homebrew';
import { cn } from '@/lib/utils';

import { HomebrewComments } from './homebrew-comments';
import { CONTENT_TYPE_CONFIG } from './homebrew-list-config';
import {
  getContentTier,
  HomebrewViewBody,
  HomebrewVisibilityIcon,
} from './homebrew-view-shared';

interface HomebrewViewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  content: HomebrewContent | null;
  isOwner?: boolean;
  /** Editor collaborator access — shows Edit even when not the owner. */
  canEdit?: boolean;
  onEdit?: () => void;
  onFork?: () => void;
  onShare?: () => void;
  onDelete?: () => void;
}

export function HomebrewViewDialog({
  open,
  onOpenChange,
  content,
  isOwner = false,
  canEdit = isOwner,
  onEdit,
  onFork,
  onShare,
  onDelete,
}: HomebrewViewDialogProps) {
  if (!content) return null;

  const config = CONTENT_TYPE_CONFIG[content.contentType];
  if (!config) {
    console.warn(
      'Unknown content type in HomebrewViewDialog:',
      content.contentType
    );
    return null;
  }
  const TypeIcon = config.icon;
  const tier = getContentTier(content);
  const showActions =
    onFork || onShare || onDelete || ((isOwner || canEdit) && onEdit);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        aria-describedby={undefined}
        className="gap-0 overflow-hidden p-0 sm:max-w-4xl"
      >
        {/* Tone stripe */}
        <div className={cn('h-1', config.stripe)} aria-hidden />

        {/* Compact header */}
        <div className="px-4 pt-3 sm:px-5">
          <DialogHeader className="flex-row items-start gap-2.5 space-y-0 text-left">
            <div
              className={cn(
                'flex size-7 shrink-0 items-center justify-center rounded-md',
                config.iconSquare
              )}
            >
              <TypeIcon className="size-3.5" aria-hidden />
            </div>
            <div className="min-w-0 flex-1">
              <DialogTitle className="flex items-center gap-1.5 text-base font-semibold">
                <span className="truncate">{content.name}</span>
                {content.forkedFrom && !content.forkedFromName && (
                  <Split
                    className="text-muted-foreground size-3.5 shrink-0"
                    aria-hidden
                  />
                )}
              </DialogTitle>
              <p className="text-muted-foreground mt-0.5 text-xs">
                Homebrew {getContentTypeLabel(content.contentType)}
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
          </DialogHeader>

          {/* Meta badge row */}
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <MetaBadge compact className={cn('gap-1', config.iconSquare)}>
              <TypeIcon className="size-3" aria-hidden />
              {getContentTypeLabel(content.contentType)}
            </MetaBadge>
            {tier && (
              <MetaBadge compact variant="outline" className="tabular-nums">
                Tier {tier}
              </MetaBadge>
            )}
            <MetaBadge compact variant="outline" className="gap-1">
              <HomebrewVisibilityIcon visibility={content.visibility} />
              {getVisibilityLabel(content.visibility)}
            </MetaBadge>
            {content.tags?.map(tag => (
              <MetaBadge key={tag} compact variant="secondary">
                {tag}
              </MetaBadge>
            ))}
          </div>
        </div>

        {/* Content - Using shared detail component */}
        <ScrollArea className="mt-3 max-h-[55vh] px-4 sm:px-5">
          <HomebrewViewBody content={content} />
        </ScrollArea>

        {/* Comments */}
        <div className="border-t px-4 py-3 sm:px-5">
          <HomebrewComments homebrewId={content.id} />
        </div>

        {/* Actions footer */}
        {showActions && (
          <div className="border-border/60 flex flex-wrap items-center justify-end gap-1.5 border-t px-4 py-2.5 sm:px-5">
            {onDelete && (
              <Button
                size="sm"
                variant="outline"
                className="text-destructive hover:text-destructive mr-auto h-8"
                onClick={onDelete}
              >
                <Trash2 className="mr-1 size-3.5" />
                Delete
              </Button>
            )}
            {(isOwner || canEdit) && onEdit && (
              <Button
                size="sm"
                variant="outline"
                className="h-8"
                onClick={onEdit}
              >
                <Pencil className="mr-1 size-3.5" />
                Edit
              </Button>
            )}
            {onShare && (
              <Button
                size="sm"
                variant="outline"
                className="h-8"
                onClick={onShare}
              >
                <Share2 className="mr-1 size-3.5" />
                Share…
              </Button>
            )}
            {onFork && (
              <Button size="sm" className="h-8" onClick={onFork}>
                <Split className="mr-1 size-3.5" />
                Split a copy
              </Button>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
