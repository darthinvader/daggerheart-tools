/**
 * Homebrew Card Section Components
 *
 * Compact section components for the homebrew card (actions menu, meta
 * badges, stat preview, stats row) in the gm-surface idiom.
 */
import {
  BookOpen,
  Eye,
  FileEdit,
  Globe,
  Link2,
  Lock,
  MessageSquare,
  MoreVertical,
  Pencil,
  Share2,
  Split,
  Star,
  Trash2,
  Users,
} from 'lucide-react';

import {
  CONTENT_TYPE_CONFIG,
  roleColors,
  tierColors,
} from '@/components/homebrew/homebrew-list-config';
import { MetaBadge } from '@/components/references/browser/reference-detail-layout';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import type { HomebrewContent } from '@/lib/schemas/homebrew';
import {
  getContentTypeLabel,
  getVisibilityLabel,
} from '@/lib/schemas/homebrew';
import { cn } from '@/lib/utils';

// =====================================================================================
// VisibilityIcon
// =====================================================================================

interface VisibilityIconProps {
  visibility: HomebrewContent['visibility'];
}

export function VisibilityIcon({ visibility }: VisibilityIconProps) {
  switch (visibility) {
    case 'public':
      return <Globe className="size-3 text-green-500" />;
    case 'draft':
      return <FileEdit className="size-3 text-sky-500" />;
    default:
      return <Lock className="size-3 text-amber-500" />;
  }
}

// =====================================================================================
// CardActionsMenu
// =====================================================================================

interface CardActionsMenuProps {
  isOwner: boolean;
  /** Editor collaborator access — allows Edit but not owner-only actions. */
  canEdit?: boolean;
  isLinkedToCampaign: boolean;
  isPublic: boolean;
  onView?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onFork?: () => void;
  onShare?: () => void;
  onToggleVisibility?: () => void;
  onLinkToCampaign?: () => void;
  onAddToCollection?: () => void;
  onAddToCharacter?: () => void;
}

export function CardActionsMenu({
  isOwner,
  canEdit = false,
  isLinkedToCampaign,
  isPublic,
  onView,
  onEdit,
  onDelete,
  onFork,
  onShare,
  onToggleVisibility,
  onLinkToCampaign,
  onAddToCollection,
  onAddToCharacter,
}: CardActionsMenuProps) {
  return (
    <DropdownMenu>
      <Tooltip>
        <TooltipTrigger asChild>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              aria-label="More actions"
              onClick={e => e.stopPropagation()}
              className="hover:bg-muted size-7 shrink-0 opacity-100 transition-all sm:opacity-0 sm:group-hover:opacity-100"
            >
              <MoreVertical className="size-3.5" />
            </Button>
          </DropdownMenuTrigger>
        </TooltipTrigger>
        <TooltipContent side="left">
          <p>More actions for this homebrew</p>
        </TooltipContent>
      </Tooltip>
      <DropdownMenuContent align="end" className="w-48" sideOffset={4}>
        {onView && (
          <DropdownMenuItem onClick={onView} className="gap-1.5 text-xs">
            <Eye className="size-3.5" />
            View
          </DropdownMenuItem>
        )}
        {(isOwner || canEdit) && onEdit && (
          <DropdownMenuItem onClick={onEdit} className="gap-1.5 text-xs">
            <Pencil className="size-3.5" />
            Edit
          </DropdownMenuItem>
        )}
        {isOwner && onShare && (
          <DropdownMenuItem onClick={onShare} className="gap-1.5 text-xs">
            <Share2 className="size-3.5" />
            Share…
          </DropdownMenuItem>
        )}
        {isOwner && onToggleVisibility && (
          <DropdownMenuItem
            onClick={onToggleVisibility}
            className="gap-1.5 text-xs"
          >
            {isPublic ? (
              <FileEdit className="size-3.5" />
            ) : (
              <Globe className="size-3.5" />
            )}
            {isPublic ? 'Unpublish to draft' : 'Release to public'}
          </DropdownMenuItem>
        )}
        {onAddToCollection && (
          <DropdownMenuItem
            onClick={onAddToCollection}
            className="gap-1.5 text-xs"
          >
            <BookOpen className="size-3.5" />
            Add to collection
          </DropdownMenuItem>
        )}
        {isOwner && onLinkToCampaign && (
          <DropdownMenuItem
            onClick={onLinkToCampaign}
            className="gap-1.5 text-xs"
          >
            <Link2 className="size-3.5" />
            {isLinkedToCampaign ? 'Unlink from campaign' : 'Link to campaign'}
          </DropdownMenuItem>
        )}
        {onAddToCharacter && (
          <DropdownMenuItem
            onClick={onAddToCharacter}
            className="gap-1.5 text-xs"
          >
            <Users className="size-3.5" />
            Link to character
          </DropdownMenuItem>
        )}
        {onFork && (
          <DropdownMenuItem onClick={onFork} className="gap-1.5 text-xs">
            <Split className="size-3.5" />
            Split a copy
          </DropdownMenuItem>
        )}
        {isOwner && onDelete && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={onDelete}
              variant="destructive"
              className="gap-1.5 text-xs"
            >
              <Trash2 className="size-3.5" />
              Delete
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

// =====================================================================================
// CardBadges — type chip + compact meta chips (tier/level/domain/...) + tags
// =====================================================================================

export interface MetaChip {
  label: string;
  colorClass?: string;
}

function tierChip(tier: unknown): MetaChip | null {
  if (tier == null || tier === '') return null;
  return {
    label: `T${String(tier)}`,
    colorClass: tierColors[String(tier)],
  };
}

export function getMetaChips(content: HomebrewContent): MetaChip[] {
  const chips: (MetaChip | null)[] = [];

  switch (content.contentType) {
    case 'adversary': {
      const { tier, role } = content.content;
      chips.push(tierChip(tier));
      if (role) {
        chips.push({
          label: String(role),
          colorClass: roleColors[String(role)],
        });
      }
      break;
    }
    case 'environment': {
      const { tier, type } = content.content;
      chips.push(tierChip(tier));
      if (type) chips.push({ label: String(type) });
      break;
    }
    case 'domain_card': {
      const { level, domain } = content.content;
      if (level != null) chips.push({ label: `Lv ${level}` });
      if (domain) chips.push({ label: String(domain) });
      break;
    }
    case 'class': {
      const domains = content.content.domains;
      if (domains.length > 0) {
        chips.push({ label: domains.slice(0, 2).join(' / ') });
      }
      break;
    }
    case 'subclass': {
      const parent = content.content.parentClassName;
      if (parent) chips.push({ label: parent });
      break;
    }
    case 'equipment': {
      const raw = content.content as Record<string, unknown>;
      const cat = raw.category as string | undefined;
      const type = raw.type as string | undefined;
      const label =
        cat === 'Weapon' || !cat
          ? type === 'Secondary'
            ? 'Secondary'
            : 'Primary'
          : cat;
      chips.push({ label });
      chips.push(tierChip(raw.tier));
      break;
    }
    case 'item': {
      chips.push(tierChip(content.content.tier));
      if (content.content.category) {
        chips.push({ label: content.content.category });
      }
      break;
    }
    default:
      break;
  }

  return chips.filter((chip): chip is MetaChip => chip !== null);
}

export function CardBadges({ content }: { content: HomebrewContent }) {
  const config = CONTENT_TYPE_CONFIG[content.contentType];
  const TypeIcon = config.icon;
  const chips = getMetaChips(content);
  const tags = content.tags ?? [];

  return (
    <div className="mt-1.5 flex flex-wrap items-center gap-1">
      <MetaBadge compact className={config.chip}>
        <TypeIcon className="size-2.5" aria-hidden />
        {getContentTypeLabel(content.contentType)}
      </MetaBadge>
      {chips.map(chip => (
        <MetaBadge
          key={chip.label}
          compact
          className={chip.colorClass ?? 'bg-muted/60 text-muted-foreground'}
        >
          {chip.label}
        </MetaBadge>
      ))}
      <MetaBadge
        compact
        variant="outline"
        title={getVisibilityLabel(content.visibility)}
        className="text-muted-foreground"
      >
        <VisibilityIcon visibility={content.visibility} />
        {getVisibilityLabel(content.visibility)}
      </MetaBadge>
      {tags.slice(0, 3).map(tag => (
        <span
          key={tag}
          className="border-border/60 text-muted-foreground inline-flex items-center rounded border px-1.5 py-0.5 text-[10px]"
        >
          {tag}
        </span>
      ))}
      {tags.length > 3 && (
        <span className="text-muted-foreground text-[10px]">
          +{tags.length - 3}
        </span>
      )}
    </div>
  );
}

// =====================================================================================
// CardStatPreview — one-line key-stat preview (adversary / domain card)
// =====================================================================================

function getStatPreviewParts(content: HomebrewContent): string[] {
  if (content.contentType === 'adversary') {
    const { tier, difficulty, thresholds, hp } = content.content;
    const parts: string[] = [];
    if (tier != null && tier !== '') parts.push(`T${String(tier)}`);
    if (difficulty != null) parts.push(`Diff ${difficulty}`);
    // Homebrew thresholds may be free-form text; only object form has major/severe
    if (thresholds != null && typeof thresholds === 'object') {
      const { major, severe } = thresholds;
      if (major != null && severe != null) parts.push(`${major}/${severe}`);
    }
    if (hp != null) parts.push(`${hp} HP`);
    return parts;
  }

  if (content.contentType === 'domain_card') {
    const { level, recallCost, hopeCost, domain } = content.content;
    const parts: string[] = [];
    if (level != null) parts.push(`Lv ${level}`);
    const recall = recallCost ?? hopeCost;
    if (recall != null) parts.push(`Recall ${recall}`);
    if (domain) parts.push(String(domain));
    return parts;
  }

  return [];
}

export function CardStatPreview({ content }: { content: HomebrewContent }) {
  const parts = getStatPreviewParts(content);
  if (parts.length === 0) return null;

  return (
    <p className="text-muted-foreground mt-1 text-[11px] tabular-nums">
      {parts.join(' · ')}
    </p>
  );
}

// =====================================================================================
// CardStats
// =====================================================================================

interface CardStatsProps {
  starCount: number;
  commentCount: number;
  viewCount?: number;
  forkCount?: number;
  campaignLinksCount?: number;
  isStarred: boolean;
  canInteract: boolean;
  onToggleStar?: () => void;
  updatedAt?: string;
}

export function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function CardStats({
  starCount,
  commentCount,
  viewCount,
  forkCount,
  campaignLinksCount,
  isStarred,
  canInteract,
  onToggleStar,
  updatedAt,
}: CardStatsProps) {
  const updatedLabel = updatedAt ? formatShortDate(updatedAt) : '';

  return (
    <div className="text-muted-foreground mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px]">
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            onClick={e => {
              e.stopPropagation();
              onToggleStar?.();
            }}
            disabled={!canInteract || !onToggleStar}
            aria-pressed={isStarred}
            className="flex items-center gap-1 rounded px-1 py-0.5 transition-colors hover:bg-amber-500/10 disabled:opacity-50"
          >
            <Star
              className={cn(
                'size-3 transition-colors',
                isStarred
                  ? 'fill-amber-500 text-amber-500'
                  : 'text-muted-foreground'
              )}
            />
            <span
              className={cn(
                'font-medium tabular-nums',
                isStarred && 'text-amber-600'
              )}
            >
              {starCount}
            </span>
          </button>
        </TooltipTrigger>
        <TooltipContent side="bottom" className="max-w-xs">
          <p className="font-medium">
            {isStarred ? 'Remove from Quicklist' : 'Add to Quicklist'}
          </p>
          <p className="text-muted-foreground text-xs">
            {isStarred
              ? 'Remove this homebrew from your quicklist for fast access.'
              : 'Star this homebrew to add it to your quicklist for fast access during play.'}
          </p>
        </TooltipContent>
      </Tooltip>

      {commentCount > 0 && (
        <Tooltip>
          <TooltipTrigger asChild>
            <span className="flex items-center gap-1 px-0.5 tabular-nums">
              <MessageSquare className="size-3" /> {commentCount}
            </span>
          </TooltipTrigger>
          <TooltipContent side="bottom">
            <p>Comments and feedback from the community</p>
          </TooltipContent>
        </Tooltip>
      )}
      {viewCount !== undefined && viewCount > 0 && (
        <Tooltip>
          <TooltipTrigger asChild>
            <span className="flex items-center gap-1 px-0.5 tabular-nums">
              <Eye className="size-3" /> {viewCount}
            </span>
          </TooltipTrigger>
          <TooltipContent side="bottom">
            <p>Total number of views</p>
          </TooltipContent>
        </Tooltip>
      )}
      {forkCount !== undefined && forkCount > 0 && (
        <Tooltip>
          <TooltipTrigger asChild>
            <span className="flex items-center gap-1 px-0.5 tabular-nums">
              <Split className="size-3" /> {forkCount}
            </span>
          </TooltipTrigger>
          <TooltipContent side="bottom">
            <p>Times this homebrew has been split by others</p>
          </TooltipContent>
        </Tooltip>
      )}
      {campaignLinksCount !== undefined && campaignLinksCount > 0 && (
        <Tooltip>
          <TooltipTrigger asChild>
            <span className="flex items-center gap-1 px-0.5 tabular-nums">
              <Link2 className="size-3" /> {campaignLinksCount}
            </span>
          </TooltipTrigger>
          <TooltipContent side="bottom">
            <p>Number of campaigns this homebrew is linked to</p>
          </TooltipContent>
        </Tooltip>
      )}

      {updatedLabel && (
        <span className="ml-auto text-[10px]">Updated {updatedLabel}</span>
      )}
    </div>
  );
}
