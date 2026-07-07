import { Lightbulb } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';

import { IMPROV_PROMPTS } from './constants';
import { GmToolCard } from './gm-tool-card';

export function ImprovHelperCard() {
  const [improv, setImprov] = useState<string>('');

  const getImprovPrompt = () => {
    const prompt =
      IMPROV_PROMPTS[Math.floor(Math.random() * IMPROV_PROMPTS.length)];
    setImprov(prompt);
  };

  return (
    <GmToolCard
      id="improv-helper"
      title="Improv Helper"
      hint="Prompts to spark your imagination"
      icon={Lightbulb}
      iconClassName="text-amber-500"
    >
      <div className="space-y-4">
        <Button variant="outline" onClick={getImprovPrompt} className="w-full">
          Get a Prompt
        </Button>
        {improv && (
          <div className="rounded-lg border border-amber-500/20 bg-amber-500/10 p-3">
            <p className="text-sm font-medium text-amber-700 dark:text-amber-400">
              {improv}
            </p>
          </div>
        )}
      </div>
    </GmToolCard>
  );
}
