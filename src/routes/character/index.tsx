import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { Plus, Trash2, User, Users } from 'lucide-react';
import { useState } from 'react';

import { useAuth } from '@/components/providers';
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
import {
  CharacterCard,
  RecycleBinCard,
} from '@/features/characters/character-cards';
import {
  useCharactersQuery,
  useCreateCharacterMutation,
  useDeleteCharacterMutation,
  useEmptyRecyclingBinMutation,
  usePermanentlyDeleteCharacterMutation,
  useRestoreCharacterMutation,
} from '@/features/characters/use-characters-query';
import type { CharacterSummary } from '@/lib/api/characters';

export const Route = createFileRoute('/character/')({
  component: CharactersPage,
});

function EmptyState({
  onCreateNew,
  isAuthenticated,
}: {
  onCreateNew: () => void;
  isAuthenticated: boolean;
}) {
  return (
    <div className="bg-card/50 flex flex-col items-center justify-center rounded-2xl border border-dashed px-6 py-16 text-center sm:py-20">
      <div className="bg-primary/10 ring-primary/10 mb-5 flex size-20 items-center justify-center rounded-2xl ring-1">
        <User className="text-primary size-10" />
      </div>
      <h2 className="mb-2 text-2xl font-bold tracking-tight">
        No Characters Yet
      </h2>
      <p className="text-muted-foreground mb-8 max-w-sm text-sm leading-relaxed">
        {isAuthenticated
          ? 'Create your first hero and embark on an epic adventure in the world of Daggerheart.'
          : 'Sign in to create and save your characters. Your journey awaits.'}
      </p>
      {isAuthenticated ? (
        <Button
          onClick={onCreateNew}
          size="lg"
          className="h-12 px-8 text-base shadow-sm"
        >
          <Plus className="mr-2 size-5" />
          Create Your First Character
        </Button>
      ) : (
        <Button size="lg" disabled className="h-12 px-8 text-base">
          <Plus className="mr-2 size-5" />
          Create Your First Character
        </Button>
      )}
    </div>
  );
}

function CharactersLoading() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8 flex items-center gap-3">
        <div className="skeleton-wave size-12 rounded-xl" />
        <div className="space-y-2">
          <div className="skeleton-wave h-8 w-48 rounded-lg" />
          <div className="skeleton-wave h-5 w-64 rounded-lg" />
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map(i => (
          <div key={i} className="skeleton-wave h-32 rounded-xl sm:h-36" />
        ))}
      </div>
    </div>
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
    <div className="container mx-auto px-4 py-8">
      <div className="rounded-lg border border-red-200 bg-red-50 p-6 dark:border-red-900 dark:bg-red-950">
        <h2 className="mb-2 text-lg font-semibold text-red-800 dark:text-red-200">
          Failed to load characters
        </h2>
        <p className="mb-4 text-sm text-red-600 dark:text-red-300">
          {error instanceof Error
            ? error.message
            : 'An unexpected error occurred.'}
        </p>
        <Button variant="outline" onClick={onRetry}>
          Retry
        </Button>
      </div>
    </div>
  );
}

function CharactersContent({
  characters,
  createErrorMessage,
  isCreating,
  isCreateError,
  isDeleting,
  isRestoring,
  isPermanentlyDeleting,
  isEmptyingBin,
  isAuthenticated,
  onCreateNew,
  onDelete,
  onRestore,
  onPermanentDelete,
  onEmptyBin,
}: {
  characters: CharacterSummary[] | undefined;
  createErrorMessage: string;
  isCreating: boolean;
  isCreateError: boolean;
  isDeleting: boolean;
  isRestoring: boolean;
  isPermanentlyDeleting: boolean;
  isEmptyingBin: boolean;
  isAuthenticated: boolean;
  onCreateNew: () => void;
  onDelete: (id: string) => void;
  onRestore: (id: string) => void;
  onPermanentDelete: (id: string) => void;
  onEmptyBin: () => void;
}) {
  const activeCharacters = (characters ?? []).filter(
    character => !character.deletedAt
  );
  const deletedCharacters = (characters ?? []).filter(
    character => character.deletedAt
  );

  return (
    <div className="relative">
      {/* Decorative gradient header */}
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-64 bg-gradient-to-b from-blue-500/5 via-indigo-500/3 to-transparent" />

      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-bold sm:text-2xl lg:text-3xl">
              <Users className="text-primary mr-2 inline-block size-6" />
              My Characters
            </h1>
            <p className="text-muted-foreground mt-2 text-sm sm:text-base">
              Create and manage your Daggerheart characters
            </p>
          </div>
          {characters && characters.length > 0 && (
            <Button
              onClick={onCreateNew}
              disabled={isCreating || !isAuthenticated}
              size="lg"
            >
              <Plus className="mr-2 size-5" />
              {isCreating ? 'Creating...' : 'New Character'}
            </Button>
          )}
        </div>

        {!isAuthenticated && (
          <div className="mb-6 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-200">
            You are not logged in. Sign in to create and manage characters.
          </div>
        )}

        {isCreateError && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-200">
            Failed to create character. {createErrorMessage}
          </div>
        )}

        {activeCharacters.length === 0 ? (
          <EmptyState
            onCreateNew={onCreateNew}
            isAuthenticated={isAuthenticated}
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {activeCharacters.map(character => (
              <CharacterCard
                key={character.id}
                character={character}
                onDelete={onDelete}
                isDeleting={isDeleting}
              />
            ))}
          </div>
        )}

        {deletedCharacters.length > 0 && (
          <div className="mt-12 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="bg-destructive/10 flex size-8 items-center justify-center rounded-lg">
                  <Trash2 className="text-destructive size-4" />
                </div>
                <h2 className="text-lg font-semibold">Recycling Bin</h2>
                <span className="text-muted-foreground bg-muted rounded-full px-2 py-0.5 text-xs">
                  {deletedCharacters.length} deleted
                </span>
              </div>
              <Button
                variant="destructive"
                size="sm"
                onClick={onEmptyBin}
                disabled={isEmptyingBin || isPermanentlyDeleting}
              >
                <Trash2 className="mr-1 size-4" />
                {isEmptyingBin ? 'Emptying...' : 'Empty Bin'}
              </Button>
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {deletedCharacters.map(character => (
                <RecycleBinCard
                  key={character.id}
                  character={character}
                  onRestore={onRestore}
                  onPermanentDelete={onPermanentDelete}
                  isRestoring={isRestoring}
                  isDeleting={isPermanentlyDeleting}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function CharactersPage() {
  const { isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const navigate = useNavigate();
  const { data: characters, isLoading, error, refetch } = useCharactersQuery();
  const createMutation = useCreateCharacterMutation();
  const deleteMutation = useDeleteCharacterMutation();
  const restoreMutation = useRestoreCharacterMutation();
  const permanentDeleteMutation = usePermanentlyDeleteCharacterMutation();
  const emptyBinMutation = useEmptyRecyclingBinMutation();
  const createErrorMessage =
    createMutation.error instanceof Error
      ? createMutation.error.message
      : 'Unknown error';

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

  const handleCreateNew = () => {
    if (!isAuthenticated || createMutation.isPending) return;
    createMutation.mutate(undefined, {
      onSuccess: data => {
        // Navigate to the new character sheet page
        navigate({
          to: '/character/$characterId',
          params: { characterId: data.id },
          search: { tab: 'quick' },
        });
      },
    });
  };

  const handleDelete = (id: string) => {
    setDeleteTargetId(id);
  };

  const handleConfirmDelete = () => {
    if (deleteTargetId && !deleteMutation.isPending) {
      deleteMutation.mutate(deleteTargetId);
      setDeleteTargetId(null);
    }
  };

  const handleRestore = (id: string) => {
    if (!restoreMutation.isPending) restoreMutation.mutate(id);
  };

  const handlePermanentDelete = (id: string) => {
    setPermanentDeleteTargetId(id);
  };

  const handleConfirmPermanentDelete = () => {
    if (permanentDeleteTargetId && !permanentDeleteMutation.isPending) {
      permanentDeleteMutation.mutate(permanentDeleteTargetId);
      setPermanentDeleteTargetId(null);
    }
  };

  const handleEmptyBin = () => {
    setShowEmptyBinConfirm(true);
  };

  const handleConfirmEmptyBin = () => {
    if (!emptyBinMutation.isPending) {
      emptyBinMutation.mutate();
      setShowEmptyBinConfirm(false);
    }
  };

  if (isLoading) {
    return <CharactersLoading />;
  }

  if (error) {
    return <CharactersError error={error} onRetry={refetch} />;
  }

  return (
    <>
      <CharactersContent
        characters={characters}
        createErrorMessage={createErrorMessage}
        isCreating={createMutation.isPending || isAuthLoading}
        isCreateError={createMutation.isError}
        isDeleting={deleteMutation.isPending}
        isRestoring={restoreMutation.isPending}
        isPermanentlyDeleting={permanentDeleteMutation.isPending}
        isEmptyingBin={emptyBinMutation.isPending}
        isAuthenticated={isAuthenticated}
        onCreateNew={handleCreateNew}
        onDelete={handleDelete}
        onRestore={handleRestore}
        onPermanentDelete={handlePermanentDelete}
        onEmptyBin={handleEmptyBin}
      />

      {/* Move to Trash Confirmation */}
      <AlertDialog
        open={!!deleteTargetId}
        onOpenChange={() => setDeleteTargetId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Move to Trash</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to move &ldquo;{deleteTargetName}&rdquo; to
              the recycling bin? You can restore it later.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              className="bg-destructive hover:bg-destructive/90 text-white"
            >
              Move to Trash
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Permanent Delete Confirmation */}
      <AlertDialog
        open={!!permanentDeleteTargetId}
        onOpenChange={() => setPermanentDeleteTargetId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Permanently</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to permanently delete &ldquo;
              {permanentDeleteTargetName}&rdquo;? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmPermanentDelete}
              className="bg-destructive hover:bg-destructive/90 text-white"
            >
              Delete Forever
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Empty Recycling Bin Confirmation */}
      <AlertDialog
        open={showEmptyBinConfirm}
        onOpenChange={setShowEmptyBinConfirm}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Empty Recycling Bin</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to permanently delete all {deletedCount}{' '}
              character(s) in the recycling bin? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmEmptyBin}
              className="bg-destructive hover:bg-destructive/90 text-white"
            >
              Empty Bin
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
