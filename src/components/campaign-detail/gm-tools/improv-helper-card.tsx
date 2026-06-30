import { Lightbulb } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

import { IMPROV_PROMPTS } from './constants';

export function ImprovHelperCard() {
  const [improv, setImprov] = useState<string>('');

  const getImprovPrompt = () => {
    const prompt =
      IMPROV_PROMPTS[Math.floor(Math.random() * IMPROV_PROMPTS.length)];
    setImprov(prompt);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Lightbulb className="h-4 w-4 text-amber-500" />
          Improv Helper
        </CardTitle>
        <CardDescription>Prompts to spark your imagination</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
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
      </CardContent>
    </Card>
  );
}
