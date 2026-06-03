import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import {
  ArrowLeft,
  Check,
  ChevronRight,
  LogIn,
  type LucideIcon,
} from 'lucide-react';
import { useCallback, useState } from 'react';

import { ClassSelector } from '@/components/class-selector';
import { LoadoutSelector } from '@/components/loadout-selector';
import { useAuth } from '@/components/providers';
import { ReviewStep } from '@/components/shared/review-step';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { createCharacter, createDefaultCharacter } from '@/lib/api/characters';
import { characterQueryKeys } from '@/lib/api/query-client';
import { Scroll, Sparkles, Swords, Theater } from '@/lib/icons';
import type { ClassSelection } from '@/lib/schemas/class-selection';
import type { LoadoutSelection } from '@/lib/schemas/loadout';
import { cn, generateId } from '@/lib/utils';

export const Route = createFileRoute('/character/new')({
  component: NewCharacter,
});

type CreationStep = 'class' | 'loadout' | 'review';

const STEP_INFO: Record<
  CreationStep,
  { title: string; icon: LucideIcon; description: string }
> = {
  class: {
    title: 'Choose Your Class',
    icon: Swords,
    description:
      "Select your class and subclass to define your character's core abilities.",
  },
  loadout: {
    title: 'Build Your Loadout',
    icon: Scroll,
    description: 'Choose domain cards for your active loadout and vault.',
  },
  review: {
    title: 'Review & Create',
    icon: Sparkles,
    description: 'Review your selections and create your character.',
  },
};

function StepIndicator({ currentStep }: { currentStep: CreationStep }) {
  const steps: CreationStep[] = ['class', 'loadout', 'review'];
  const currentIndex = steps.indexOf(currentStep);
  const progressPercent = ((currentIndex + 1) / steps.length) * 100;

  return (
    <div className="mb-8 space-y-4">
      {/* Progress bar */}
      <div className="bg-muted relative h-1.5 w-full overflow-hidden rounded-full">
        <div
          className="bg-primary h-full rounded-full transition-all duration-500 ease-out"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Step pills */}
      <div className="flex items-center justify-between gap-2">
        {steps.map((step, index) => {
          const info = STEP_INFO[step];
          const isActive = step === currentStep;
          const isComplete = index < currentIndex;

          return (
            <div key={step} className="flex flex-1 items-center gap-2">
              <div
                className={cn(
                  'flex flex-1 items-center gap-2 rounded-xl px-3 py-2.5 transition-all duration-300 sm:px-4',
                  isActive
                    ? 'bg-primary text-primary-foreground shadow-primary/20 shadow-md'
                    : isComplete
                      ? 'bg-primary/10 text-primary'
                      : 'bg-muted text-muted-foreground'
                )}
              >
                <div
                  className={cn(
                    'flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-all',
                    isActive
                      ? 'bg-primary-foreground text-primary'
                      : isComplete
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted-foreground/20'
                  )}
                >
                  {isComplete ? (
                    <Check className="size-4" strokeWidth={3} />
                  ) : (
                    <info.icon className="size-3.5" />
                  )}
                </div>
                <div className="min-w-0">
                  <span className="block text-xs font-semibold sm:text-sm">
                    {info.title}
                  </span>
                  <span
                    className={cn(
                      'hidden text-[10px] sm:block',
                      isActive
                        ? 'text-primary-foreground/70'
                        : 'text-muted-foreground/70'
                    )}
                  >
                    Step {index + 1} of {steps.length}
                  </span>
                </div>
              </div>
              {index < steps.length - 1 && (
                <ChevronRight
                  className={cn(
                    'hidden shrink-0 sm:block',
                    isComplete ? 'text-primary' : 'text-muted-foreground/30'
                  )}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function StepContentHeader({ step }: { step: CreationStep }) {
  const info = STEP_INFO[step];
  return (
    <div className="mb-6 space-y-1">
      <h2 className="flex items-center gap-2 text-xl font-semibold sm:text-2xl">
        <div className="bg-primary/10 flex h-8 w-8 items-center justify-center rounded-lg">
          <info.icon className="text-primary size-4" />
        </div>
        <span>{info.title}</span>
      </h2>
      <p className="text-muted-foreground max-w-xl text-sm leading-relaxed">
        {info.description}
      </p>
    </div>
  );
}

function NewCharacter() {
  const { isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [step, setStep] = useState<CreationStep>('class');
  const [classSelection, setClassSelection] = useState<ClassSelection | null>(
    null
  );
  const [loadout, setLoadout] = useState<LoadoutSelection | null>(null);
  const [createError, setCreateError] = useState<string | null>(null);

  const classDomains = classSelection?.domains ?? [];

  const handleClassComplete = useCallback((selection: ClassSelection) => {
    setClassSelection(selection);
    setStep('loadout');
  }, []);

  const handleLoadoutComplete = useCallback((selection: LoadoutSelection) => {
    setLoadout(selection);
    setStep('review');
  }, []);

  const handleBack = useCallback(() => {
    if (step === 'loadout') {
      setStep('class');
    } else if (step === 'review') {
      setStep('loadout');
    }
  }, [step]);

  const createMutation = useMutation({
    mutationFn: async () => {
      if (!classSelection || !loadout) {
        throw new Error('Character data is incomplete.');
      }

      const characterId = generateId();
      const character = createDefaultCharacter(characterId);

      character.classDraft = {
        mode: classSelection.mode,
        className: classSelection.className,
        subclassName: classSelection.subclassName,
        homebrewClass: classSelection.homebrewClass,
      };

      character.domains = {
        loadout: loadout.activeCards,
        vault: loadout.vaultCards,
        creationComplete: loadout.creationComplete,
      };

      return createCharacter(character);
    },
    onSuccess: data => {
      setCreateError(null);
      void queryClient.invalidateQueries({
        queryKey: characterQueryKeys.all,
      });
      navigate({
        to: '/character/$characterId',
        params: { characterId: data.id },
        search: { tab: 'quick' },
      });
    },
    onError: error => {
      setCreateError(
        error instanceof Error ? error.message : 'Failed to create character.'
      );
    },
  });

  const handleCreateCharacter = useCallback(() => {
    if (createMutation.isPending) return;
    setCreateError(null);
    createMutation.mutate();
  }, [createMutation]);

  return (
    <div className="container mx-auto max-w-5xl p-4">
      {/* Page header */}
      <div className="mb-8">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" asChild className="h-8 gap-1 px-2">
            <Link to="/character">
              <ArrowLeft className="size-4" />
              <span className="hidden sm:inline">Back</span>
            </Link>
          </Button>
        </div>
        <div className="mt-4">
          <h1 className="text-2xl font-bold sm:text-3xl">
            <Theater className="text-primary mr-2 inline-block size-7" />
            Create New Character
          </h1>
          <p className="text-muted-foreground mt-1 max-w-lg text-sm sm:text-base">
            Build your hero step by step. You can always edit details later on
            the character sheet.
          </p>
        </div>
      </div>

      {!isAuthLoading && !isAuthenticated && (
        <Alert className="mb-6 border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950">
          <LogIn className="h-4 w-4 text-amber-600 dark:text-amber-400" />
          <AlertTitle className="text-amber-800 dark:text-amber-200">
            Account Required
          </AlertTitle>
          <AlertDescription className="text-amber-700 dark:text-amber-300">
            You need to{' '}
            <Link
              to="/login"
              className="font-medium underline hover:no-underline"
            >
              sign in
            </Link>{' '}
            to create and save characters. Characters created without an account
            cannot be saved.
          </AlertDescription>
        </Alert>
      )}

      <StepIndicator currentStep={step} />

      <div className="bg-card rounded-2xl border p-4 shadow-sm sm:p-6">
        {step !== 'class' && (
          <div className="mb-4">
            <Button variant="ghost" size="sm" onClick={handleBack}>
              <ArrowLeft className="mr-1 size-4" />
              Back
            </Button>
          </div>
        )}

        <StepContentHeader step={step} />

        {step === 'class' && <ClassSelector onComplete={handleClassComplete} />}

        {step === 'loadout' && classSelection && (
          <LoadoutSelector
            value={loadout ?? undefined}
            onChange={setLoadout}
            onComplete={handleLoadoutComplete}
            classDomains={classDomains}
            tier="1"
          />
        )}

        {step === 'review' && classSelection && loadout && (
          <div className="space-y-4">
            {createError && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
                {createError}
              </div>
            )}
            <ReviewStep
              classSelection={classSelection}
              loadout={loadout}
              onCreateCharacter={handleCreateCharacter}
              isCreating={createMutation.isPending}
            />
          </div>
        )}
      </div>
    </div>
  );
}
