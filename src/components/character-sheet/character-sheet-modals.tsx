import { lazy, Suspense } from 'react';
/**
 * Character Sheet Layout — lazy modals (onboarding wizard, level-up modal)
 * and their suspended wrappers + shared load-error fallback.
 */
import type { LevelUpResult } from '@/components/level-up';

import type { CharacterSheetHandlers, CharacterSheetState } from './types.ts';

const LevelUpModal = lazy(() =>
  import('@/components/level-up/level-up-modal')
    .then(m => ({ default: m.LevelUpModal }))
    .catch(() => ({ default: () => <ModalLoadError name="Level Up" /> }))
);
const CharacterOnboardingWizard = lazy(() =>
  import('@/components/character-onboarding/character-onboarding-wizard')
    .then(m => ({ default: m.CharacterOnboardingWizard }))
    .catch(() => ({ default: () => <ModalLoadError name="Onboarding" /> }))
);

/** Fallback UI shown when a modal chunk fails to load */
function ModalLoadError({ name }: { name: string }) {
  return (
    <div className="p-8 text-center text-red-500">
      <p className="font-medium">Failed to load {name}</p>
      <p className="text-sm">Please refresh the page and try again.</p>
    </div>
  );
}

export function CharacterOnboardingSection({
  isOpen,
  readOnly,
  onDismiss,
  onFinish,
  onFinishLater,
  state,
  handlers,
  campaignId,
}: {
  isOpen: boolean;
  readOnly: boolean;
  onDismiss: () => void;
  onFinish: () => void;
  onFinishLater: () => void;
  state: CharacterSheetState;
  handlers: CharacterSheetHandlers;
  campaignId?: string;
}) {
  if (readOnly) return null;
  if (!isOpen) return null;

  return (
    <Suspense fallback={null}>
      <CharacterOnboardingWizard
        isOpen={isOpen}
        onClose={onDismiss}
        onFinishLater={onFinishLater}
        onFinish={onFinish}
        state={state}
        handlers={handlers}
        campaignId={campaignId}
      />
    </Suspense>
  );
}

export function LevelUpSection({
  readOnly,
  isOpen,
  onClose,
  onConfirm,
  state,
  currentTraits,
  currentExperiences,
  ownedCardNames,
}: {
  readOnly: boolean;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (result: LevelUpResult) => void;
  state: CharacterSheetState;
  currentTraits: { name: string; marked: boolean }[];
  currentExperiences: { id: string; name: string; value: number }[];
  ownedCardNames: string[];
}) {
  if (readOnly || !isOpen) return null;

  return (
    <Suspense fallback={null}>
      <LevelUpModal
        isOpen={isOpen}
        onClose={onClose}
        onConfirm={onConfirm}
        currentLevel={state.progression.currentLevel}
        currentTier={state.progression.currentTier}
        currentTraits={currentTraits}
        currentExperiences={currentExperiences}
        tierHistory={state.progression.tierHistory}
        classSelection={state.classSelection}
        unlockedSubclassFeatures={state.unlockedSubclassFeatures}
        ownedCardNames={ownedCardNames}
        currentCompanionTraining={state.companion?.training}
        hasCompanion={!!state.companion}
        companionName={state.companion?.name}
        companionExperiences={state.companion?.experiences ?? []}
      />
    </Suspense>
  );
}
