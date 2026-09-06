import { Link } from '@tanstack/react-router';
import { ArrowLeft } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { SmartTooltip } from '@/components/ui/smart-tooltip';
import { cn } from '@/lib/utils';

import type { CreationMode } from './creation-mode';
import type { CreationSection } from './creation-sections';

const MODE_HINTS: Record<CreationMode, string> = {
  starter:
    'Guided setup with hints everywhere, official SRD content only, and strict level 1 rules — recommended for new players.',
  advanced:
    'Free setup — homebrew and custom content allowed. SRD deviations are shown as warnings, not blockers.',
};

export function CreationHeader({
  characterId,
  currentSection,
  sectionIndex,
  totalSections,
  isComplete,
  mode,
  onModeChange,
  onBeforeLeave,
}: {
  characterId: string;
  currentSection: CreationSection;
  sectionIndex: number;
  totalSections: number;
  isComplete: boolean;
  mode: CreationMode;
  onModeChange: (mode: CreationMode) => void;
  /** Flush pending autosaves before navigating away. */
  onBeforeLeave?: () => void;
}) {
  return (
    <header className="bg-background/90 shrink-0 border-b px-3 py-1.5 backdrop-blur-sm sm:px-4">
      <div className="flex min-w-0 items-center gap-2">
        <Button
          variant="ghost"
          size="sm"
          asChild
          className="text-muted-foreground -ml-2 h-8"
        >
          <Link
            to="/character/$characterId"
            params={{ characterId }}
            onClick={onBeforeLeave}
          >
            <ArrowLeft className="mr-1 size-4" aria-hidden />
            <span className="hidden sm:inline">Back to sheet</span>
          </Link>
        </Button>
        <div className="bg-primary/10 text-primary flex size-8 shrink-0 items-center justify-center rounded-lg">
          <currentSection.icon className="size-4" aria-hidden />
        </div>
        <div className="min-w-0">
          <p className="text-muted-foreground text-[11px] leading-tight font-semibold tracking-wide uppercase">
            Character Creation · Section {sectionIndex + 1} of {totalSections}
          </p>
          <div className="flex min-w-0 items-baseline gap-2">
            <h1 className="truncate text-base font-semibold tracking-tight sm:text-lg">
              {currentSection.title}
            </h1>
            {isComplete && (
              <Badge variant="default" className="shrink-0 text-xs">
                Completed
              </Badge>
            )}
          </div>
          <p className="text-muted-foreground mt-0.5 hidden max-w-3xl truncate text-xs leading-snug sm:block">
            {currentSection.description}
          </p>
        </div>
        <div className="ml-auto flex shrink-0 items-center gap-2">
          <div
            role="group"
            aria-label="Creation mode"
            className="bg-muted flex rounded-lg p-0.5"
          >
            {(['starter', 'advanced'] as const).map(option => (
              <button
                key={option}
                type="button"
                onClick={() => onModeChange(option)}
                aria-pressed={mode === option}
                className={cn(
                  'rounded-md px-3 py-1 text-xs font-medium capitalize transition-colors',
                  mode === option
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {/* Tooltip wraps the label span, not the <button> — arming
                    the lazy tooltip remounts its child and would swallow
                    clicks on the button itself. */}
                <SmartTooltip
                  content={MODE_HINTS[option]}
                  side="bottom"
                  className="max-w-56 text-[11px]"
                >
                  <span>{option}</span>
                </SmartTooltip>
              </button>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
}
