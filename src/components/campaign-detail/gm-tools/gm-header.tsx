import { Lightbulb, ShieldCheck } from 'lucide-react';
import { useState } from 'react';

import { Card, CardContent } from '@/components/ui/card';

import { GM_TIPS } from './constants';

export function GmTipOfTheDay() {
  const [tip] = useState(
    () => GM_TIPS[Math.floor(Math.random() * GM_TIPS.length)]
  );

  return (
    <div className="flex items-start gap-2 rounded-lg border border-sky-200 bg-sky-50/50 p-3 dark:border-sky-900 dark:bg-sky-950/30">
      <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-sky-500" />
      <div>
        <p className="text-xs font-semibold text-sky-700 dark:text-sky-300">
          GM Tip
        </p>
        <p className="text-[11px] text-sky-600 dark:text-sky-400">{tip}</p>
      </div>
    </div>
  );
}

export function SafetyToolsReminder() {
  return (
    <Card className="border-green-200 bg-green-50/50 dark:border-green-900 dark:bg-green-950/30">
      <CardContent className="flex items-start gap-2 p-3">
        <ShieldCheck className="mt-0.5 h-4 w-4 flex-shrink-0 text-green-600 dark:text-green-400" />
        <div>
          <p className="text-xs font-semibold text-green-700 dark:text-green-300">
            Safety Tools Active
          </p>
          <p className="text-[11px] text-green-600 dark:text-green-400">
            Lines & Veils are set in Session Zero. Any player can pause the game
            at any time. Check in regularly, especially during intense scenes.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
