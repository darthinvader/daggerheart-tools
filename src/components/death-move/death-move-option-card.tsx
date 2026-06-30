import { Dice5, Flame, Sparkle } from 'lucide-react';
import { cn } from '@/lib/utils';

import {
  DEATH_MOVE_OPTIONS,
  type DeathMoveIconKey,
  RISK_LEVEL_STYLES,
} from './constants';
import type { DeathMoveType } from './types';

const DEATH_MOVE_ICONS: Record<
  DeathMoveIconKey,
  React.ComponentType<{ className?: string }>
> = {
  flame: Flame,
  sparkle: Sparkle,
  dice5: Dice5,
};

const RISK_LABEL: Record<'safe' | 'risky' | 'heroic', string> = {
  safe: 'Avoid death',
  risky: 'Risk it all',
  heroic: 'Blaze of glory',
};

function getDeathMoveOption(type: DeathMoveType) {
  return DEATH_MOVE_OPTIONS.find(option => option.type === type);
}

export function DeathMoveOptionListTile({
  type,
  onOpen,
}: {
  type: DeathMoveType;
  onOpen: () => void;
}) {
  const option = getDeathMoveOption(type);
  if (!option) return null;
  const Icon = DEATH_MOVE_ICONS[option.iconKey];

  return (
    <button
      type="button"
      onClick={onOpen}
      className={cn(
        'death-move-pick-tile',
        `death-move-pick-tile-${option.riskLevel}`
      )}
    >
      <span
        className={cn(
          'death-move-pick-tile-icon',
          `death-move-pick-tile-icon-${option.riskLevel}`
        )}
        aria-hidden
      >
        <Icon className="size-3.5" />
      </span>
      <span className="death-move-pick-tile-copy">
        <span className="death-move-pick-tile-name">{option.name}</span>
        <span className="death-move-pick-tile-tag">
          {RISK_LABEL[option.riskLevel]}
        </span>
      </span>
    </button>
  );
}

export function DeathMoveOptionDetailView({ type }: { type: DeathMoveType }) {
  const option = getDeathMoveOption(type);
  if (!option) return null;
  const Icon = DEATH_MOVE_ICONS[option.iconKey];

  return (
    <article
      className={cn(
        'death-move-pick-detail',
        `death-move-pick-detail-${option.riskLevel}`
      )}
    >
      <header className="death-move-pick-detail-head">
        <Icon className="death-move-pick-detail-icon" aria-hidden />
        <div className="death-move-pick-detail-title-copy">
          <h4 className="death-move-pick-detail-title">{option.name}</h4>
          <span className="death-move-pick-detail-tag">
            {RISK_LABEL[option.riskLevel]}
          </span>
        </div>
      </header>
      <p className="death-move-pick-detail-desc">{option.description}</p>
    </article>
  );
}

interface DeathMoveOptionCardProps {
  type: DeathMoveType;
  isSelected: boolean;
  onSelect: (type: DeathMoveType) => void;
  variant?: 'modal' | 'subsection';
}

/** Modal picker — full card with inline selection. */
export function DeathMoveOptionCard({
  type,
  isSelected,
  onSelect,
  variant = 'subsection',
}: DeathMoveOptionCardProps) {
  const option = getDeathMoveOption(type);
  if (!option) return null;
  const Icon = DEATH_MOVE_ICONS[option.iconKey];

  if (variant === 'modal') {
    return (
      <button
        type="button"
        onClick={() => onSelect(type)}
        className={cn(
          'w-full rounded-lg border-2 p-4 text-left transition-all',
          RISK_LEVEL_STYLES[option.riskLevel],
          isSelected && 'ring-primary ring-2 ring-offset-2'
        )}
      >
        <div className="flex items-start gap-3">
          <Icon className="size-7 shrink-0" />
          <div className="space-y-1">
            <div className="font-semibold">{option.name}</div>
            <p className="text-muted-foreground text-sm">
              {option.description}
            </p>
          </div>
        </div>
      </button>
    );
  }

  return null;
}
