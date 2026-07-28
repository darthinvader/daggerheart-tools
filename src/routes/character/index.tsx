import { createFileRoute, Link } from '@tanstack/react-router';
import { LogIn, Plus, WifiOff } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';

import { useAuth } from '@/components/providers';
import {
  hubPadding,
  HubPage,
  HubSection,
} from '@/components/shared/hub-page-layout';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { CharacterContinueLink } from '@/features/characters/character-cards';
import {
  type CharacterSortDir,
  type CharacterSortKey,
  type CharacterViewMode,
  filterCharacters,
  getCharacterListStats,
  getFeaturedCharacter,
  getUniqueClassNames,
  sortCharacters,
} from '@/features/characters/character-list-utils';
import {
  CharacterRecycleBinSection,
  CharacterRosterSection,
} from '@/features/characters/characters-list-sections';
import {
  useCharactersQuery,
  useDeleteCharacterMutation,
  useEmptyRecyclingBinMutation,
  usePermanentlyDeleteCharacterMutation,
  useRestoreCharacterMutation,
} from '@/features/characters/use-characters-query';
import type { CharacterSummary } from '@/lib/api/characters';
import { browserStorage } from '@/lib/ssr-safe';
import { cn } from '@/lib/utils';

const VIEW_MODE_KEY = 'dht-characters-view-mode';

export const Route = createFileRoute('/character/')({
  component: CharactersPage,
});

function readViewMode(): CharacterViewMode {
  const stored = browserStorage.getItem(VIEW_MODE_KEY);
  if (stored === 'list' || stored === 'grid') return stored;
  if (
    typeof window !== 'undefined' &&
    window.matchMedia('(max-width: 640px)').matches
  ) {
    return 'list';
  }
  return 'grid';
}

function CharactersPageHeader({
  stats,
  canManageCharacters,
  continueCharacter,
}: {
  stats: ReturnType<typeof getCharacterListStats>;
  canManageCharacters: boolean;
  continueCharacter: CharacterSummary | null;
}) {
  const meta =
    stats.total > 0
      ? [
          `${stats.total} hero${stats.total === 1 ? '' : 'es'}`,
          stats.highestLevel > 0 ? `Lv ${stats.highestLevel}` : null,
        ]
          .filter(Boolean)
          .join(' · ')
      : null;

  return (
    <div className={cn(hubPadding, 'border-border/60 border-b py-2')}>
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <h1 className="text-base font-semibold tracking-tight">
              Characters
            </h1>
            {meta && (
              <span className="text-muted-foreground text-xs">{meta}</span>
            )}
          </div>
          {continueCharacter && (
            <div className="mt-0.5">
              <CharacterContinueLink character={continueCharacter} />
            </div>
          )}
        </div>
        {canManageCharacters && (
          <Button asChild size="sm" className="h-8 shrink-0 px-2.5">
            <Link to="/character/new">
              <Plus className="size-3.5" />
              New
            </Link>
          </Button>
        )}
      </div>
    </div>
  );
}

function CharactersLoading() {
  return (
    <HubPage>
      <div className={cn(hubPadding, 'border-border/60 border-b py-2.5')}>
        <div className="skeleton-wave h-5 w-32 rounded" />
      </div>
      <div className={cn(hubPadding, 'py-4')}>
        <div className="skeleton-wave mb-3 h-14 rounded-lg" />
        <div className="skeleton-wave h-9 w-48 rounded-lg" />
      </div>
      <HubSection>
        <div className="skeleton-wave mb-6 h-10 rounded-lg" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="skeleton-wave h-28 rounded-xl" />
          ))}
        </div>
      </HubSection>
    </HubPage>
  );
}

function CharactersError({
  error,
  onRetry,
}: {
  error: unknown;
  onRetry: () => void;
}) {
  return (
    <HubPage>
      <HubSection>
        <Card className="border-red-200 dark:border-red-900">
          <CardContent className="py-8">
            <EmptyState
              title="Failed to load characters"
              description={
                error instanceof Error
                  ? error.message
                  : 'An unexpected error occurred.'
              }
              action={{
                label: 'Try again',
                onClick: onRetry,
                variant: 'outline',
              }}
            />
          </CardContent>
        </Card>
      </HubSection>
    </HubPage>
  );
}

function CharactersContent({
  characters,
  isDeleting,
  isRestoring,
  isPermanentlyDeleting,
  isEmptyingBin,
  canManageCharacters,
  isLocalOnly,
  onDelete,
  onRestore,
  onPermanentDelete,
  onEmptyBin,
}: {
  characters: CharacterSummary[] | undefined;
  isDeleting: boolean;
  isRestoring: boolean;
  isPermanentlyDeleting: boolean;
  isEmptyingBin: boolean;
  canManageCharacters: boolean;
  isLocalOnly: boolean;
  onDelete: (id: string) => void;
  onRestore: (id: string) => void;
  onPermanentDelete: (id: string) => void;
  onEmptyBin: () => void;
}) {
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<CharacterSortKey>('recent');
  const [sortDir, setSortDir] = useState<CharacterSortDir>('desc');
  const [viewMode, setViewMode] = useState<CharacterViewMode>(readViewMode);
  const [classFilter, setClassFilter] = useState<string | null>(null);
  const [trashOpen, setTrashOpen] = useState(false);

  const activeCharacters = useMemo(
    () => (characters ?? []).filter(character => !character.deletedAt),
    [characters]
  );
  const deletedCharacters = useMemo(
    () => (characters ?? []).filter(character => character.deletedAt),
    [characters]
  );
  const stats = useMemo(
    () => getCharacterListStats(activeCharacters),
    [activeCharacters]
  );
  const availableClasses = useMemo(
    () => getUniqueClassNames(activeCharacters),
    [activeCharacters]
  );
  const featuredCharacter = useMemo(
    () => getFeaturedCharacter(activeCharacters),
    [activeCharacters]
  );
  const filteredActive = useMemo(() => {
    const filtered = filterCharacters(activeCharacters, search, classFilter);
    return sortCharacters(filtered, sortKey, sortDir);
  }, [activeCharacters, search, classFilter, sortKey, sortDir]);

  const showFeatured =
    featuredCharacter &&
    activeCharacters.length >= 2 &&
    !search.trim() &&
    !classFilter;

  const handleViewModeChange = useCallback((mode: CharacterViewMode) => {
    setViewMode(mode);
    browserStorage.setItem(VIEW_MODE_KEY, mode);
  }, []);

  const clearFilters = useCallback(() => {
    setSearch('');
    setClassFilter(null);
  }, []);

  return (
    <HubPage>
      <CharactersPageHeader
        stats={stats}
        canManageCharacters={canManageCharacters}
        continueCharacter={showFeatured ? featuredCharacter : null}
      />

      {isLocalOnly && (
        <HubSection dense className="py-2">
          <Alert className="border-amber-200/80 bg-amber-50/80 py-2 dark:border-amber-900 dark:bg-amber-950/80">
            <WifiOff className="size-4 text-amber-600 dark:text-amber-400" />
            <AlertTitle className="text-sm text-amber-900 dark:text-amber-100">
              Local-only mode
            </AlertTitle>
            <AlertDescription className="text-xs text-amber-800 dark:text-amber-200">
              The cloud backend is unreachable. You can still build characters —
              everything is stored in this browser until you sign in online
              again.
            </AlertDescription>
          </Alert>
        </HubSection>
      )}

      {!canManageCharacters && !isLocalOnly && (
        <HubSection dense className="py-2">
          <Alert className="border-amber-200/80 bg-amber-50/80 py-2 dark:border-amber-900 dark:bg-amber-950/80">
            <LogIn className="size-4 text-amber-600 dark:text-amber-400" />
            <AlertTitle className="text-sm text-amber-900 dark:text-amber-100">
              Sign in to save characters
            </AlertTitle>
            <AlertDescription className="text-xs text-amber-800 dark:text-amber-200">
              <Link
                to="/login"
                className="font-medium underline hover:no-underline"
              >
                Sign in
              </Link>{' '}
              to create and sync your roster.
            </AlertDescription>
          </Alert>
        </HubSection>
      )}

      <CharacterRosterSection
        activeCharacters={activeCharacters}
        filteredActive={filteredActive}
        availableClasses={availableClasses}
        search={search}
        onSearchChange={setSearch}
        sortKey={sortKey}
        sortDir={sortDir}
        onSortKeyChange={setSortKey}
        onSortDirToggle={() =>
          setSortDir(prev => (prev === 'asc' ? 'desc' : 'asc'))
        }
        viewMode={viewMode}
        onViewModeChange={handleViewModeChange}
        classFilter={classFilter}
        onClassFilterChange={setClassFilter}
        onClearFilters={clearFilters}
        onDelete={onDelete}
        isDeleting={isDeleting}
        isAuthenticated={canManageCharacters}
      />

      <CharacterRecycleBinSection
        deletedCharacters={deletedCharacters}
        trashOpen={trashOpen}
        onTrashOpenChange={setTrashOpen}
        onEmptyBin={onEmptyBin}
        onRestore={onRestore}
        onPermanentDelete={onPermanentDelete}
        isRestoring={isRestoring}
        isDeleting={isPermanentlyDeleting}
        isEmptyingBin={isEmptyingBin}
      />
    </HubPage>
  );
}

function CharactersPage() {
  const { isAuthenticated, isLoading: isAuthLoading, isLocalOnly } = useAuth();
  const canManageCharacters = isAuthenticated || isLocalOnly;
  const { data: characters, isLoading, error, refetch } = useCharactersQuery();
  const deleteMutation = useDeleteCharacterMutation();
  const restoreMutation = useRestoreCharacterMutation();
  const permanentDeleteMutation = usePermanentlyDeleteCharacterMutation();
  const emptyBinMutation = useEmptyRecyclingBinMutation();

  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [permanentDeleteTargetId, setPermanentDeleteTargetId] = useState<
    string | null
  >(null);
  const [showEmptyBinConfirm, setShowEmptyBinConfirm] = useState(false);

  const deleteTargetName =
    characters?.find(c => c.id === deleteTargetId)?.name ?? 'this character';
  const permanentDeleteTargetName =
    characters?.find(c => c.id === permanentDeleteTargetId)?.name ??
    'this character';
  const deletedCount = characters?.filter(c => c.deletedAt).length ?? 0;

  const handleConfirmDelete = () => {
    if (deleteTargetId && !deleteMutation.isPending) {
      deleteMutation.mutate(deleteTargetId);
      setDeleteTargetId(null);
    }
  };

  const handleConfirmPermanentDelete = () => {
    if (permanentDeleteTargetId && !permanentDeleteMutation.isPending) {
      permanentDeleteMutation.mutate(permanentDeleteTargetId);
      setPermanentDeleteTargetId(null);
    }
  };

  const handleConfirmEmptyBin = () => {
    if (!emptyBinMutation.isPending) {
      emptyBinMutation.mutate();
      setShowEmptyBinConfirm(false);
    }
  };

  if (isLoading || isAuthLoading) {
    return <CharactersLoading />;
  }

  if (error) {
    return <CharactersError error={error} onRetry={refetch} />;
  }

  return (
    <>
      <CharactersContent
        characters={characters}
        isDeleting={deleteMutation.isPending}
        isRestoring={restoreMutation.isPending}
        isPermanentlyDeleting={permanentDeleteMutation.isPending}
        isEmptyingBin={emptyBinMutation.isPending}
        canManageCharacters={canManageCharacters}
        isLocalOnly={isLocalOnly}
        onDelete={setDeleteTargetId}
        onRestore={id => {
          if (!restoreMutation.isPending) restoreMutation.mutate(id);
        }}
        onPermanentDelete={setPermanentDeleteTargetId}
        onEmptyBin={() => setShowEmptyBinConfirm(true)}
      />

      <AlertDialog
        open={!!deleteTargetId}
        onOpenChange={() => setDeleteTargetId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Move to trash</AlertDialogTitle>
            <AlertDialogDescription>
              Move &ldquo;{deleteTargetName}&rdquo; to the recycle bin? You can
              restore it later.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              className="bg-destructive hover:bg-destructive/90 text-white"
            >
              Move to trash
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={!!permanentDeleteTargetId}
        onOpenChange={() => setPermanentDeleteTargetId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete permanently</AlertDialogTitle>
            <AlertDialogDescription>
              Permanently delete &ldquo;{permanentDeleteTargetName}&rdquo;? This
              cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmPermanentDelete}
              className="bg-destructive hover:bg-destructive/90 text-white"
            >
              Delete forever
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={showEmptyBinConfirm}
        onOpenChange={setShowEmptyBinConfirm}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Empty recycle bin</AlertDialogTitle>
            <AlertDialogDescription>
              Permanently delete all {deletedCount} character
              {deletedCount === 1 ? '' : 's'} in the recycle bin? This cannot be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmEmptyBin}
              className="bg-destructive hover:bg-destructive/90 text-white"
            >
              Empty bin
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
