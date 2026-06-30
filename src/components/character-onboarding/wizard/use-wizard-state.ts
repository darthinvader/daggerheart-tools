import { useMemo, useRef, useState } from 'react';

import type {
  CharacterSheetHandlers,
  CharacterSheetState,
} from '@/components/character-sheet/types';
import type { ClassDraft, ClassSelection } from '@/lib/schemas/class-selection';

import {
  applyOnboardingFinishDefaults,
  getFirstIncompleteStepId,
  getOnboardingCompletion,
  isBeastboundRanger,
  isRequiredOnboardingComplete,
  OPTIONAL_ONBOARDING_STEPS,
} from '../onboarding-utils';
import { buildWizardSteps } from '../steps/build-wizard-steps';
import {
  deriveClassDraft,
  resolveCanProceed,
  resolveNextStep,
  resolveStepIndex,
} from './wizard-state-helpers';

export function useWizardState({
  state,
  handlers,
  onFinish,
  campaignId,
}: {
  state: CharacterSheetState;
  handlers: CharacterSheetHandlers;
  onFinish: () => void;
  campaignId?: string;
}) {
  const classCompleteRef = useRef<{
    complete: () => ClassSelection | null;
  } | null>(null);
  const identityFormRef = useRef<{ submit: () => void } | null>(null);
  const [classCanProceed, setClassCanProceed] = useState(false);
  const [manualStepIndex, setManualStepIndex] = useState<number | null>(null);
  const [stepError, setStepError] = useState<string | null>(null);

  const classDraft = useMemo<ClassDraft>(
    () => deriveClassDraft(state.classSelection),
    [state.classSelection]
  );

  const isBeastbound = useMemo(() => isBeastboundRanger(state), [state]);

  const completion = useMemo(() => getOnboardingCompletion(state), [state]);
  const firstIncomplete = useMemo(
    () => getFirstIncompleteStepId(state),
    [state]
  );
  // Refs are forwarded to step components inside buildWizardSteps; not read here.
  // eslint-disable-next-line react-hooks/refs -- step components attach refs on mount
  const steps = buildWizardSteps({
    classDraft,
    handlers,
    isBeastbound,
    state,
    classCompleteRef,
    setClassCanProceed,
    identityFormRef,
    campaignId,
  });

  const stepIndex = useMemo(
    () => resolveStepIndex(manualStepIndex, steps, firstIncomplete),
    [manualStepIndex, steps, firstIncomplete]
  );

  const currentStep = steps[stepIndex];
  const isLastStep = stepIndex === steps.length - 1;
  const canProceed = resolveCanProceed(
    currentStep.id,
    classCanProceed,
    completion
  );

  const handleBack = () => {
    setManualStepIndex(Math.max(0, stepIndex - 1));
  };

  const handleNext = () => {
    setStepError(null);
    const nextStep = resolveNextStep({
      currentStepId: currentStep.id,
      completion,
      isLastStep,
      classCompleteRef,
    });

    if (nextStep.selection) {
      handlers.setClassSelection(nextStep.selection);
    }

    if (currentStep.id === 'identity') {
      identityFormRef.current?.submit();
    }

    if (nextStep.error) {
      setStepError(nextStep.error);
      return;
    }

    if (nextStep.shouldFinish) {
      if (!isRequiredOnboardingComplete(state)) {
        setStepError('Complete every required step before opening the sheet.');
        return;
      }
      applyOnboardingFinishDefaults(state, handlers);
      onFinish();
      return;
    }

    if (nextStep.shouldAdvance) {
      setManualStepIndex(Math.min(steps.length - 1, stepIndex + 1));
    }
  };

  const handleSkipStep = () => {
    if (isLastStep || !OPTIONAL_ONBOARDING_STEPS.includes(currentStep.id)) {
      return;
    }
    setStepError(null);
    setManualStepIndex(Math.min(steps.length - 1, stepIndex + 1));
  };

  const goToStep = (index: number) => {
    const target = Math.max(0, Math.min(steps.length - 1, index));
    if (target <= stepIndex) {
      setManualStepIndex(target);
      return;
    }
    const priorStepsComplete = steps
      .slice(0, target)
      .every(step => completion[step.id]);
    if (priorStepsComplete) {
      setManualStepIndex(target);
    }
  };

  const handleFinish = () => {
    setStepError(null);
    if (currentStep.id === 'identity') {
      identityFormRef.current?.submit();
    }
    if (!isRequiredOnboardingComplete(state)) {
      setStepError('Complete every required step before opening the sheet.');
      return;
    }
    applyOnboardingFinishDefaults(state, handlers);
    onFinish();
  };

  const resetStepIndex = () => {
    setManualStepIndex(null);
  };

  const requiredComplete = useMemo(
    () => isRequiredOnboardingComplete(state),
    [state]
  );

  return {
    completion,
    currentStep,
    stepIndex,
    stepError,
    isLastStep,
    canProceed,
    steps,
    requiredComplete,
    handleBack,
    handleNext,
    handleSkipStep,
    handleFinish,
    goToStep,
    resetStepIndex,
  };
}
