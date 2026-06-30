import type { MutableRefObject } from 'react';

import type { CharacterSheetState } from '@/components/character-sheet/types';
import {
  type ClassDraft,
  type ClassSelection,
  DEFAULT_CLASS_DRAFT,
} from '@/lib/schemas/class-selection';

import type { OnboardingStepId } from '../onboarding-utils';
import { STEP_HINTS, type WizardStep } from '../steps/types';

export function resolveNextStep({
  currentStepId,
  completion,
  isLastStep,
  classCompleteRef,
}: {
  currentStepId: OnboardingStepId;
  completion: Record<OnboardingStepId, boolean>;
  isLastStep: boolean;
  classCompleteRef: MutableRefObject<{
    complete: () => ClassSelection | null;
  } | null>;
}) {
  if (currentStepId === 'class') {
    const selection = classCompleteRef.current?.complete() ?? null;
    return selection
      ? { selection, shouldAdvance: !isLastStep, shouldFinish: isLastStep }
      : { error: STEP_HINTS.class };
  }

  if (!completion[currentStepId]) {
    return {
      error: STEP_HINTS[currentStepId] ?? 'Complete this step to continue.',
    };
  }

  if (isLastStep) {
    return { shouldFinish: true };
  }

  return { shouldAdvance: true };
}

export function deriveClassDraft(
  classSelection: CharacterSheetState['classSelection']
): ClassDraft {
  if (!classSelection) {
    return DEFAULT_CLASS_DRAFT;
  }
  return {
    mode: classSelection.isHomebrew ? 'homebrew' : 'standard',
    className: classSelection.className ?? undefined,
    subclassName: classSelection.subclassName ?? undefined,
    homebrewClass: classSelection.homebrewClass ?? undefined,
  };
}

export function resolveStepIndex(
  manualStepIndex: number | null,
  steps: WizardStep[],
  firstIncomplete: OnboardingStepId | null
): number {
  if (manualStepIndex !== null) {
    return manualStepIndex;
  }
  const firstIndex = steps.findIndex(step => step.id === firstIncomplete);
  return firstIndex >= 0 ? firstIndex : 0;
}

export function resolveCanProceed(
  stepId: OnboardingStepId,
  classCanProceed: boolean,
  completion: Record<OnboardingStepId, boolean>
): boolean {
  return stepId === 'class' ? classCanProceed : completion[stepId];
}
