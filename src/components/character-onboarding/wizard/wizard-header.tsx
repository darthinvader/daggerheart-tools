import { Badge } from '@/components/ui/badge';
import {
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

import type { WizardStep } from '../steps/types';

export function WizardHeader({
  currentStep,
  stepIndex,
  totalSteps,
  isComplete,
}: {
  currentStep: WizardStep;
  stepIndex: number;
  totalSteps: number;
  isComplete: boolean;
}) {
  const progressPercent = ((stepIndex + 1) / totalSteps) * 100;

  return (
    <DialogHeader className="border-b p-4 sm:p-6">
      <div className="bg-muted mb-3 h-1 w-full overflow-hidden rounded-full">
        <div
          className="bg-primary h-full rounded-full transition-all duration-500 ease-out"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="bg-primary/10 flex h-8 w-8 items-center justify-center rounded-lg">
          <currentStep.icon className="text-primary size-4" />
        </div>
        <DialogTitle className="text-base sm:text-lg">
          Character Creation
        </DialogTitle>
        <Badge variant="secondary" className="text-xs">
          Step {stepIndex + 1} of {totalSteps}
        </Badge>
        {isComplete && (
          <Badge variant="default" className="text-xs">
            Completed
          </Badge>
        )}
      </div>
      <DialogDescription className="mt-1 text-xs sm:mt-2 sm:text-sm">
        {currentStep.description}
      </DialogDescription>
    </DialogHeader>
  );
}
