import { useState } from 'react';

import { cn } from '@/lib/utils';

import { StatsHeritageFeatureBlock } from './stats-heritage-inline';
import type {
  HeritageFeatureTone,
  HeritageReadFeature,
  HeritageReadPanelProps,
} from './stats-heritage-types';

export type { HeritageFeatureTone, HeritageReadFeature };

const HERITAGE_BADGE_COLLAPSE_THRESHOLD = 4;

function featureBlockTone(
  tone: HeritageFeatureTone
): 'primary' | 'secondary' | 'community' {
  return tone === 'class' ? 'primary' : tone;
}

function HeritageReadBadges({
  badges,
  interactive,
}: {
  badges: string[];
  /** Stop click from bubbling to heritage read/edit shell. */
  interactive?: boolean;
}) {
  const badgeKey = badges.join('\u0000');
  const collapsible = badges.length > HERITAGE_BADGE_COLLAPSE_THRESHOLD;
  const [expandedKey, setExpandedKey] = useState<string | null>(null);
  const expanded = expandedKey === badgeKey;

  if (badges.length === 0) return null;

  return (
    <div className="heritage-read-badges-wrap">
      <div
        className={cn(
          'heritage-read-badges',
          collapsible && !expanded && 'heritage-read-badges-collapsed'
        )}
      >
        {badges.map(badge => (
          <span key={badge} className="heritage-read-badge">
            {badge}
          </span>
        ))}
      </div>
      {collapsible ? (
        <button
          type="button"
          className="heritage-read-badges-toggle"
          aria-expanded={expanded}
          {...(interactive ? { 'data-heritage-interactive': '' } : {})}
          onClick={event => {
            event.stopPropagation();
            setExpandedKey(prev => (prev === badgeKey ? null : badgeKey));
          }}
        >
          {expanded ? 'Show less' : 'Show all traits'}
        </button>
      ) : null}
    </div>
  );
}

export function HeritageFeatureChip({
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

export function HeritageReadPanel({
  hero,
  subtitle,
  blurb,
  badges,
  stats,
  features,
  empty,
}: HeritageReadPanelProps) {
  if (empty) {
    return <p className="stats-heritage-empty">{empty}</p>;
  }

  return (
    <article className="heritage-read-panel">
      <header className="heritage-read-head">
        <div className="heritage-read-head-copy">
          {hero ? <h4 className="stats-heritage-hero">{hero}</h4> : null}
          {subtitle ? (
            <p className="heritage-read-subtitle">{subtitle}</p>
          ) : null}
        </div>
      </header>

      {badges && badges.length > 0 ? (
        <HeritageReadBadges badges={badges} interactive />
      ) : null}

      {stats && stats.length > 0 ? (
        <div className="heritage-read-stats">
          {stats.map(stat => (
            <span key={stat.label} className="stats-heritage-stat">
              <span className="stats-heritage-row-label">{stat.label}</span>
              <span className="stats-heritage-stat-value">{stat.value}</span>
            </span>
          ))}
        </div>
      ) : null}

      {features && features.length > 0 ? (
        <div className="heritage-read-feature-details">
          {features.map(feature => (
            <StatsHeritageFeatureBlock
              key={`${feature.label}-${feature.name}`}
              label={feature.label}
              name={feature.name}
              description={feature.description}
              tone={featureBlockTone(feature.tone)}
              enabled={feature.enabled ?? true}
              locked={feature.locked}
              levelGated={feature.levelGated}
              onToggle={feature.onToggle}
            />
          ))}
        </div>
      ) : null}

      {blurb ? <p className="stats-heritage-blurb">{blurb}</p> : null}
    </article>
  );
}
