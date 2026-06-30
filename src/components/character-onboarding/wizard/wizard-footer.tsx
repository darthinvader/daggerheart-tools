import { Button } from '@/components/ui/button';
import { DialogFooter } from '@/components/ui/dialog';

import {
  type OnboardingStepId,
  OPTIONAL_ONBOARDING_STEPS,
} from '../onboarding-utils';

export function WizardFooter({
  currentStepId,
  stepIndex,
  stepError,
  isLastStep,
  canProceed,
  requiredComplete,
  onBack,
  onFinishLater,
  onSkipStep,
  onNext,
  onFinish,
}: {
  currentStepId: OnboardingStepId;
  stepIndex: number;
  stepError: string | null;
  isLastStep: boolean;
  canProceed: boolean;
  requiredComplete: boolean;
  onBack: () => void;
  onFinishLater: () => void;
  onSkipStep: () => void;
  onNext: () => void;
  onFinish: () => void;
}) {
  const canSkipStep = OPTIONAL_ONBOARDING_STEPS.includes(currentStepId);
  return (
    <DialogFooter className="border-t p-3 sm:p-4">
      <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            onClick={onFinishLater}
            size="sm"
            className="text-muted-foreground text-xs sm:text-sm"
          >
            Finish later
          </Button>
        </div>

        {stepError && (
          <div className="rounded-lg bg-red-500/5 px-3 py-1.5 text-xs text-red-600 sm:text-sm dark:text-red-400">
            {stepError}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-end gap-2">
          {stepIndex > 0 && (
            <Button
              variant="outline"
              onClick={onBack}
              size="sm"
              className="text-xs sm:text-sm"
            >
              Back
            </Button>
          )}
          {!isLastStep && canSkipStep && (
            <Button
              variant="ghost"
              onClick={onSkipStep}
              size="sm"
              className="text-muted-foreground text-xs sm:text-sm"
            >
              Skip Step
            </Button>
          )}
          {!isLastStep && (
            <Button
              onClick={onNext}
              disabled={!canProceed}
              size="sm"
              className="text-xs sm:text-sm"
            >
              Continue
            </Button>
          )}
          {isLastStep && !requiredComplete && (
            <Button
              onClick={onNext}
              disabled={!canProceed}
              size="sm"
              className="text-xs sm:text-sm"
            >
              Complete step
            </Button>
          )}
          {requiredComplete && (
            <Button onClick={onFinish} size="sm" className="text-xs sm:text-sm">
              Open character sheet
            </Button>
          )}
        </div>
      </div>
    </DialogFooter>
  );
}
