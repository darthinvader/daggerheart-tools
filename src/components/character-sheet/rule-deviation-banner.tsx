import { AlertTriangle, X } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import {
  type RuleDeviation,
  ruleDeviationSetKey,
} from '@/lib/character-sheet/rule-deviations';
import { cn } from '@/lib/utils';

interface RuleDeviationBannerProps {
  deviations: RuleDeviation[];
  className?: string;
}

/** Inline amber advisory — non-blocking; dismisses until the violation set changes. */
export function RuleDeviationBanner({
  deviations,
  className,
}: RuleDeviationBannerProps) {
  const setKey = ruleDeviationSetKey(deviations);
  const [dismissedForKey, setDismissedForKey] = useState<string | null>(null);

  if (deviations.length === 0 || dismissedForKey === setKey) return null;

  return (
    <div
      role="status"
      className={cn(
        'flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-sm',
        className
      )}
    >
      <AlertTriangle
        className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400"
        aria-hidden
      />
      <ul className="min-w-0 flex-1 space-y-1 text-amber-800 dark:text-amber-200">
        {deviations.map(deviation => (
          <li key={deviation.id}>{deviation.message}</li>
        ))}
      </ul>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="size-7 shrink-0 text-amber-700 hover:bg-amber-500/20 hover:text-amber-900 dark:text-amber-300"
        onClick={() => setDismissedForKey(setKey)}
        aria-label="Dismiss advisory"
      >
        <X className="size-3.5" />
      </Button>
    </div>
  );
}
