import { Zap } from 'lucide-react';
import { Fragment } from 'react';

import { cn } from '@/lib/utils';

import { CombatAxis } from './combat-panel-ui';

interface DamageSegment {
  hp: string;
  damage: string;
  tier?: string;
  tone: 'glance' | 'major' | 'severe' | 'massive';
  optional?: boolean;
}

interface CombatDamageFlowProps {
  major: number;
  severe: number;
  massiveValue?: number;
  showMassive?: boolean;
  className?: string;
}

function formatDamageSpan(min: number, max: number | null): string {
  if (max === null) return `${min}+`;
  if (min >= max) return String(min);
  return `${min}–${max}`;
}

function buildSegments(
  major: number,
  severe: number,
  massiveValue: number,
  showMassive: boolean
): DamageSegment[] {
  const segments: DamageSegment[] = [
    {
      hp: '1 HP',
      damage: major > 1 ? formatDamageSpan(1, major - 1) : `< ${major}`,
      tone: 'glance',
    },
    {
      hp: '2 HP',
      damage: formatDamageSpan(major, severe > major ? severe - 1 : major),
      tier: 'Major',
      tone: 'major',
    },
    {
      hp: '3 HP',
      damage: showMassive
        ? formatDamageSpan(
            severe,
            massiveValue > severe ? massiveValue - 1 : severe
          )
        : formatDamageSpan(severe, null),
      tier: 'Severe',
      tone: 'severe',
    },
  ];

  if (showMassive) {
    segments.push({
      hp: '4 HP',
      damage: formatDamageSpan(massiveValue, null),
      tier: 'Massive',
      tone: 'massive',
      optional: true,
    });
  }

  return segments;
}

function buildBreakpoints(
  major: number,
  severe: number,
  massiveValue: number,
  showMassive: boolean
): number[] {
  const points = [major, severe];
  if (showMassive) points.push(massiveValue);
  return points;
}

function DamageScaleNotch({
  value,
  optional,
}: {
  value: number;
  optional?: boolean;
}) {
  return (
    <div
      className={cn(
        'damage-scale-notch',
        optional && 'damage-scale-notch-optional'
      )}
      aria-hidden
    >
      <span className="damage-scale-notch-line" />
      <span className="damage-scale-notch-value">{value}</span>
    </div>
  );
}

function DamageScaleSegment({ segment }: { segment: DamageSegment }) {
  return (
    <article
      className={cn(
        'damage-scale-segment',
        `damage-scale-segment-${segment.tone}`,
        segment.optional && 'damage-scale-segment-optional'
      )}
    >
      <p className="damage-scale-hp">
        <span className="damage-scale-hp-value">{segment.hp}</span>
        <span className="damage-scale-hp-marked">marked</span>
      </p>
      <p className="damage-scale-damage">
        <span className="damage-scale-damage-value">{segment.damage}</span>
        <span className="damage-scale-damage-label">damage</span>
      </p>
      {segment.tier ? (
        <span className="damage-scale-tier">
          {segment.optional ? (
            <Zap className="damage-scale-tier-icon" aria-hidden />
          ) : null}
          {segment.tier}
        </span>
      ) : null}
    </article>
  );
}

/** Segmented damage ruler — damage amount on the axis, HP marked per band. */
export function CombatDamageFlow({
  major,
  severe,
  massiveValue = severe * 2,
  showMassive = false,
  className,
}: CombatDamageFlowProps) {
  const segments = buildSegments(major, severe, massiveValue, showMassive);
  const breakpoints = buildBreakpoints(
    major,
    severe,
    massiveValue,
    showMassive
  );

  const ariaLabel = segments
    .map(segment => `${segment.damage} damage marks ${segment.hp}`)
    .join('; ');

  return (
    <div
      className={cn('damage-scale', className)}
      role="img"
      aria-label={ariaLabel}
    >
      <CombatAxis from="Damage dealt" to="HP you mark" />

      <div className="damage-scale-ruler">
        <div className="damage-scale-track">
          {segments.map((segment, index) => (
            <Fragment key={segment.hp}>
              <DamageScaleSegment segment={segment} />
              {index < segments.length - 1 ? (
                <DamageScaleNotch
                  value={breakpoints[index]!}
                  optional={showMassive && index === segments.length - 2}
                />
              ) : null}
            </Fragment>
          ))}
        </div>
      </div>
    </div>
  );
}
