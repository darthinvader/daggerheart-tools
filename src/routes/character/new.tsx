import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import {
  ArrowLeft,
  GraduationCap,
  Loader2,
  LogIn,
  Theater,
  Wand2,
} from 'lucide-react';
import { useRef, useState } from 'react';

import {
  type CreationMode,
  saveCreationMode,
} from '@/components/character-creation/creation-mode';
import { useAuth } from '@/components/providers';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { useCreateCharacterMutation } from '@/features/characters/use-characters-query';
import { preloadGameDataLookups } from '@/lib/data/game-data-preload';
import { cn } from '@/lib/utils';

export const Route = createFileRoute('/character/new')({
  component: NewCharacter,
  loader: () => {
    void preloadGameDataLookups();
  },
});

const MODE_OPTIONS: {
  mode: CreationMode;
  icon: typeof GraduationCap;
  title: string;
  tagline: string;
  description: string;
}[] = [
  {
    mode: 'starter',
    icon: GraduationCap,
    title: 'Starter',
    tagline: 'Guided setup',
    description:
      'Step-by-step help at every stage. Follows the SRD exactly. Official content only — no homebrew.',
  },
  {
    mode: 'advanced',
    icon: Wand2,
    title: 'Advanced',
    tagline: 'Free setup',
    description:
      'Change anything, anywhere. Public homebrew and custom content. Warnings instead of blocks.',
  },
];

function NewCharacter() {
  const { isAuthenticated, isLoading: isAuthLoading, isLocalOnly } = useAuth();
  const canCreate = isAuthenticated || isLocalOnly;
  const navigate = useNavigate();
  const createMutation = useCreateCharacterMutation();
  const hasStartedCreate = useRef(false);
  const [pendingMode, setPendingMode] = useState<CreationMode | null>(null);

  const startCreate = (mode: CreationMode) => {
    if (!canCreate || hasStartedCreate.current) {
      return;
    }
    hasStartedCreate.current = true;
    setPendingMode(mode);
    createMutation.mutate(undefined, {
      onSuccess: data => {
        saveCreationMode(data.id, mode);
        void navigate({
          to: '/character/$characterId/create',
          params: { characterId: data.id },
          search: { mode },
        });
      },
      onError: () => {
        hasStartedCreate.current = false;
        setPendingMode(null);
      },
    });
  };

  const createError =
    createMutation.error instanceof Error
      ? createMutation.error.message
      : createMutation.isError
        ? 'Failed to create character.'
        : null;

  return (
    <div className="mx-auto w-full max-w-3xl px-3 py-4 sm:px-4">
      <Button
        variant="ghost"
        size="sm"
        asChild
        className="text-muted-foreground mb-2 -ml-2 h-8"
      >
        <Link to="/character">
          <ArrowLeft className="mr-1.5 size-4" aria-hidden />
          Back
        </Link>
      </Button>

      <div className="mb-5 flex items-center gap-2">
        <div className="bg-primary/10 text-primary flex size-9 shrink-0 items-center justify-center rounded-lg">
          <Theater className="size-4.5" aria-hidden />
        </div>
        <div className="min-w-0">
          <h1 className="text-lg font-semibold tracking-tight sm:text-xl">
            Create a character
          </h1>
          <p className="text-muted-foreground mt-0.5 text-xs leading-snug sm:text-sm">
            Choose how you want to build — you can switch modes at any time
            during creation.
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
        <div className="grid gap-3 sm:grid-cols-2">
          {MODE_OPTIONS.map(option => {
            const isPending =
              createMutation.isPending && pendingMode === option.mode;
            return (
              <button
                key={option.mode}
                type="button"
                disabled={createMutation.isPending}
                onClick={() => startCreate(option.mode)}
                className={cn(
                  'bg-card rounded-lg border p-4 text-left shadow-sm transition-shadow sm:p-5',
                  'hover:border-primary/40 hover:shadow-md',
                  'focus-visible:ring-primary focus-visible:ring-2 focus-visible:outline-none',
                  'disabled:cursor-not-allowed disabled:opacity-60'
                )}
              >
                <div className="bg-primary/10 text-primary mb-3 flex size-9 items-center justify-center rounded-lg">
                  {isPending ? (
                    <Loader2 className="size-4.5 animate-spin" />
                  ) : (
                    <option.icon className="size-4.5" aria-hidden />
                  )}
                </div>
                <div className="flex items-baseline gap-2">
                  <h2 className="text-base font-semibold tracking-tight">
                    {option.title}
                  </h2>
                  <p className="text-primary text-[11px] font-semibold tracking-wide uppercase">
                    {option.tagline}
                  </p>
                </div>
                <p className="text-muted-foreground mt-1.5 text-xs leading-snug sm:text-sm">
                  {option.description}
                </p>
              </button>
            );
          })}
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
