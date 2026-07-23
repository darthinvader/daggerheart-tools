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
      title="Improv helper"
      hint="Prompts to spark imagination"
      icon={Lightbulb}
      iconClassName="text-amber-500"
      defaultOpen={false}
      density="compact"
    >
      <div className="space-y-2">
        <Button
          variant="secondary"
          size="sm"
          onClick={getImprovPrompt}
          className="h-7 w-full text-xs"
        >
          Get a prompt
        </Button>
        {improv ? (
          <p className="text-muted-foreground text-xs leading-snug">{improv}</p>
        ) : null}
      </div>
    </GmToolCard>
  );
}
