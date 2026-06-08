import { Check, Clock, Sparkles, X, Zap } from 'lucide-react';
import { useCallback } from 'react';

import type { ActiveEffect } from '@/lib/schemas/equipment';
import { cn } from '@/lib/utils';

interface QuickActiveEffectsProps {
  effects: ActiveEffect[];
  onRemove?: (id: string) => void;
  onMarkUsed?: (id: string) => void;
  /** Show empty placeholder instead of hiding the strip */
  showEmpty?: boolean;
  className?: string;
}

const DURATION_LABELS: Record<string, string> = {
  until_rest: 'Until rest',
  next_roll: 'Next roll',
  rounds: 'Rounds',
  permanent: 'Permanent',
  scene: 'Scene',
};

/**
 * Horizontal scrollable strip of active effects (potions, buffs, etc.).
 * Shown only when there are active effects.
 */
export function QuickActiveEffects({
  effects,
  onRemove,
  onMarkUsed,
  showEmpty = false,
  className,
}: QuickActiveEffectsProps) {
  const handleRemove = useCallback(
    (id: string) => {
      onRemove?.(id);
    },
    [onRemove]
  );

  const handleMarkUsed = useCallback(
    (id: string) => {
      onMarkUsed?.(id);
    },
    [onMarkUsed]
  );

  if (effects.length === 0 && !showEmpty) return null;

  return (
    <div className={cn('quick-effects-strip', className)}>
      <div className="quick-effects-header">
        <Sparkles className="size-3 text-amber-500" />
        <span className="quick-effects-title">Active Effects</span>
      </div>
      {effects.length === 0 ? (
        <p className="quick-effects-empty text-muted-foreground text-xs">
          No active effects
        </p>
      ) : (
        <div className="quick-effects-list">
          {effects.map(effect => {
            const canMarkUsed =
              effect.durationType === 'next_roll' &&
              !effect.hasBeenUsed &&
              onMarkUsed;

            return (
              <div
                key={effect.id}
                className={cn(
                  'quick-effect-chip',
                  effect.hasBeenUsed && 'quick-effect-used'
                )}
                title={effect.description || effect.name}
              >
                <Zap className="size-2.5 shrink-0" />
                <span className="quick-effect-name">{effect.name}</span>
                {effect.durationType && (
                  <span className="quick-effect-duration">
                    <Clock className="size-2" />
                    {effect.durationType === 'rounds' && effect.roundsRemaining
                      ? `${effect.roundsRemaining}r`
                      : (DURATION_LABELS[effect.durationType] ??
                        effect.durationType)}
                  </span>
                )}
                {effect.traitBonus && (
                  <span className="quick-effect-bonus">
                    +{effect.traitBonus.bonus} {effect.traitBonus.trait}
                  </span>
                )}
                {canMarkUsed && (
                  <button
                    type="button"
                    className="quick-effect-mark-used"
                    onClick={() => handleMarkUsed(effect.id)}
                    aria-label={`Mark ${effect.name} as used`}
                  >
                    <Check className="size-2.5" />
                  </button>
                )}
                {onRemove && (
                  <button
                    type="button"
                    className="quick-effect-remove"
                    onClick={() => handleRemove(effect.id)}
                    aria-label={`Remove ${effect.name}`}
                  >
                    <X className="size-2.5" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
