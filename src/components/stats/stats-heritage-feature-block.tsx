import { Slash, Zap } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { SmartTooltip } from '@/components/ui/smart-tooltip';
import { ICON_SIZE_MD } from '@/lib/icons';
import { cn } from '@/lib/utils';

import type { HeritageReadFeature } from './stats-heritage-types';

type HeritageFeatureTone = 'primary' | 'secondary' | 'community';

function HeritageFeatureChip({
  label,
  name,
  description,
  tone,
}: HeritageReadFeature) {
  return (
    <span
      className={cn('heritage-feature-chip', `heritage-feature-chip-${tone}`)}
      title={
        description ? `${label}: ${name} — ${description}` : `${label}: ${name}`
      }
    >
      <span className="heritage-feature-chip-label">{label}</span>
      <span className="heritage-feature-chip-name">{name}</span>
    </span>
  );
}

function FeatureToggleButton({
  enabled,
  onToggle,
  compact = false,
}: {
  enabled: boolean;
  onToggle: () => void;
  compact?: boolean;
}) {
  return (
    <SmartTooltip content={enabled ? 'Deactivate bonuses' : 'Activate bonuses'}>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className={cn(
          'stats-heritage-feature-toggle',
          compact && 'stats-heritage-feature-toggle-compact',
          enabled
            ? 'text-amber-600 hover:text-amber-700'
            : 'text-muted-foreground'
        )}
        aria-pressed={enabled}
        data-heritage-interactive=""
        onClick={event => {
          event.stopPropagation();
          onToggle();
        }}
      >
        {enabled ? (
          <Zap size={ICON_SIZE_MD} aria-hidden />
        ) : (
          <Slash size={ICON_SIZE_MD} aria-hidden />
        )}
      </Button>
    </SmartTooltip>
  );
}

const STRIPE_CLASSES: Partial<Record<HeritageFeatureTone, string>> = {
  primary: 'stats-heritage-stripe-ancestry',
  secondary: 'stats-heritage-stripe-community',
};

export function StatsHeritageFeatureBlock({
  label,
  name,
  description,
  tone,
  enabled = true,
  locked = false,
  levelGated = false,
  onToggle,
  compact,
}: {
  label: string;
  name: string;
  description?: string;
  tone: HeritageFeatureTone;
  enabled?: boolean;
  locked?: boolean;
  levelGated?: boolean;
  onToggle?: () => void;
  compact?: boolean;
}) {
  if (compact) {
    return (
      <div
        className={cn(
          'heritage-read-feature-chip-row',
          !enabled && 'heritage-read-feature-chip-row-disabled',
          locked && 'heritage-read-feature-chip-row-locked',
          levelGated && 'heritage-read-feature-chip-row-level-gated'
        )}
      >
        <HeritageFeatureChip
          label={label}
          name={name}
          description={description}
          tone={tone === 'community' ? 'community' : tone}
        />
        {onToggle ? (
          <FeatureToggleButton enabled={enabled} onToggle={onToggle} compact />
        ) : null}
      </div>
    );
  }

  return (
    <div
      className={cn(
        'stats-heritage-feature-block',
        `stats-heritage-feature-block-${tone}`,
        !enabled && 'stats-heritage-feature-block-disabled',
        locked && 'stats-heritage-feature-block-locked',
        levelGated && 'stats-heritage-feature-block-level-gated'
      )}
    >
      <div className="stats-heritage-row">
        <div
          className={cn(
            'stats-heritage-stripe',
            STRIPE_CLASSES[tone] ?? 'stats-heritage-stripe-class'
          )}
        />
        <div className="stats-heritage-row-body">
          <div className="stats-heritage-row-head">
            <div className="stats-heritage-row-copy">
              <span className="stats-heritage-row-label">{label}</span>
              <span className="stats-heritage-row-value">{name}</span>
            </div>
            {onToggle ? (
              <FeatureToggleButton enabled={enabled} onToggle={onToggle} />
            ) : null}
          </div>
          {description ? (
            <p className="stats-heritage-feature-desc">{description}</p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
