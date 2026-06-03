import { Link } from '@tanstack/react-router';
import {
  Clock,
  Shield,
  Sparkles,
  Sword,
  Trash2,
  Undo2,
  User,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import type { CharacterSummary } from '@/lib/api/characters';
import { cn } from '@/lib/utils';

const CLASS_CONFIG: Record<
  string,
  { border: string; bg: string; text: string; icon: typeof Sword }
> = {
  bard: {
    border: 'border-l-violet-500',
    bg: 'bg-violet-500/15',
    text: 'text-violet-600 dark:text-violet-400',
    icon: Sparkles,
  },
  druid: {
    border: 'border-l-green-500',
    bg: 'bg-green-500/15',
    text: 'text-green-600 dark:text-green-400',
    icon: Shield,
  },
  guardian: {
    border: 'border-l-sky-500',
    bg: 'bg-sky-500/15',
    text: 'text-sky-600 dark:text-sky-400',
    icon: Shield,
  },
  ranger: {
    border: 'border-l-emerald-500',
    bg: 'bg-emerald-500/15',
    text: 'text-emerald-600 dark:text-emerald-400',
    icon: Sword,
  },
  rogue: {
    border: 'border-l-slate-500',
    bg: 'bg-slate-500/15',
    text: 'text-slate-600 dark:text-slate-400',
    icon: Sword,
  },
  seraph: {
    border: 'border-l-amber-500',
    bg: 'bg-amber-500/15',
    text: 'text-amber-600 dark:text-amber-400',
    icon: Sparkles,
  },
  sorcerer: {
    border: 'border-l-red-500',
    bg: 'bg-red-500/15',
    text: 'text-red-600 dark:text-red-400',
    icon: Sparkles,
  },
  warrior: {
    border: 'border-l-orange-500',
    bg: 'bg-orange-500/15',
    text: 'text-orange-600 dark:text-orange-400',
    icon: Sword,
  },
  wizard: {
    border: 'border-l-indigo-500',
    bg: 'bg-indigo-500/15',
    text: 'text-indigo-600 dark:text-indigo-400',
    icon: Sparkles,
  },
};

function getClassConfig(className: string) {
  const key = className.toLowerCase();
  return (
    CLASS_CONFIG[key] ?? {
      border: 'border-l-primary',
      bg: 'bg-primary/15',
      text: 'text-primary',
      icon: User,
    }
  );
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function formatRelativeTime(dateString: string | undefined): string | null {
  if (!dateString) return null;
  const now = Date.now();
  const then = new Date(dateString).getTime();
  const diffMs = now - then;
  const diffMins = Math.floor(diffMs / 60_000);
  const diffHours = Math.floor(diffMs / 3_600_000);
  const diffDays = Math.floor(diffMs / 86_400_000);

  if (diffMins < 1) return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 30) return `${diffDays}d ago`;
  return new Date(dateString).toLocaleDateString();
}

export function CharacterCard({
  character,
  onDelete,
  isDeleting,
}: {
  character: CharacterSummary;
  onDelete: (id: string) => void;
  isDeleting: boolean;
}) {
  const config = getClassConfig(character.className);
  const ClassIcon = config.icon;
  const relativeTime = formatRelativeTime(character.updatedAt);
  const initials = getInitials(character.name || '?');

  return (
    <div
      className={cn(
        'group bg-card relative overflow-hidden rounded-xl border border-l-[5px] transition-all duration-300',
        'hover:shadow-primary/5 focus-within:ring-primary/20 focus-within:ring-2 hover:-translate-y-1 hover:shadow-xl',
        config.border,
        isDeleting && 'opacity-50'
      )}
    >
      {/* Top accent bar background */}
      <div
        className={cn(
          'absolute inset-x-0 top-0 h-1.5 opacity-60',
          config.bg.replace('/15', '')
        )}
      />

      <Link
        to="/character/$characterId"
        params={{ characterId: character.id }}
        search={{ tab: 'quick' }}
        className="block rounded-xl p-4 outline-none sm:p-5"
      >
        <div className="flex items-start gap-3 sm:gap-4">
          {/* Avatar with initials */}
          <div
            className={cn(
              'flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-sm font-bold tracking-wide',
              config.bg,
              config.text
            )}
          >
            {initials}
          </div>

          {/* Info */}
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h3 className="truncate text-base font-semibold sm:text-lg">
                  {character.name}
                </h3>
                <p className="text-muted-foreground mt-0.5 flex flex-wrap items-center gap-x-1.5 text-xs sm:text-sm">
                  <span
                    className={cn(
                      'inline-flex items-center gap-1',
                      config.text
                    )}
                  >
                    <ClassIcon className="size-3" />
                    {character.className}
                  </span>
                  {character.subclass && (
                    <>
                      <span className="text-muted-foreground/50">·</span>
                      <span>{character.subclass}</span>
                    </>
                  )}
                </p>
              </div>

              {/* Level badge */}
              <div className="flex shrink-0 flex-col items-center">
                <span
                  className={cn(
                    'flex h-8 w-8 items-center justify-center rounded-lg text-sm font-bold',
                    config.bg,
                    config.text
                  )}
                >
                  {character.level}
                </span>
                <span className="text-muted-foreground text-[10px] font-medium tracking-wider uppercase">
                  Lvl
                </span>
              </div>
            </div>

            {/* Meta row */}
            <div className="text-muted-foreground mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px]">
              {character.ancestry && (
                <span className="bg-muted inline-flex items-center gap-1 rounded-full px-2 py-0.5">
                  <User className="size-3" />
                  {character.ancestry}
                </span>
              )}
              {character.community && (
                <span className="bg-muted inline-flex items-center gap-1 rounded-full px-2 py-0.5">
                  <Shield className="size-3" />
                  {character.community}
                </span>
              )}
              {relativeTime && (
                <span className="ml-auto inline-flex items-center gap-1">
                  <Clock className="size-3" />
                  {relativeTime}
                </span>
              )}
            </div>
          </div>
        </div>
      </Link>

      {/* Action buttons - visible on hover/focus (desktop only) */}
      <div className="absolute top-3 right-3 hidden items-center gap-1 opacity-0 transition-opacity duration-200 group-hover:opacity-100 focus-within:opacity-100 sm:flex">
        <Button
          variant="ghost"
          size="icon"
          className="bg-card/80 text-destructive hover:bg-destructive/10 h-8 w-8 backdrop-blur-sm"
          onClick={e => {
            e.preventDefault();
            e.stopPropagation();
            onDelete(character.id);
          }}
          disabled={isDeleting}
          aria-label="Delete character"
        >
          <Trash2 className="size-4" />
        </Button>
      </div>

      {/* Mobile-friendly always-visible delete (small touch target) */}
      <button
        type="button"
        className="text-muted-foreground/60 hover:bg-destructive/10 hover:text-destructive absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-lg transition-colors active:scale-95 sm:hidden"
        onClick={e => {
          e.preventDefault();
          e.stopPropagation();
          onDelete(character.id);
        }}
        disabled={isDeleting}
        aria-label="Delete character"
      >
        <Trash2 className="size-4" />
      </button>
    </div>
  );
}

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
  const config = getClassConfig(character.className);
  const initials = getInitials(character.name || '?');
  const isPending = isRestoring || isDeleting;

  return (
    <div
      className={cn(
        'bg-muted/30 relative overflow-hidden rounded-xl border border-dashed p-4 transition-all sm:p-5',
        isPending && 'opacity-50'
      )}
    >
      <div className="flex items-start gap-3 sm:gap-4">
        <div
          className={cn(
            'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-xs font-bold opacity-50',
            config.bg,
            config.text
          )}
        >
          {initials}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-muted-foreground truncate text-sm font-semibold">
            {character.name}
          </h3>
          <p className="text-muted-foreground mt-0.5 text-xs">
            Level {character.level} {character.ancestry} {character.className}
            {character.subclass && ` (${character.subclass})`}
          </p>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-end gap-2 border-t border-dashed pt-3">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onRestore(character.id)}
          disabled={isPending}
          className="h-8 text-xs"
        >
          <Undo2 className="mr-1.5 size-3.5" />
          Restore
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="text-destructive hover:text-destructive hover:bg-destructive/10 h-8 w-8"
          onClick={() => onPermanentDelete(character.id)}
          disabled={isPending}
          aria-label="Permanently delete"
        >
          <Trash2 className="size-4" />
        </Button>
      </div>
    </div>
  );
}
