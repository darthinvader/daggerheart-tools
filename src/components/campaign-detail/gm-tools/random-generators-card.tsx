import { ArrowRight, Dice5 } from 'lucide-react';

import { Button } from '@/components/ui/button';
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
import { GmToolCard } from './gm-tool-card';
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
          variant="ghost"
          size="sm"
          className="h-7 px-2 text-[11px]"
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
    <GmToolCard
      id="random-generators"
      title="Random Generators"
      hint="Quick inspiration when you need it"
      icon={Dice5}
      iconClassName="text-purple-500"
    >
      <div className="space-y-2">
        <div className="flex flex-wrap gap-1">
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
      </div>
    </GmToolCard>
  );
}
