import { Clock, Hourglass, Sparkles, Trash2, X } from 'lucide-react';

import {
  useSheetContentVariant,
  useSheetShellClasses,
} from '@/components/character-sheet/character-sheet-content-context';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import type { ActiveEffect, EffectDurationType } from '@/lib/schemas/equipment';
import { cn } from '@/lib/utils';

interface ActiveEffectsDisplayProps {
  effects: ActiveEffect[];
  onChange: (effects: ActiveEffect[]) => void;
  onClearAll?: () => void;
  /** Show an empty panel instead of hiding when there are no effects */
  showWhenEmpty?: boolean;
  className?: string;
  /** Compact layout inside combat grid panels */
  embedded?: boolean;
}

function getDurationLabel(durationType: EffectDurationType): string {
  switch (durationType) {
    case 'next_roll':
      return 'Next Roll';
    case 'until_rest':
      return 'Until Rest';
    case 'until_long_rest':
      return 'Until Long Rest';
    case 'permanent':
      return 'Permanent';
    case 'rounds':
      return 'Rounds';
    default:
      return 'Unknown';
  }
}

function getDurationBadgeVariant(
  durationType: EffectDurationType
): 'default' | 'secondary' | 'outline' | 'destructive' {
  switch (durationType) {
    case 'next_roll':
      return 'destructive';
    case 'until_rest':
    case 'until_long_rest':
      return 'secondary';
    case 'permanent':
      return 'default';
    case 'rounds':
      return 'outline';
    default:
      return 'outline';
  }
}

function ActiveEffectCard({
  effect,
  onRemove,
  onMarkUsed,
}: {
  effect: ActiveEffect;
  onRemove: () => void;
  onMarkUsed?: () => void;
}) {
  const variant = useSheetContentVariant();
  const durationLabel = getDurationLabel(effect.durationType);
  const badgeVariant = getDurationBadgeVariant(effect.durationType);
  const isNextRoll = effect.durationType === 'next_roll';
  const isUsed = effect.hasBeenUsed;

  return (
    <div
      className={cn(
        'relative transition-opacity',
        variant === 'flat'
          ? cn(
              'border-border/40 border-b py-3 last:border-b-0',
              isUsed && 'opacity-60'
            )
          : cn(
              'rounded-lg border p-3',
              isUsed ? 'border-muted bg-muted/30 opacity-60' : 'bg-card'
            )
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 space-y-1">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-amber-500" />
            <span className={`font-medium ${isUsed ? 'line-through' : ''}`}>
              {effect.name}
            </span>
          </div>
          {effect.description && (
            <p className="text-muted-foreground text-sm">
              {effect.description}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <Badge variant={badgeVariant}>
              {effect.durationType === 'rounds' &&
              effect.roundsRemaining !== undefined ? (
                <span className="flex items-center gap-1">
                  <Hourglass className="h-3 w-3" />
                  {effect.roundsRemaining} rounds
                </span>
              ) : (
                <span className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {durationLabel}
                </span>
              )}
            </Badge>
            {effect.traitBonus && (
              <Badge variant="outline" className="text-green-600">
                +{effect.traitBonus.bonus} {effect.traitBonus.trait}
              </Badge>
            )}
            {isUsed && (
              <Badge variant="outline" className="text-muted-foreground">
                Used
              </Badge>
            )}
          </div>
        </div>
        <div className="flex gap-1">
          {isNextRoll && !isUsed && onMarkUsed && (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={onMarkUsed}
                  >
                    <Clock className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Mark as used (will clear after)</TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )}
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-muted-foreground hover:text-destructive h-7 w-7"
                  onClick={onRemove}
                >
                  <X className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Remove effect</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </div>
    </div>
  );
}

function ActiveEffectsHeader({
  onClearAll,
  hasEffects,
  titleClassName,
  descriptionClassName,
}: {
  onClearAll?: () => void;
  hasEffects: boolean;
  titleClassName?: string;
  descriptionClassName?: string;
}) {
  return (
    <div className="flex items-center justify-between">
      <div>
        <p
          className={cn(
            'flex items-center gap-2 text-sm font-semibold',
            titleClassName
          )}
        >
          <Sparkles className="size-5 text-amber-500" />
          Active Effects
        </p>
        <p
          className={cn('text-muted-foreground text-xs', descriptionClassName)}
        >
          Temporary bonuses from potions and consumables
        </p>
      </div>
      {onClearAll && hasEffects && (
        <Button
          variant="ghost"
          size="sm"
          onClick={onClearAll}
          className="text-muted-foreground"
        >
          <Trash2 className="mr-1 size-4" />
          Clear All
        </Button>
      )}
    </div>
  );
}

export function ActiveEffectsDisplay({
  effects,
  onChange,
  onClearAll,
  showWhenEmpty = false,
  className,
  embedded = false,
}: ActiveEffectsDisplayProps) {
  const variant = useSheetContentVariant();
  const shell = useSheetShellClasses(className);

  const handleRemove = (effectId: string) => {
    onChange(effects.filter(e => e.id !== effectId));
  };

  const handleMarkUsed = (effectId: string) => {
    onChange(
      effects.map(e => (e.id === effectId ? { ...e, hasBeenUsed: true } : e))
    );
  };

  if (effects.length === 0 && !showWhenEmpty) {
    return null;
  }

  const effectList =
    effects.length === 0 ? (
      <p className="text-muted-foreground py-2 text-center text-sm">
        No active effects — use potions or consumables from Gear.
      </p>
    ) : (
      effects.map(effect => (
        <ActiveEffectCard
          key={effect.id}
          effect={effect}
          onRemove={() => handleRemove(effect.id)}
          onMarkUsed={
            effect.durationType === 'next_roll' && !effect.hasBeenUsed
              ? () => handleMarkUsed(effect.id)
              : undefined
          }
        />
      ))
    );

  if (variant === 'flat' || embedded) {
    return (
      <div className={cn(embedded ? undefined : shell.inlinePanel, className)}>
        <div className={embedded ? 'mb-2' : 'mb-3'}>
          <ActiveEffectsHeader
            onClearAll={onClearAll}
            hasEffects={effects.length > 0}
            titleClassName={
              embedded
                ? 'text-[10px] font-semibold uppercase tracking-wide'
                : undefined
            }
            descriptionClassName={embedded ? 'sr-only' : undefined}
          />
        </div>
        <div className="space-y-0">{effectList}</div>
      </div>
    );
  }

  return (
    <Card className={className}>
      <CardHeader className="pb-3">
        <ActiveEffectsHeader
          onClearAll={onClearAll}
          hasEffects={effects.length > 0}
          titleClassName="text-lg"
        />
      </CardHeader>
      <CardContent className="space-y-2">{effectList}</CardContent>
    </Card>
  );
}
