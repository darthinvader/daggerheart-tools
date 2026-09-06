import { Check, ChevronRight } from 'lucide-react';

import { SmartTooltip } from '@/components/ui/smart-tooltip';
import { cn } from '@/lib/utils';

import type { CreationSection } from './creation-sections';
import type { CreationSectionId } from './creation-validation';

const categories = [
  { key: 'identity' as const, label: 'Identity' },
  { key: 'combat' as const, label: 'Combat' },
  { key: 'domains' as const, label: 'Domain Cards' },
];

export function CreationSidebar({
  sections,
  sectionIndex,
  completion,
  summaries,
  onGoToSection,
}: {
  sections: CreationSection[];
  sectionIndex: number;
  completion: Record<CreationSectionId, boolean>;
  summaries: Record<CreationSectionId, string | null>;
  onGoToSection: (index: number) => void;
}) {
  return (
    <aside className="bg-muted/20 hidden w-80 shrink-0 overflow-y-auto border-r md:block">
      <div className="space-y-4 p-3">
        <div className="bg-muted/15 rounded-lg px-2.5 py-2">
          <h3 className="text-muted-foreground mb-1.5 text-[11px] font-semibold tracking-wide uppercase">
            Progress
          </h3>
          <div className="bg-muted h-1.5 w-full overflow-hidden rounded-full">
            <div
              className="bg-primary h-full rounded-full transition-all duration-500"
              style={{
                width: `${
                  (sections.filter(s => completion[s.id]).length /
                    sections.length) *
                  100
                }%`,
              }}
            />
          </div>
          <p className="text-muted-foreground mt-1.5 text-[11px]">
            {sections.filter(s => completion[s.id]).length} of {sections.length}{' '}
            sections complete
          </p>
        </div>

        {categories.map(category => {
          const categorySections = sections.filter(
            s => s.category === category.key
          );
          if (categorySections.length === 0) return null;

          return (
            <div key={category.key}>
              <h4 className="text-muted-foreground mb-1 px-1 text-[11px] font-semibold tracking-wide uppercase">
                {category.label}
              </h4>
              <div className="space-y-0.5">
                {categorySections.map(section => {
                  const index = sections.findIndex(s => s.id === section.id);
                  const isComplete = completion[section.id];
                  const isCurrent = index === sectionIndex;
                  const summary = summaries[section.id];

                  return (
                    <button
                      key={section.id}
                      type="button"
                      onClick={() => onGoToSection(index)}
                      className={cn(
                        'flex min-h-9 w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-sm transition-colors',
                        isCurrent &&
                          'bg-primary/10 text-primary font-medium shadow-sm',
                        !isCurrent && 'hover:bg-muted/40'
                      )}
                    >
                      {/* Tooltip wraps the inner span, not the <button> —
                          arming the lazy tooltip remounts its child and would
                          swallow clicks on the button itself. */}
                      <SmartTooltip
                        content={
                          summary
                            ? `${section.description} — Selected: ${summary}`
                            : section.description
                        }
                        side="right"
                        className="max-w-56 text-[11px]"
                      >
                        <span className="flex min-w-0 flex-1 items-center gap-2">
                          <span
                            className={cn(
                              'flex size-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold transition-colors',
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
                          </span>
                          <span className="flex min-w-0 flex-col">
                            <span className="truncate">{section.title}</span>
                            {summary && (
                              <span className="text-muted-foreground truncate text-[11px] leading-tight font-normal">
                                {summary}
                              </span>
                            )}
                          </span>
                        </span>
                      </SmartTooltip>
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
    </aside>
  );
}
