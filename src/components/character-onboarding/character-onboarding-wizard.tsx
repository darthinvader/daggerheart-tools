import type {
  CharacterSheetHandlers,
  CharacterSheetState,
} from '@/components/character-sheet/types';
import { Dialog, DialogContent } from '@/components/ui/dialog';

import {
  useWizardState,
  WizardBody,
  WizardFooter,
  WizardHeader,
  WizardSidebar,
} from './character-onboarding-wizard.parts';

interface CharacterOnboardingWizardProps {
  isOpen: boolean;
  onClose: () => void;
  onFinishLater: () => void;
  onFinish: () => void;
  state: CharacterSheetState;
  handlers: CharacterSheetHandlers;
  campaignId?: string;
}

export function CharacterOnboardingWizard({
  isOpen,
  onClose,
  onFinishLater,
  onFinish,
  state,
  handlers,
  campaignId,
}: CharacterOnboardingWizardProps) {
  const {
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
  } = useWizardState({ state, handlers, onFinish, campaignId });

  return (
    <Dialog
      open={isOpen}
      onOpenChange={open => {
        if (!open) {
          resetStepIndex();
          onClose();
        }
      }}
    >
      <DialogContent
        className="grid h-full w-full grid-cols-1 grid-rows-[auto_1fr_auto] gap-0 p-0 sm:h-auto sm:max-h-[90vh] sm:max-w-[95vw] md:grid-cols-[1fr_auto] lg:max-w-[1400px]"
        onInteractOutside={e => e.preventDefault()}
      >
        <WizardHeader
          currentStep={currentStep}
          stepIndex={stepIndex}
          totalSteps={steps.length}
          isComplete={completion[currentStep.id]}
        />
        <div className="row-span-2 row-start-1 hidden md:col-start-2 md:block">
          <WizardSidebar
            steps={steps}
            stepIndex={stepIndex}
            completion={completion}
            onGoToStep={goToStep}
          />
        </div>
        <WizardBody
          currentStep={currentStep}
          isComplete={completion[currentStep.id]}
        />
        <WizardFooter
          currentStepId={currentStep.id}
          stepIndex={stepIndex}
          stepError={stepError}
          isLastStep={isLastStep}
          canProceed={canProceed}
          requiredComplete={requiredComplete}
          onBack={handleBack}
          onFinishLater={onFinishLater}
          onSkipStep={handleSkipStep}
          onNext={handleNext}
          onFinish={handleFinish}
        />
      </DialogContent>
    </Dialog>
  );
}
