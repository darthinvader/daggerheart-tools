import type { WizardStep } from '../steps/types';

export function WizardBody({
  currentStep,
  isComplete,
}: {
  currentStep: WizardStep;
  isComplete: boolean;
}) {
  return (
    <div className="min-h-0 overflow-y-auto p-4 sm:p-6">
      <div className="mb-4 space-y-1 sm:mb-6">
        <h2 className="text-lg font-semibold sm:text-xl">
          {currentStep.title}
        </h2>
        {currentStep.id === 'identity' ? (
          <p className="text-muted-foreground text-xs sm:text-sm">
            Optional — add a name and story now, or skip and fill these in
            later.
          </p>
        ) : !isComplete ? (
          <p className="text-muted-foreground text-xs sm:text-sm">
            This step is required before finishing.
          </p>
        ) : null}
      </div>
      {currentStep.content}
    </div>
  );
}
