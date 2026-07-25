/**
 * Homebrew View Panel
 *
 * Inline read view for homebrew content on the /homebrew routes — replaces
 * HomebrewViewDialog there (the dialog remains for the campaign homebrew
 * tab). Same shared detail body, laid out as a full content-area panel with
 * a Back button, a meta right rail, and comments below.
 */
import { ArrowLeft, Pencil, Share2, Split, Trash2 } from 'lucide-react';

import { MetaBadge } from '@/components/references/browser/reference-detail-layout';
import { Button } from '@/components/ui/button';
import type { HomebrewContent } from '@/lib/schemas/homebrew';
import {
  getContentTypeLabel,
  getVisibilityLabel,
} from '@/lib/schemas/homebrew';
import { cn } from '@/lib/utils';

import { ContentDetail } from './content-detail-views';
import { HomebrewComments } from './homebrew-comments';
import { HomebrewHistoryPanel } from './homebrew-history-panel';
import { CONTENT_TYPE_CONFIG } from './homebrew-list-config';
import {
  getContentTier,
  HomebrewBalanceReport,
  HomebrewStatsRow,
  HomebrewVisibilityIcon,
} from './homebrew-view-shared';

interface HomebrewViewPanelProps {
  content: HomebrewContent;
  isOwner?: boolean;
  /** Editor collaborator access — shows Edit even when not the owner. */
  canEdit?: boolean;
  onBack: () => void;
  onEdit?: () => void;
  onFork?: () => void;
  onShare?: () => void;
  onDelete?: () => void;
}

function formatMetaDate(iso: string): string {
  const date = new Date(iso);
  return Number.isNaN(date.getTime())
    ? iso
    : date.toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
}

export function HomebrewViewPanel({
  content,
  isOwner = false,
  canEdit = isOwner,
  onBack,
  onEdit,
  onFork,
  onShare,
  onDelete,
}: HomebrewViewPanelProps) {
  const config = CONTENT_TYPE_CONFIG[content.contentType];
  if (!config) {
    console.warn(
      'Unknown content type in HomebrewViewPanel:',
      content.contentType
    );
    return null;
  }
  const TypeIcon = config.icon;
  const tier = getContentTier(content);

  return (
    <div
      data-testid="homebrew-view-panel"
      className="border-border/60 bg-background flex h-full flex-col rounded-lg border"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center gap-2 border-b px-3 py-2">
        <Button
          variant="ghost"
          size="sm"
          className="h-7 gap-1 px-2 text-xs"
          onClick={onBack}
        >
          <ArrowLeft className="size-3.5" aria-hidden />
          Back
        </Button>
        <span
          className={cn(
            'flex size-7 shrink-0 items-center justify-center rounded-md',
            config.iconSquare
          )}
        >
          <TypeIcon className="size-3.5" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <h2 className="truncate text-sm font-semibold">{content.name}</h2>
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
          </div>
          {content.forkedFrom && content.forkedFromName && (
            <p className="text-muted-foreground mt-0.5 flex items-center gap-1 text-[11px]">
              <Split className="size-3 shrink-0" aria-hidden />
              <span className="truncate">
                Split from {content.forkedFromName}
              </span>
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {(isOwner || canEdit) && onEdit && (
            <Button
              size="sm"
              variant="outline"
              className="h-7 gap-1 text-xs"
              onClick={onEdit}
            >
              <Pencil className="size-3.5" aria-hidden />
              Edit
            </Button>
          )}
          {onShare && (
            <Button
              size="sm"
              variant="outline"
              className="h-7 gap-1 text-xs"
              onClick={onShare}
            >
              <Share2 className="size-3.5" aria-hidden />
              Share…
            </Button>
          )}
          {onDelete && (
            <Button
              size="sm"
              variant="ghost"
              className="text-destructive hover:text-destructive h-7 gap-1 text-xs"
              onClick={onDelete}
            >
              <Trash2 className="size-3.5" aria-hidden />
              Delete
            </Button>
          )}
          {onFork && (
            <Button size="sm" className="h-7 gap-1 text-xs" onClick={onFork}>
              <Split className="size-3.5" aria-hidden />
              Split a copy
            </Button>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto px-4 py-3">
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_300px]">
          {/* Main column: typed detail + balance report */}
          <div className="min-w-0">
            <ContentDetail
              contentType={content.contentType}
              rawData={content.content}
            />
            <div className="mt-4">
              <HomebrewBalanceReport content={content} />
            </div>
          </div>

          {/* Right rail: engagement stats, dates, tags, history */}
          <aside className="flex flex-col space-y-3">
            <div className="gm-surface-card space-y-2 rounded-lg p-3">
              <HomebrewStatsRow content={content} />
              <div className="border-border/60 text-muted-foreground space-y-1 border-t pt-2 text-xs">
                <p className="flex items-center justify-between gap-2">
                  <span>Created</span>
                  <span className="tabular-nums">
                    {formatMetaDate(content.createdAt)}
                  </span>
                </p>
                <p className="flex items-center justify-between gap-2">
                  <span>Updated</span>
                  <span className="tabular-nums">
                    {formatMetaDate(content.updatedAt)}
                  </span>
                </p>
              </div>
              {content.tags && content.tags.length > 0 && (
                <div className="border-border/60 flex flex-wrap gap-1 border-t pt-2">
                  {content.tags.map(tag => (
                    <MetaBadge key={tag} compact variant="secondary">
                      {tag}
                    </MetaBadge>
                  ))}
                </div>
              )}
            </div>

            <div className="min-h-[160px] flex-1">
              <HomebrewHistoryPanel homebrewId={content.id} />
            </div>
          </aside>
        </div>

        {/* Comments — full width below the grid */}
        <div className="mt-4">
          <HomebrewComments homebrewId={content.id} />
        </div>
      </div>
    </div>
  );
}
