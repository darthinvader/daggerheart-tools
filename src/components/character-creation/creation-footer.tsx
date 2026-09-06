import { Button } from '@/components/ui/button';

import {
  type CreationSectionId,
  OPTIONAL_CREATION_SECTIONS,
} from './creation-validation';

export function CreationFooter({
  currentSectionId,
  sectionIndex,
  stepError,
  isLastSection,
  canProceed,
  canFinish,
  onBack,
  onFinishLater,
  onSkipSection,
  onNext,
  onFinish,
}: {
  currentSectionId: CreationSectionId;
  sectionIndex: number;
  stepError: string | null;
  isLastSection: boolean;
  canProceed: boolean;
  canFinish: boolean;
  onBack: () => void;
  onFinishLater: () => void;
  onSkipSection: () => void;
  onNext: () => void;
  onFinish: () => void;
}) {
  const canSkipSection = OPTIONAL_CREATION_SECTIONS.includes(currentSectionId);
  return (
    <footer className="bg-background/90 shrink-0 border-t px-3 py-2 backdrop-blur-sm sm:px-4">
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
          {sectionIndex > 0 && (
            <Button
              variant="outline"
              onClick={onBack}
              size="sm"
              className="text-xs sm:text-sm"
            >
              Back
            </Button>
          )}
          {!isLastSection && canSkipSection && (
            <Button
              variant="ghost"
              onClick={onSkipSection}
              size="sm"
              className="text-muted-foreground text-xs sm:text-sm"
            >
              Skip Section
            </Button>
          )}
          {!isLastSection && (
            <Button
              onClick={onNext}
              disabled={!canProceed}
              size="sm"
              className="text-xs sm:text-sm"
            >
              Continue
            </Button>
          )}
          {isLastSection && !canFinish && (
            <Button
              onClick={onNext}
              disabled={!canProceed}
              size="sm"
              className="text-xs sm:text-sm"
            >
              Complete section
            </Button>
          )}
          {canFinish && (
            <Button onClick={onFinish} size="sm" className="text-xs sm:text-sm">
              Open character sheet
            </Button>
          )}
        </div>
      </div>
    </footer>
  );
}
