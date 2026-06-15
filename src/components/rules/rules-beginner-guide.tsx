import { Sparkles, X } from 'lucide-react';
import * as React from 'react';

import { useRulesProgress } from '@/components/rules/rules-progress-context';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { RULES_INDEX_WELCOME } from '@/lib/data/rules/rules-workflow-tips';
import type { RulesProgressTrack } from '@/lib/rules-progress/types';

const DISMISS_KEY = 'dh-rules-guide-dismissed';

function useGuideDismissed(id: string) {
  const key = `${DISMISS_KEY}:${id}`;
  const [dismissed, setDismissed] = React.useState(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem(key) === '1';
  });

  const dismiss = () => {
    setDismissed(true);
    try {
      localStorage.setItem(key, '1');
    } catch {
      // ignore
    }
  };

  return { dismissed, dismiss };
}

export function RulesIndexWelcome({ track }: { track: RulesProgressTrack }) {
  const { getTotalProgress } = useRulesProgress();
  const progress = getTotalProgress(track);
  const { dismissed, dismiss } = useGuideDismissed(`index-${track}`);
  const welcome = RULES_INDEX_WELCOME[track];

  if (dismissed || progress.read > 8) return null;

  return (
    <Alert className="border-primary/25 from-primary/5 relative bg-gradient-to-br to-transparent">
      <Sparkles className="text-primary size-4" />
      <AlertTitle className="pr-8">{welcome.headline}</AlertTitle>
      <AlertDescription>
        <ol className="mt-2 list-decimal space-y-1.5 pl-4 text-sm">
          {welcome.steps.map(step => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </AlertDescription>
      <Button
        variant="ghost"
        size="icon"
        className="absolute top-2 right-2 size-7"
        onClick={dismiss}
        aria-label="Dismiss welcome tips"
      >
        <X className="size-3.5" />
      </Button>
    </Alert>
  );
}

/** One-line tip for first-time readers on a topic page. */
export function RulesTopicHint({
  track,
  onDismiss,
}: {
  track: RulesProgressTrack;
  onDismiss: () => void;
}) {
  const hint =
    track === 'gm'
      ? 'Browse lists sections; Read mode scrolls inline — pick what fits your prep.'
      : 'Tap a section to open it. Try Read mode for your first pass through a topic.';

  return (
    <div className="border-border/50 text-muted-foreground flex items-center justify-between gap-2 border-b px-3 py-1.5 text-[11px] lg:px-6">
      <span>{hint}</span>
      <button
        type="button"
        onClick={onDismiss}
        className="text-muted-foreground/70 hover:text-foreground shrink-0"
        aria-label="Dismiss tip"
      >
        <X className="size-3" />
      </button>
    </div>
  );
}
