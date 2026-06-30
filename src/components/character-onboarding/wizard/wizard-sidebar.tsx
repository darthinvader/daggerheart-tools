import { Check, ChevronRight } from 'lucide-react';

import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';

import type { OnboardingStepId } from '../onboarding-utils';
import type { WizardStep } from '../steps/types';

export function WizardSidebar({
  steps,
  stepIndex,
  completion,
  onGoToStep,
}: {
  steps: WizardStep[];
  stepIndex: number;
  completion: Record<OnboardingStepId, boolean>;
  onGoToStep: (index: number) => void;
}) {
  const categories = [
    { key: 'identity' as const, label: 'Identity' },
    { key: 'combat' as const, label: 'Combat' },
    { key: 'magic' as const, label: 'Magic' },
  ];

  return (
    <ScrollArea className="bg-muted/20 hidden w-80 border-l md:block">
      <div className="space-y-4 p-4">
        <div>
          <h3 className="text-muted-foreground mb-3 text-sm font-semibold">
            Progress
          </h3>
          <div className="bg-muted h-1.5 w-full overflow-hidden rounded-full">
            <div
              className="bg-primary h-full rounded-full transition-all duration-500"
              style={{
                width: `${
                  (steps.filter(s => completion[s.id]).length / steps.length) *
                  100
                }%`,
              }}
            />
          </div>
          <p className="text-muted-foreground mt-1.5 text-xs">
            {steps.filter(s => completion[s.id]).length} of {steps.length} steps
            complete
          </p>
        </div>

        {categories.map(category => {
          const categorySteps = steps.filter(s => s.category === category.key);
          if (categorySteps.length === 0) return null;

          return (
            <div key={category.key}>
              <h4 className="text-muted-foreground mb-1.5 text-[10px] font-bold tracking-wider uppercase">
                {category.label}
              </h4>
              <div className="space-y-0.5">
                {categorySteps.map(step => {
                  const index = steps.findIndex(s => s.id === step.id);
                  const isComplete = completion[step.id];
                  const isCurrent = index === stepIndex;

                  return (
                    <button
                      key={step.id}
                      type="button"
                      onClick={() => onGoToStep(index)}
                      className={cn(
                        'flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition-all',
                        isCurrent &&
                          'bg-primary/10 text-primary font-medium shadow-sm',
                        !isCurrent && 'hover:bg-muted'
                      )}
                    >
                      <div
                        className={cn(
                          'flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold transition-colors',
                          isComplete
                            ? 'bg-green-500 text-white'
                            : isCurrent
                              ? 'bg-primary text-primary-foreground'
                              : 'border-muted-foreground/30 text-muted-foreground border'
                        )}
                      >
                        {isComplete ? (
                          <Check className="size-3" strokeWidth={3} />
                        ) : (
                          index + 1
                        )}
                      </div>
                      <span className="truncate">{step.title}</span>
                      {isCurrent && (
                        <ChevronRight className="ml-auto size-3.5 shrink-0 opacity-50" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </ScrollArea>
  );
}
