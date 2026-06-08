import { Link } from '@tanstack/react-router';
import {
  ArrowRight,
  Clock,
  Eye,
  MoreHorizontal,
  Plus,
  Shield,
  Trash2,
  Undo2,
  User,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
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
import type { CharacterSummary } from '@/lib/api/characters';
import { cn } from '@/lib/utils';
import { getClassVisualConfig } from '@/lib/utils/class-visual-config';
import { formatRelativeTimeOptional } from '@/lib/utils/date';
import { getInitials } from '@/lib/utils/string';

function CharacterMetaChips({ character }: { character: CharacterSummary }) {
  if (!character.ancestry && !character.community) return null;

  return (
    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
      {character.ancestry && (
        <span className="bg-muted/80 text-muted-foreground inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px]">
          <User className="size-3" />
          {character.ancestry}
        </span>
      )}
      {character.community && (
        <span className="bg-muted/80 text-muted-foreground inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px]">
          <Shield className="size-3" />
          {character.community}
        </span>
      )}
    </div>
  );
}

interface CharacterSummaryCardProps {
  character: CharacterSummary;
  variant?: 'active' | 'trash';
  isPending?: boolean;
  openHref?: {
    to: '/character/$characterId';
    params: { characterId: string };
    search: { tab: 'combat' };
  };
  quickViewHref?: {
    to: '/character/view/$characterId';
    params: { characterId: string };
    search: { tab: 'combat' };
  };
  onDelete?: (id: string) => void;
  onRestore?: (id: string) => void;
  onPermanentDelete?: (id: string) => void;
}

function CharacterSummaryCard({
  character,
  variant = 'active',
  isPending = false,
  openHref,
  quickViewHref,
  onDelete,
  onRestore,
  onPermanentDelete,
}: CharacterSummaryCardProps) {
  const config = getClassVisualConfig(character.className);
  const ClassIcon = config.icon;
  const isTrash = variant === 'trash';
  const relativeTime = formatRelativeTimeOptional(
    isTrash ? (character.deletedAt ?? character.updatedAt) : character.updatedAt
  );
  const initials = getInitials(character.name || '?');

  const sheetLink = openHref ?? {
    to: '/character/$characterId' as const,
    params: { characterId: character.id },
    search: { tab: 'combat' as const },
  };
  const viewLink = quickViewHref ?? {
    to: '/character/view/$characterId' as const,
    params: { characterId: character.id },
    search: { tab: 'combat' as const },
  };

  return (
    <Card
      className={cn(
        'group relative overflow-hidden py-0 transition-all duration-200',
        'cursor-pointer hover:-translate-y-0.5 hover:shadow-md',
        isTrash && 'border-dashed opacity-90 hover:opacity-100',
        isPending && 'opacity-50',
        config.border
      )}
    >
      <div className={cn('h-1 bg-gradient-to-r', config.cardGradient)} />
      <div
        className={cn(
          'pointer-events-none absolute inset-0 bg-gradient-to-br opacity-20',
          config.gradient
        )}
      />

      {!isTrash && (
        <Link
          {...sheetLink}
          className="absolute inset-0 z-[1]"
          aria-label={`Open ${character.name}`}
        />
      )}

      <div className="pointer-events-none relative flex items-start gap-3 p-3.5 sm:p-4">
        <div
          className={cn(
            'ring-border/40 flex size-11 shrink-0 items-center justify-center rounded-xl text-sm font-bold shadow-sm ring-1 sm:size-12',
            config.tint,
            config.text,
            isTrash && 'opacity-75'
          )}
        >
          {initials}
        </div>

        <div className="min-w-0 flex-1 pr-14 sm:pr-16">
          <div className="flex flex-wrap items-center gap-2">
            <p
              className={cn(
                'truncate text-sm font-semibold sm:text-base',
                isTrash && 'text-muted-foreground',
                !isTrash && 'group-hover:text-primary transition-colors'
              )}
            >
              {character.name}
            </p>
            <Badge
              variant="secondary"
              className={cn(
                'h-5 shrink-0 px-1.5 text-[10px] tabular-nums sm:text-[11px]',
                config.bg,
                config.text
              )}
            >
              Lvl {character.level}
            </Badge>
            {isTrash && (
              <Badge variant="outline" className="h-5 text-[10px] font-normal">
                In trash
              </Badge>
            )}
          </div>

          <p
            className={cn(
              'mt-0.5 flex flex-wrap items-center gap-x-1.5 text-xs sm:text-sm',
              config.text
            )}
          >
            <span className="inline-flex items-center gap-1 font-medium">
              <ClassIcon className="size-3.5 shrink-0" />
              {character.className}
            </span>
            {character.subclass && (
              <>
                <span className="text-muted-foreground/50">·</span>
                <span className="text-muted-foreground font-normal">
                  {character.subclass}
                </span>
              </>
            )}
          </p>

          <CharacterMetaChips character={character} />

          {relativeTime && (
            <p className="text-muted-foreground mt-1.5 inline-flex items-center gap-1 text-[11px]">
              <Clock className="size-3" />
              {isTrash ? 'Deleted' : 'Updated'} {relativeTime}
            </p>
          )}
        </div>

        {/* Desktop hover actions — above the card link */}
        <div className="pointer-events-auto absolute top-3 right-3 z-[2] hidden items-center gap-1 sm:flex">
          {!isTrash ? (
            <>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="bg-card/90 size-8 opacity-0 backdrop-blur-sm transition-opacity group-focus-within:opacity-100 group-hover:opacity-100"
                    asChild
                  >
                    <Link {...viewLink} onClick={e => e.stopPropagation()}>
                      <Eye className="size-4" />
                    </Link>
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Quick view</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="bg-card/90 text-destructive hover:bg-destructive/10 size-8 opacity-0 backdrop-blur-sm transition-opacity group-focus-within:opacity-100 group-hover:opacity-100"
                    onClick={e => {
                      e.preventDefault();
                      e.stopPropagation();
                      onDelete?.(character.id);
                    }}
                    disabled={isPending}
                    aria-label="Move to trash"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Move to trash</TooltipContent>
              </Tooltip>
            </>
          ) : (
            <>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="bg-card/90 size-8 text-green-600 opacity-0 backdrop-blur-sm transition-opacity group-focus-within:opacity-100 group-hover:opacity-100 hover:bg-green-500/10"
                    onClick={e => {
                      e.preventDefault();
                      e.stopPropagation();
                      onRestore?.(character.id);
                    }}
                    disabled={isPending}
                    aria-label="Restore character"
                  >
                    <Undo2 className="size-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Restore</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="bg-card/90 text-destructive hover:bg-destructive/10 size-8 opacity-0 backdrop-blur-sm transition-opacity group-focus-within:opacity-100 group-hover:opacity-100"
                    onClick={e => {
                      e.preventDefault();
                      e.stopPropagation();
                      onPermanentDelete?.(character.id);
                    }}
                    disabled={isPending}
                    aria-label="Delete permanently"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Delete permanently</TooltipContent>
              </Tooltip>
            </>
          )}
        </div>

        {/* Mobile overflow menu — above the card link */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="pointer-events-auto absolute top-3 right-3 z-[2] size-8 shrink-0 sm:hidden"
              aria-label={`Actions for ${character.name}`}
              onClick={e => e.stopPropagation()}
            >
              <MoreHorizontal className="size-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            {!isTrash ? (
              <>
                <DropdownMenuItem asChild>
                  <Link {...sheetLink}>Open sheet</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link {...viewLink}>
                    <Eye className="size-4" />
                    Quick view
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  variant="destructive"
                  onClick={() => onDelete?.(character.id)}
                  disabled={isPending}
                >
                  <Trash2 className="size-4" />
                  Move to trash
                </DropdownMenuItem>
              </>
            ) : (
              <>
                <DropdownMenuItem
                  onClick={() => onRestore?.(character.id)}
                  disabled={isPending}
                >
                  <Undo2 className="size-4" />
                  Restore
                </DropdownMenuItem>
                <DropdownMenuItem
                  variant="destructive"
                  onClick={() => onPermanentDelete?.(character.id)}
                  disabled={isPending}
                >
                  <Trash2 className="size-4" />
                  Delete permanently
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </Card>
  );
}

export function CharacterContinueLink({
  character,
}: {
  character: CharacterSummary;
}) {
  const config = getClassVisualConfig(character.className);

  return (
    <Link
      to="/character/$characterId"
      params={{ characterId: character.id }}
      search={{ tab: 'combat' }}
      className={cn(
        'text-muted-foreground hover:text-foreground inline-flex max-w-full items-center gap-1 text-xs transition-colors',
        config.text
      )}
    >
      <span className="truncate">
        Continue{' '}
        <span className="text-foreground font-medium">{character.name}</span>
      </span>
      <ArrowRight className="size-3 shrink-0" />
    </Link>
  );
}

export function CharacterRosterItem({
  character,
  onDelete,
  isDeleting,
}: {
  character: CharacterSummary;
  onDelete: (id: string) => void;
  isDeleting: boolean;
  compact?: boolean;
}) {
  return (
    <CharacterSummaryCard
      character={character}
      variant="active"
      isPending={isDeleting}
      onDelete={onDelete}
    />
  );
}

export const CharacterCard = CharacterRosterItem;
export const CharacterListRow = CharacterRosterItem;

export function RecycleBinCard({
  character,
  onRestore,
  onPermanentDelete,
  isRestoring,
  isDeleting,
}: {
  character: CharacterSummary;
  onRestore: (id: string) => void;
  onPermanentDelete: (id: string) => void;
  isRestoring: boolean;
  isDeleting: boolean;
}) {
  return (
    <CharacterSummaryCard
      character={character}
      variant="trash"
      isPending={isRestoring || isDeleting}
      onRestore={onRestore}
      onPermanentDelete={onPermanentDelete}
    />
  );
}

export function CreateCharacterCard({
  onCreate,
  disabled,
}: {
  onCreate: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onCreate}
      disabled={disabled}
      className="border-border/80 bg-muted/20 text-muted-foreground hover:border-primary/35 hover:bg-primary/5 hover:text-foreground flex w-full items-center justify-center gap-2 rounded-xl border border-dashed px-3 py-3 text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-50"
    >
      <Plus className="size-4" />
      New character
    </button>
  );
}

export function CharacterFeaturedCard({
  character,
}: {
  character: CharacterSummary;
}) {
  return <CharacterContinueLink character={character} />;
}
