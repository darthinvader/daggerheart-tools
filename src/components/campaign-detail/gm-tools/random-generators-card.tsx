import { ArrowRight, Dice5 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';

import {
  GENERATOR_BUTTONS,
  NON_ADDABLE_TYPES,
  NPC_DERIVED_TYPES,
} from './generator-config';
import type { RandomResult, RandomResultType } from './types';

interface RandomGeneratorsCardProps {
  randomResult: RandomResult | null;
  adding: boolean;
  onRoll: (list: string[], type: RandomResultType) => void;
  onAddAndGo: () => Promise<void>;
  getTypeLabel: (type: RandomResultType) => string;
}

function GeneratorButton({
  config,
  onRoll,
}: {
  config: (typeof GENERATOR_BUTTONS)[number];
  onRoll: (list: string[], type: RandomResultType) => void;
}) {
  const Icon = config.icon;
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onRoll(config.list, config.type)}
        >
          <Icon className="mr-1 h-3 w-3" />
          {config.label}
        </Button>
      </TooltipTrigger>
      <TooltipContent>{config.tooltip}</TooltipContent>
    </Tooltip>
  );
}

function RandomResultDisplay({
  randomResult,
  adding,
  onAddAndGo,
  getTypeLabel,
}: {
  randomResult: RandomResult;
  adding: boolean;
  onAddAndGo: () => Promise<void>;
  getTypeLabel: (type: RandomResultType) => string;
}) {
  const canAdd = !NON_ADDABLE_TYPES.has(randomResult.type);
  const addLabel = NPC_DERIVED_TYPES.has(randomResult.type)
    ? 'Add as NPC'
    : `Add as ${getTypeLabel(randomResult.type)}`;

  return (
    <div className="bg-muted space-y-2 rounded-lg p-3">
      <p className="text-sm font-medium">{randomResult.value}</p>
      {canAdd && (
        <Button
          size="sm"
          onClick={onAddAndGo}
          disabled={adding}
          className="w-full"
        >
          {adding ? (
            'Adding...'
          ) : (
            <>
              {addLabel}
              <ArrowRight className="ml-1 h-3 w-3" />
            </>
          )}
        </Button>
      )}
    </div>
  );
}

export function RandomGeneratorsCard({
  randomResult,
  adding,
  onRoll,
  onAddAndGo,
  getTypeLabel,
}: RandomGeneratorsCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Dice5 className="h-4 w-4 text-purple-500" />
          Random Generators
        </CardTitle>
        <CardDescription>Quick inspiration when you need it</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {GENERATOR_BUTTONS.map(config => (
            <GeneratorButton
              key={config.type}
              config={config}
              onRoll={onRoll}
            />
          ))}
        </div>
        {randomResult && (
          <RandomResultDisplay
            randomResult={randomResult}
            adding={adding}
            onAddAndGo={onAddAndGo}
            getTypeLabel={getTypeLabel}
          />
        )}
      </CardContent>
    </Card>
  );
}
