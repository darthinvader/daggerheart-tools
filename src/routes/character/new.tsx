import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { ArrowLeft, Loader2, LogIn, Theater } from 'lucide-react';
import { useEffect, useRef } from 'react';

import { useAuth } from '@/components/providers';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { useCreateCharacterMutation } from '@/features/characters/use-characters-query';
import { preloadGameDataLookups } from '@/lib/data/game-data-preload';

export const Route = createFileRoute('/character/new')({
  component: NewCharacter,
  loader: () => {
    void preloadGameDataLookups();
  },
});

function NewCharacter() {
  const { isAuthenticated, isLoading: isAuthLoading, isLocalOnly } = useAuth();
  const canCreate = isAuthenticated || isLocalOnly;
  const navigate = useNavigate();
  const createMutation = useCreateCharacterMutation();
  const hasStartedCreate = useRef(false);

  useEffect(() => {
    if (!canCreate || isAuthLoading || hasStartedCreate.current) {
      return;
    }

    hasStartedCreate.current = true;
    createMutation.mutate(undefined, {
      onSuccess: data => {
        void navigate({
          to: '/character/$characterId',
          params: { characterId: data.id },
          search: { tab: 'build-stats' },
        });
      },
    });
  }, [canCreate, createMutation, isAuthLoading, navigate]);

  const createError =
    createMutation.error instanceof Error
      ? createMutation.error.message
      : createMutation.isError
        ? 'Failed to create character.'
        : null;

  return (
    <div className="container mx-auto max-w-2xl p-4">
      <div className="mb-8">
        <Button variant="ghost" size="sm" asChild className="h-8 gap-1 px-2">
          <Link to="/character">
            <ArrowLeft className="size-4" />
            <span className="hidden sm:inline">Back</span>
          </Link>
        </Button>
        <div className="mt-4">
          <h1 className="text-2xl font-bold sm:text-3xl">
            <Theater className="text-primary mr-2 inline-block size-7" />
            Create New Character
          </h1>
          <p className="text-muted-foreground mt-1 max-w-lg text-sm sm:text-base">
            We&apos;ll open the step-by-step setup wizard on your character
            sheet. Complete each required step — only name and background are
            optional.
          </p>
        </div>
      </div>

      {!isAuthLoading && !canCreate && (
        <Alert className="mb-6 border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950">
          <LogIn className="h-4 w-4 text-amber-600 dark:text-amber-400" />
          <AlertTitle className="text-amber-800 dark:text-amber-200">
            Account required
          </AlertTitle>
          <AlertDescription className="text-amber-700 dark:text-amber-300">
            You need to{' '}
            <Link
              to="/login"
              className="font-medium underline hover:no-underline"
            >
              sign in
            </Link>{' '}
            to create and save characters in the cloud.
          </AlertDescription>
        </Alert>
      )}

      {canCreate && (
        <div className="bg-card flex flex-col items-center justify-center rounded-2xl border px-6 py-16 text-center shadow-sm">
          {createMutation.isPending || createMutation.isSuccess ? (
            <>
              <Loader2 className="text-primary mb-4 size-10 animate-spin" />
              <h2 className="text-lg font-semibold">Preparing your sheet…</h2>
              <p className="text-muted-foreground mt-2 max-w-sm text-sm">
                The creation wizard opens automatically so you can build class,
                heritage, gear, and domain cards in one flow.
              </p>
            </>
          ) : (
            <>
              <h2 className="text-lg font-semibold">
                Couldn&apos;t start setup
              </h2>
              <p className="text-muted-foreground mt-2 mb-6 max-w-sm text-sm">
                Something went wrong while creating your character.
              </p>
              <Button
                size="lg"
                onClick={() => {
                  hasStartedCreate.current = true;
                  createMutation.mutate(undefined, {
                    onSuccess: data => {
                      void navigate({
                        to: '/character/$characterId',
                        params: { characterId: data.id },
                        search: { tab: 'build-stats' },
                      });
                    },
                  });
                }}
              >
                Try again
              </Button>
            </>
          )}
        </div>
      )}

      {createError && (
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
          {createError}
        </div>
      )}
    </div>
  );
}
