import { Link } from '@tanstack/react-router';
import { AlertTriangle, Lightbulb, X } from 'lucide-react';
import { useMemo, useState } from 'react';

import { useCampaignManagement } from '@/components/character-sheet/use-campaign-management';
import { useCharacterSheetWithApi } from '@/components/character-sheet/use-character-sheet-api';
import { Button } from '@/components/ui/button';
import type { CharacterRecord } from '@/lib/api/character-record';
import { characterQueryKeys, queryClient } from '@/lib/api/query-client';

import { getCreationDeviations } from './creation-deviations';
import { CreationFooter } from './creation-footer';
import { CreationHeader } from './creation-header';
import {
  clearCreationDismissed,
  type CreationMode,
  getCreationCapabilities,
} from './creation-mode';
import { CreationPageSkeleton } from './creation-page-skeleton';
import { CreationSidebar } from './creation-sidebar';
import { STARTER_HINTS } from './creation-starter-hints';
import { getCreationSelectionSummaries } from './selection-summary';
import { useCreationState } from './use-creation-state';

interface CharacterCreationPageProps {
  characterId: string;
  mode: CreationMode;
  onModeChange: (mode: CreationMode) => void;
  onFinish: () => void;
  onFinishLater: () => void;
}

function CreationErrorDisplay({
  error,
  characterId,
}: {
  error: Error;
  characterId: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="rounded-lg border border-red-200 bg-red-50 p-6 dark:border-red-900 dark:bg-red-950">
        <h2 className="mb-2 text-xl font-semibold text-red-800 dark:text-red-200">
          Failed to load character
        </h2>
        <p className="mb-4 text-red-600 dark:text-red-300">{error.message}</p>
        <p className="mb-4 text-sm text-red-500 dark:text-red-400">
          Character ID: {characterId}
        </p>
        <div className="flex justify-center gap-2">
          <Button variant="outline" asChild>
            <Link to="/character">← Back to Characters</Link>
          </Button>
          <Button onClick={() => window.location.reload()}>Retry</Button>
        </div>
      </div>
    </div>
  );
}

export function CharacterCreationPage({
  characterId,
  mode,
  onModeChange,
  onFinish,
  onFinishLater,
}: CharacterCreationPageProps) {
  const {
    state,
    handlers,
    isLoading,
    isHydrated,
    error,
    setIsNewCharacter,
    flushSave,
  } = useCharacterSheetWithApi(characterId);

  const campaignMgmt = useCampaignManagement({
    characterId,
    characterName: state.identity.name,
  });

  const capabilities = useMemo(() => getCreationCapabilities(mode), [mode]);

  const handleFinish = () => {
    clearCreationDismissed(characterId);
    setIsNewCharacter(false);
    // The debounced autosave is dropped on unmount — flush it now or the
    // finish defaults (gold, seeded name, isNewCharacter) never persist.
    flushSave();
    // The sheet bounces new characters back to /create. The debounced
    // autosave hasn't flushed yet at navigation time, so update the cached
    // record synchronously — otherwise the sheet hydrates with stale
    // isNewCharacter: true and redirects straight back here.
    queryClient.setQueryData<CharacterRecord>(
      characterQueryKeys.detail(characterId),
      old => (old ? { ...old, isNewCharacter: false } : old)
    );
    onFinish();
  };

  const handleFinishLater = () => {
    flushSave();
    onFinishLater();
  };

  const {
    completion,
    currentSection,
    sectionIndex,
    stepError,
    isLastSection,
    canProceed,
    sections,
    canFinish,
    handleBack,
    handleNext,
    handleSkipStep,
    handleFinish: handleCreationFinish,
    goToSection,
  } = useCreationState({
    state,
    handlers,
    onFinish: handleFinish,
    campaignId: campaignMgmt.campaignId,
    capabilities,
  });

  // Advanced mode surfaces SRD deviations as soft warnings instead of gates.
  const deviations = useMemo(
    () => (capabilities.strictValidation ? [] : getCreationDeviations(state)),
    [capabilities.strictValidation, state]
  );
  const selectionSummaries = useMemo(
    () => getCreationSelectionSummaries(state),
    [state]
  );
  const deviationsKey = deviations
    .map(d => `${d.section}:${d.message}`)
    .join('|');
  const [dismissedDeviationsKey, setDismissedDeviationsKey] = useState<
    string | null
  >(null);
  const showDeviations =
    deviations.length > 0 && dismissedDeviationsKey !== deviationsKey;

  // Stay on the skeleton until hydration applied the record — otherwise the
  // page flashes with default state (wrong section/completion) first.
  if (isLoading || (!error && !isHydrated)) {
    return <CreationPageSkeleton />;
  }

  if (error) {
    return (
      <div className="container mx-auto py-8">
        <CreationErrorDisplay
          error={error as Error}
          characterId={characterId}
        />
      </div>
    );
  }

  const isCurrentComplete = completion[currentSection.id];

  return (
    <div className="flex h-full min-h-0 w-full flex-1 flex-col overflow-hidden">
      <CreationHeader
        characterId={characterId}
        currentSection={currentSection}
        sectionIndex={sectionIndex}
        totalSections={sections.length}
        isComplete={isCurrentComplete}
        mode={mode}
        onModeChange={onModeChange}
        onBeforeLeave={flushSave}
      />
      <div className="flex min-h-0 flex-1 overflow-hidden">
        <CreationSidebar
          sections={sections}
          sectionIndex={sectionIndex}
          completion={completion}
          summaries={selectionSummaries}
          onGoToSection={goToSection}
        />
        <main className="min-h-0 min-w-0 flex-1 overflow-y-auto px-3 py-3 sm:px-4">
          <div className="mx-auto flex h-full w-full max-w-[min(100%,88rem)] flex-col">
            {currentSection.id === 'identity' ? (
              <p className="text-muted-foreground mb-3 text-[11px] font-semibold tracking-wide uppercase">
                Optional — add a name and story now, or fill it in later
              </p>
            ) : !isCurrentComplete ? (
              <p className="text-muted-foreground mb-3 text-[11px] font-semibold tracking-wide uppercase">
                Required to finish
              </p>
            ) : null}
            {capabilities.showGuidance && (
              <div className="bg-primary/5 border-primary/20 mb-4 flex items-start gap-2 rounded-lg border px-3 py-2 text-xs leading-snug sm:text-sm">
                <Lightbulb
                  className="text-primary mt-0.5 size-4 shrink-0"
                  aria-hidden
                />
                <p>{STARTER_HINTS[currentSection.id]}</p>
              </div>
            )}
            {showDeviations && (
              <div
                role="alert"
                className="mb-4 rounded-lg border border-amber-500/30 bg-amber-500/5 px-3 py-2 text-xs sm:text-sm"
              >
                <div className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-amber-700 dark:text-amber-300">
                      Advanced mode — these differ from SRD level 1 rules:
                    </p>
                    <ul className="mt-1 list-inside list-disc space-y-0.5 text-amber-700/90 dark:text-amber-300/90">
                      {deviations.map(deviation => (
                        <li key={`${deviation.section}:${deviation.message}`}>
                          {deviation.message}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setDismissedDeviationsKey(deviationsKey)}
                    className="h-6 w-6 shrink-0 p-0"
                    aria-label="Dismiss warnings"
                  >
                    <X className="size-4" />
                  </Button>
                </div>
              </div>
            )}
            <div className="flex min-h-0 flex-1 flex-col">
              {currentSection.content}
            </div>
          </div>
        </main>
      </div>
      <CreationFooter
        currentSectionId={currentSection.id}
        sectionIndex={sectionIndex}
        stepError={stepError}
        isLastSection={isLastSection}
        canProceed={canProceed}
        canFinish={canFinish}
        onBack={handleBack}
        onFinishLater={handleFinishLater}
        onSkipSection={handleSkipStep}
        onNext={handleNext}
        onFinish={handleCreationFinish}
      />
    </div>
  );
}
