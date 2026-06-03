import { Heart, Shield, Skull, Sparkles } from 'lucide-react';
import type { ReactNode } from 'react';

import { SmartTooltip } from '@/components/ui/smart-tooltip';
import { cn } from '@/lib/utils';

import type { CharacterSheetState } from './types';

interface CharacterStatusBarProps {
  state: CharacterSheetState;
  className?: string;
  beastformSlot?: ReactNode;
}

/* ── Modern Circular Gauge ──────────────────────────────────────── */

const GAUGE_SIZE = 44;
const GAUGE_STROKE = 3.5;
const GAUGE_RADIUS = (GAUGE_SIZE - GAUGE_STROKE) / 2;
const GAUGE_CIRCUMFERENCE = 2 * Math.PI * GAUGE_RADIUS;

function CircularGauge({
  current,
  max,
  label,
  color,
  trackColor,
  isCritical,
  icon: Icon,
}: {
  current: number;
  max: number;
  label: string;
  color: string;
  trackColor: string;
  isCritical?: boolean;
  icon: React.ComponentType<{
    className?: string;
    style?: React.CSSProperties;
  }>;
}) {
  const pct = max > 0 ? current / max : 0;
  const offset = GAUGE_CIRCUMFERENCE * (1 - pct);

  return (
    <SmartTooltip content={`${label}: ${current}/${max}`}>
      <div
        className={cn(
          'bg-card/50 relative flex items-center gap-2 rounded-xl border px-2.5 py-1.5 backdrop-blur-sm transition-all',
          isCritical && 'animate-pulse-danger border-red-300/50 bg-red-500/5'
        )}
      >
        <div className="relative">
          <svg
            width={GAUGE_SIZE}
            height={GAUGE_SIZE}
            viewBox={`0 0 ${GAUGE_SIZE} ${GAUGE_SIZE}`}
            className="shrink-0 -rotate-90"
            role="img"
            aria-label={`${label}: ${current} of ${max}`}
          >
            <circle
              cx={GAUGE_SIZE / 2}
              cy={GAUGE_SIZE / 2}
              r={GAUGE_RADIUS}
              className="gauge-track"
              stroke={trackColor}
              strokeWidth={GAUGE_STROKE}
              fill="none"
            />
            <circle
              cx={GAUGE_SIZE / 2}
              cy={GAUGE_SIZE / 2}
              r={GAUGE_RADIUS}
              className="gauge-ring animate-gauge-fill"
              stroke={color}
              strokeWidth={GAUGE_STROKE}
              strokeDasharray={GAUGE_CIRCUMFERENCE}
              strokeDashoffset={offset}
              fill="none"
              style={
                {
                  '--gauge-circumference': GAUGE_CIRCUMFERENCE,
                  '--gauge-offset': offset,
                } as React.CSSProperties
              }
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <Icon className="size-4" style={{ color }} />
          </div>
        </div>
        <div className="flex flex-col">
          <span className="text-muted-foreground text-[10px] font-semibold tracking-wider uppercase">
            {label}
          </span>
          <span
            className="font-mono text-sm leading-none font-bold"
            style={{ color }}
          >
            {current}
            <span className="text-muted-foreground text-[10px] font-medium">
              /{max}
            </span>
          </span>
        </div>
      </div>
    </SmartTooltip>
  );
}

/* ── Compact Linear Bar ─────────────────────────────────────────── */

function LinearBar({
  current,
  max,
  label,
  color,
  icon: Icon,
  isCritical,
}: {
  current: number;
  max: number;
  label: string;
  color: string;
  icon: React.ComponentType<{
    className?: string;
    style?: React.CSSProperties;
  }>;
  isCritical?: boolean;
}) {
  const pct = max > 0 ? (current / max) * 100 : 0;

  return (
    <SmartTooltip content={`${label}: ${current}/${max}`}>
      <div
        className={cn(
          'bg-card/50 flex items-center gap-2 rounded-xl border px-2.5 py-1.5 backdrop-blur-sm',
          isCritical && 'animate-pulse-danger border-red-300/50 bg-red-500/5'
        )}
      >
        <Icon className="size-4 shrink-0" style={{ color }} />
        <div className="flex min-w-[3rem] flex-col">
          <span className="text-muted-foreground text-[10px] font-semibold tracking-wider uppercase">
            {label}
          </span>
          <div className="flex items-center gap-1.5">
            <div className="bg-muted h-1.5 w-12 overflow-hidden rounded-full sm:w-16">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{ width: `${pct}%`, background: color }}
              />
            </div>
            <span
              className="min-w-[2ch] font-mono text-xs font-bold"
              style={{ color }}
            >
              {current}
            </span>
          </div>
        </div>
      </div>
    </SmartTooltip>
  );
}

/* ── Hope Pips ──────────────────────────────────────────────────── */

function HopePips({
  current,
  max,
  scarCount,
}: {
  current: number;
  max: number;
  scarCount: number;
}) {
  return (
    <SmartTooltip
      content={`Hope: ${current}/${max}${scarCount > 0 ? ` (${scarCount} scarred)` : ''}`}
    >
      <div className="bg-card/50 flex items-center gap-2 rounded-xl border px-2.5 py-1.5 backdrop-blur-sm">
        <Sparkles
          className={cn(
            'size-4 shrink-0 text-amber-500',
            current >= 3 && 'animate-glow-hope'
          )}
        />
        <div className="flex flex-col">
          <span className="text-muted-foreground text-[10px] font-semibold tracking-wider uppercase">
            Hope
          </span>
          <div className="flex items-center gap-1">
            <div className="flex gap-0.5">
              {Array.from({ length: max }).map((_, i) => {
                const isScarred = i >= max - scarCount;
                const isFilled = !isScarred && i < current;
                return (
                  <div
                    key={i}
                    className={cn(
                      'hope-pip',
                      isFilled && 'hope-pip-filled animate-pip-fill',
                      isScarred && 'hope-pip-scarred'
                    )}
                    style={
                      isFilled ? { animationDelay: `${i * 40}ms` } : undefined
                    }
                  />
                );
              })}
            </div>
            <span className="font-mono text-xs font-bold text-amber-500">
              {current}
            </span>
          </div>
        </div>
      </div>
    </SmartTooltip>
  );
}

/* ── Main Status Bar ────────────────────────────────────────────── */

export function CharacterStatusBar({
  state,
  className,
  beastformSlot,
}: CharacterStatusBarProps) {
  const hp = state.resources.hp;
  const stress = state.resources.stress;
  const armor = state.resources.armorScore;
  const hope = state.hopeWithScars;
  const isUnconscious = state.deathState?.isUnconscious;
  const scarCount = hope.scars?.length ?? 0;

  const hpRemaining = hp.current;
  const stressRemaining = stress.max - stress.current;
  const hpPct = hp.max > 0 ? hpRemaining / hp.max : 0;
  const hpCritical = hpPct <= 0.25 && hp.current > 0;
  const stressCritical = stressRemaining <= 1;

  const statusClass = isUnconscious
    ? 'status-bar-unconscious'
    : hpCritical
      ? 'status-bar-critical'
      : hpPct <= 0.5
        ? 'status-bar-wounded'
        : 'status-bar-healthy';

  return (
    <div
      className={cn(
        'status-bar animate-fade-up flex flex-wrap items-center gap-2',
        statusClass,
        className
      )}
    >
      {/* Unconscious warning */}
      {isUnconscious && (
        <div className="animate-pulse-danger flex w-full items-center justify-center gap-1.5 rounded-lg bg-red-500/10 px-3 py-1.5 text-red-600 sm:w-auto dark:text-red-400">
          <Skull className="size-3.5" />
          <span className="text-[10px] font-bold tracking-wider uppercase">
            Unconscious
          </span>
        </div>
      )}

      {/* HP Gauge */}
      <CircularGauge
        current={hpRemaining}
        max={hp.max}
        label="HP"
        color={
          hpCritical
            ? 'var(--hp-critical)'
            : hpPct <= 0.5
              ? 'var(--hp-wounded)'
              : 'var(--hp-healthy)'
        }
        trackColor={hpCritical ? 'var(--hp-critical)' : 'var(--hp-healthy)'}
        isCritical={hpCritical}
        icon={Heart}
      />

      {/* Stress Gauge */}
      <CircularGauge
        current={stressRemaining}
        max={stress.max}
        label="Stress"
        color={stressCritical ? 'var(--stress-high)' : 'var(--stress-ok)'}
        trackColor={stressCritical ? 'var(--stress-high)' : 'var(--stress-ok)'}
        isCritical={stressCritical}
        icon={Heart}
      />

      {/* Armor */}
      {armor.max > 0 ? (
        <LinearBar
          current={armor.max - armor.current}
          max={armor.max}
          label="Armor"
          color="var(--primary)"
          icon={Shield}
        />
      ) : (
        <SmartTooltip content="Armor Score: 0 (unarmored)">
          <div className="bg-card/50 text-muted-foreground flex items-center gap-2 rounded-xl border px-2.5 py-1.5">
            <Shield className="size-4" />
            <span className="text-xs font-bold">0</span>
          </div>
        </SmartTooltip>
      )}

      {/* Beastform */}
      {beastformSlot}

      {/* Hope Pips */}
      <HopePips current={hope.current} max={hope.max} scarCount={scarCount} />
    </div>
  );
}
