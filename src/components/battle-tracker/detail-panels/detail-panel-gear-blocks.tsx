import { Badge } from '@/components/ui/badge';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

import type { CharacterTracker } from '../types';

type WeaponSummary =
  | {
      name: string;
      damage?: string;
      range?: string;
      traits?: string[];
      features?: string[];
    }
  | undefined;

export function WeaponCard({
  weapon,
  label,
}: {
  weapon: WeaponSummary;
  label: string;
}) {
  if (!weapon) return null;
  const hasFeatures = weapon.features && weapon.features.length > 0;

  const cardContent = (
    <div className="bg-muted/30 hover:bg-muted/50 rounded-md border p-2 transition-colors">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">{weapon.name}</span>
        <Badge variant="outline" className="text-xs">
          {label}
        </Badge>
      </div>
      <div className="text-muted-foreground mt-1 flex flex-wrap gap-2 text-xs">
        {weapon.damage && <span className="text-red-500">{weapon.damage}</span>}
        {weapon.range && <span>{weapon.range}</span>}
      </div>
      {weapon.traits && weapon.traits.length > 0 && (
        <div className="mt-1 flex flex-wrap gap-1">
          {weapon.traits.map(trait => (
            <Badge key={trait} variant="secondary" className="text-[10px]">
              {trait}
            </Badge>
          ))}
        </div>
      )}
      {hasFeatures && (
        <div className="text-muted-foreground mt-1 text-xs italic">
          Hover for features
        </div>
      )}
    </div>
  );

  if (!hasFeatures) return cardContent;

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="cursor-help">{cardContent}</div>
        </TooltipTrigger>
        <TooltipContent side="left" className="max-w-xs">
          <div className="space-y-1">
            {weapon.features?.map((feature, idx) => (
              <p key={idx} className="text-sm">
                {feature}
              </p>
            ))}
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

export function ArmorCard({
  armor,
}: {
  armor: NonNullable<CharacterTracker['equipment']>['armor'];
}) {
  if (!armor) return null;
  const featuresToShow =
    armor.features ?? (armor.feature ? [armor.feature] : []);
  const hasFeatures = featuresToShow.length > 0;

  const cardContent = (
    <div className="bg-muted/30 hover:bg-muted/50 rounded-md border p-2 transition-colors">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">{armor.name}</span>
        <Badge
          variant="outline"
          className="border-yellow-500/50 text-xs text-yellow-600"
        >
          Armor
        </Badge>
      </div>
      {armor.thresholds && (
        <div className="text-muted-foreground mt-1 text-xs">
          Thresholds: {armor.thresholds.major}/{armor.thresholds.severe}
        </div>
      )}
      {hasFeatures && (
        <div className="text-muted-foreground mt-1 text-xs italic">
          Hover for features
        </div>
      )}
    </div>
  );

  if (!hasFeatures) return cardContent;

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="cursor-help">{cardContent}</div>
        </TooltipTrigger>
        <TooltipContent side="left" className="max-w-xs">
          <div className="space-y-1">
            {featuresToShow.map((feature, idx) => (
              <p key={idx} className="text-sm">
                {feature}
              </p>
            ))}
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
