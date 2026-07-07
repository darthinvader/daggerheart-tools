import { Lightbulb, ShieldCheck } from 'lucide-react';
import { useState } from 'react';

import { GM_TIPS } from './constants';

export function GmTipOfTheDay() {
  const [tip] = useState(
    () => GM_TIPS[Math.floor(Math.random() * GM_TIPS.length)]
  );

  return (
    <div className="gm-callout gm-callout--tip flex items-start gap-2.5 p-3">
      <Lightbulb className="mt-0.5 size-4 shrink-0 text-sky-500" aria-hidden />
      <div className="min-w-0">
        <p className="text-xs font-semibold text-sky-700 dark:text-sky-300">
          GM tip
        </p>
        <p className="text-muted-foreground mt-0.5 text-xs leading-relaxed">
          {tip}
        </p>
      </div>
    </div>
  );
}

export function SafetyToolsReminder() {
  return (
    <div className="gm-callout gm-callout--safety flex items-start gap-2.5 p-3">
      <ShieldCheck
        className="mt-0.5 size-4 shrink-0 text-green-600 dark:text-green-400"
        aria-hidden
      />
      <div className="min-w-0">
        <p className="text-xs font-semibold text-green-700 dark:text-green-300">
          Safety tools
        </p>
        <p className="text-muted-foreground mt-0.5 text-xs leading-relaxed">
          Lines & Veils live in Session Zero. Any player can pause the game.
          Check in during intense scenes.
        </p>
      </div>
    </div>
  );
}
