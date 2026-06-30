import { Heart, Sword, Target, Zap } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

import type { AdversaryThresholdsValue } from '../adversary-effective-values';

interface AdversaryStatGridProps {
  hp: { current: number; max: number };
  stress: { current: number; max: number };
}

export function AdversaryStatGrid({ hp, stress }: AdversaryStatGridProps) {
  return (
    <div className="grid grid-cols-2 gap-2">
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="cursor-help rounded-lg border-2 border-red-500/30 bg-gradient-to-b from-red-500/10 to-red-500/5 p-3 text-center">
              <Heart className="mx-auto mb-1 size-4 text-red-500" />
              <p className="text-2xl font-bold text-red-600 dark:text-red-400">
                {hp.current}
              </p>
              <p className="text-muted-foreground text-xs">HP / {hp.max}</p>
            </div>
          </TooltipTrigger>
          <TooltipContent>
            <p>Hit Points</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="cursor-help rounded-lg border-2 border-purple-500/30 bg-gradient-to-b from-purple-500/10 to-purple-500/5 p-3 text-center">
              <Zap className="mx-auto mb-1 size-4 text-purple-500" />
              <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                {stress.current}
              </p>
              <p className="text-muted-foreground text-xs">
                Stress / {stress.max}
              </p>
            </div>
          </TooltipTrigger>
          <TooltipContent>
            <p>Stress - Used for special abilities</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </div>
  );
}

interface AdversaryAttack {
  name: string;
  modifier: number;
  range: string;
  damage: string;
}

export function AdversaryAttackInfo({
  attack,
  isModified,
}: {
  attack: AdversaryAttack;
  isModified: boolean;
}) {
  return (
    <div className="space-y-2 rounded-lg border-2 border-red-500/20 bg-gradient-to-r from-red-500/5 to-orange-500/5 p-3">
      <div className="flex items-center gap-2">
        <Sword className="size-4 text-red-500" />
        <span className="font-semibold text-red-600 dark:text-red-400">
          Attack
        </span>
        {isModified && (
          <Badge
            variant="secondary"
            className="bg-blue-500/20 text-[10px] text-blue-600"
          >
            Modified
          </Badge>
        )}
      </div>
      <div className="grid grid-cols-2 gap-2 text-sm">
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="bg-background/50 cursor-help rounded p-2">
                <p className="text-muted-foreground text-xs">Name</p>
                <p className="font-medium">{attack.name}</p>
              </div>
            </TooltipTrigger>
            <TooltipContent>Attack name</TooltipContent>
          </Tooltip>
        </TooltipProvider>
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="bg-background/50 cursor-help rounded p-2">
                <p className="text-muted-foreground text-xs">Modifier</p>
                <p className="font-mono font-medium">{attack.modifier}</p>
              </div>
            </TooltipTrigger>
            <TooltipContent>Roll d20 + this modifier</TooltipContent>
          </Tooltip>
        </TooltipProvider>
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="bg-background/50 cursor-help rounded p-2">
                <p className="text-muted-foreground text-xs">Range</p>
                <p className="font-medium">{attack.range}</p>
              </div>
            </TooltipTrigger>
            <TooltipContent>Attack range</TooltipContent>
          </Tooltip>
        </TooltipProvider>
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="bg-background/50 cursor-help rounded p-2">
                <p className="text-muted-foreground text-xs">Damage</p>
                <p className="font-mono font-medium text-red-600 dark:text-red-400">
                  {attack.damage}
                </p>
              </div>
            </TooltipTrigger>
            <TooltipContent>Damage dice</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
    </div>
  );
}

export function AdversaryThresholdsDisplay({
  thresholds,
  isModified,
  useMassiveThreshold,
}: {
  thresholds: AdversaryThresholdsValue;
  isModified: boolean;
  useMassiveThreshold?: boolean;
}) {
  const formatValue = (value: number | null | undefined) => value ?? '—';
  const showMassive =
    useMassiveThreshold &&
    typeof thresholds !== 'string' &&
    thresholds.massive != null;
  return (
    <div className="space-y-2 rounded-lg border-2 border-amber-500/20 bg-gradient-to-r from-amber-500/5 to-yellow-500/5 p-3">
      <div className="flex items-center gap-2">
        <Target className="size-4 text-amber-500" />
        <span className="font-semibold text-amber-600 dark:text-amber-400">
          Damage Thresholds
        </span>
        {isModified && (
          <Badge
            variant="secondary"
            className="bg-blue-500/20 text-[10px] text-blue-600"
          >
            Modified
          </Badge>
        )}
      </div>
      {typeof thresholds === 'string' ? (
        <p className="text-muted-foreground text-sm">{thresholds}</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Badge className="cursor-help border-yellow-500/30 bg-yellow-500/20 text-yellow-600 dark:text-yellow-400">
                  Major: {formatValue(thresholds.major)}
                </Badge>
              </TooltipTrigger>
              <TooltipContent>
                Damage ≥ {formatValue(thresholds.major)} = Major result
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Badge className="cursor-help border-orange-500/30 bg-orange-500/20 text-orange-600 dark:text-orange-400">
                  Severe: {formatValue(thresholds.severe)}
                </Badge>
              </TooltipTrigger>
              <TooltipContent>
                Damage ≥ {formatValue(thresholds.severe)} = Severe result
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          {showMassive && (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Badge className="cursor-help border-red-500/30 bg-red-500/20 text-red-600 dark:text-red-400">
                    Massive: {formatValue(thresholds.massive)}
                  </Badge>
                </TooltipTrigger>
                <TooltipContent>
                  Damage ≥ {formatValue(thresholds.massive)} = Massive result
                  (mark 4 HP)
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )}
        </div>
      )}
    </div>
  );
}
