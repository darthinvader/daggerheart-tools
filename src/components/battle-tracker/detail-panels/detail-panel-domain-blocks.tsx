import { Badge } from '@/components/ui/badge';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

import type { CharacterTracker } from '../types';

export function DomainCardItem({
  card,
}: {
  card: NonNullable<CharacterTracker['loadout']>[number];
}) {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="bg-muted/50 hover:bg-muted cursor-help rounded-md border p-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">{card.name}</span>
              <div className="flex items-center gap-1.5">
                <Badge variant="secondary" className="text-xs">
                  {card.domain}
                </Badge>
                <Badge variant="outline" className="text-xs">
                  Lv {card.level}
                </Badge>
              </div>
            </div>
            <div className="text-muted-foreground mt-1 flex items-center gap-2 text-xs">
              <span>{card.type}</span>
              {card.hopeCost !== undefined && card.hopeCost > 0 && (
                <span className="text-amber-500">{card.hopeCost} Hope</span>
              )}
              {card.stressCost !== undefined && card.stressCost > 0 && (
                <span className="text-purple-500">
                  {card.stressCost} Stress
                </span>
              )}
            </div>
          </div>
        </TooltipTrigger>
        <TooltipContent side="left" className="max-w-xs">
          <p className="text-sm">{card.description}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
