import { Crown, Heart, Shield, Sparkles, Swords, Zap } from 'lucide-react';

import type { DemoState } from '@/components/demo/demo-types';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { getClassVisualConfig } from '@/lib/utils/class-visual-config';
import { getInitials } from '@/lib/utils/string';

interface CharacterHeroBannerProps {
  state: DemoState;
  variant?: 'full' | 'compact';
  className?: string;
}

function pct(current: number, max: number) {
  if (max <= 0) return 0;
  return Math.min(100, Math.round((current / max) * 100));
}

function VitalMeter({
  label,
  current,
  max,
  tone,
  icon: Icon,
}: {
  label: string;
  current: number;
  max: number;
  tone: 'hp' | 'stress' | 'hope' | 'armor';
  icon: typeof Heart;
}) {
  const percent = pct(current, max);
  const toneClass = {
    hp: 'character-vital-hp',
    stress: 'character-vital-stress',
    hope: 'character-vital-hope',
    armor: 'character-vital-armor',
  }[tone];

  return (
    <div className={cn('character-vital-meter', toneClass)}>
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="text-muted-foreground flex items-center gap-1 font-medium">
          <Icon className="size-3.5" aria-hidden />
          {label}
        </span>
        <span className="font-mono text-[11px] tabular-nums">
          {current}/{max}
        </span>
      </div>
      <div className="character-vital-track">
        <div
          className="character-vital-fill"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

function TraitPill({ name, value }: { name: string; value: number }) {
  const sign = value > 0 ? '+' : '';
  return (
    <div
      className={cn(
        'character-trait-pill',
        value >= 2 && 'character-trait-pill-high',
        value <= -1 && 'character-trait-pill-low'
      )}
      title={`${name}: ${sign}${value}`}
    >
      <span className="character-trait-pill-abbr">{name.slice(0, 3)}</span>
      <span className="character-trait-pill-val">
        {sign}
        {value}
      </span>
    </div>
  );
}

const tierLabels: Record<number, string> = {
  1: 'Novice',
  2: 'Adventurer',
  3: 'Veteran',
  4: 'Legend',
};

export function CharacterHeroBanner({
  state,
  variant = 'full',
  className,
}: CharacterHeroBannerProps) {
  const classNameStr = state.classSelection?.className ?? '';
  const config = getClassVisualConfig(classNameStr);
  const ClassIcon = config.icon;
  const level = state.progression.currentLevel;
  const tierNum = Math.min(
    4,
    Math.max(
      1,
      parseInt(state.progression.currentTier.split('-')[0] ?? '1', 10)
    )
  );
  const initials = getInitials(state.identity.name || '?');
  const ancestry =
    state.ancestry?.mode === 'standard'
      ? state.ancestry.ancestry?.name
      : state.ancestry?.mode === 'mixed'
        ? state.ancestry.mixedAncestry?.name
        : '';
  const community =
    state.community?.mode === 'standard' ? state.community.community?.name : '';
  const subclass = state.classSelection?.subclassName;
  const conditionCount = state.conditions.items.length;
  const hopeMax =
    state.hopeWithScars.max +
    (state.companion?.training.lightInTheDark ? 1 : 0);

  return (
    <section
      className={cn(
        'character-hero-banner overflow-hidden rounded-2xl border shadow-sm',
        config.border,
        className
      )}
    >
      <div
        className={cn(
          'character-hero-banner-bg bg-gradient-to-br',
          config.gradient
        )}
      />

      <div className="relative flex flex-col gap-4 p-4 sm:flex-row sm:items-stretch sm:gap-5 sm:p-5">
        {/* Portrait + level */}
        <div className="flex shrink-0 items-start gap-3 sm:flex-col sm:items-center">
          <div className="relative">
            <div
              className={cn(
                'character-hero-portrait flex size-16 items-center justify-center rounded-2xl border-2 text-xl font-bold sm:size-20 sm:text-2xl',
                config.bg,
                config.text,
                config.border
              )}
            >
              {initials}
            </div>
            <div
              className="absolute -right-1 -bottom-1 flex size-8 items-center justify-center rounded-xl text-sm font-bold text-white shadow-md"
              style={{ background: `var(--tier-${tierNum})` }}
            >
              {level}
            </div>
          </div>
          {variant === 'full' && (
            <div className="hidden text-center sm:block">
              <p className="text-muted-foreground text-[10px] font-medium tracking-wider uppercase">
                Tier {tierNum}
              </p>
              <p className="text-xs font-semibold">
                {tierLabels[tierNum] ?? 'Adventurer'}
              </p>
            </div>
          )}
        </div>

        {/* Identity block */}
        <div className="min-w-0 flex-1 space-y-2">
          <div>
            <h2 className="truncate text-xl font-bold tracking-tight sm:text-2xl">
              {state.identity.name || 'Unnamed Hero'}
            </h2>
            {state.identity.calling && (
              <p className="text-muted-foreground mt-0.5 truncate text-sm italic">
                {state.identity.calling}
              </p>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {classNameStr && (
              <Badge
                variant="secondary"
                className={cn('gap-1 border', config.bg, config.text)}
              >
                <ClassIcon className="size-3" />
                {classNameStr}
                {subclass && <span className="opacity-70">· {subclass}</span>}
              </Badge>
            )}
            {ancestry && (
              <Badge variant="outline" className="gap-1 text-xs">
                <Crown className="size-3 text-amber-500" />
                {ancestry}
              </Badge>
            )}
            {community && (
              <Badge variant="outline" className="gap-1 text-xs">
                <Sparkles className="size-3 text-violet-500" />
                {community}
              </Badge>
            )}
            {conditionCount > 0 && (
              <Badge variant="destructive" className="text-xs">
                {conditionCount} condition{conditionCount !== 1 ? 's' : ''}
              </Badge>
            )}
          </div>

          {state.identity.description && variant === 'full' && (
            <p className="text-muted-foreground line-clamp-2 max-w-2xl text-sm leading-relaxed">
              {state.identity.description}
            </p>
          )}
        </div>

        {/* Trait strip — desktop only in full mode */}
        {variant === 'full' && (
          <div className="hidden shrink-0 flex-wrap content-start gap-1.5 lg:flex lg:w-44">
            {Object.entries(state.traits).map(([name, t]) => (
              <TraitPill key={name} name={name} value={t.value + t.bonus} />
            ))}
          </div>
        )}
      </div>

      {/* Vitals row */}
      <div className="character-hero-vitals relative grid grid-cols-2 gap-3 border-t bg-black/[0.02] p-4 sm:grid-cols-4 dark:bg-white/[0.02]">
        <VitalMeter
          label="HP"
          current={state.resources.hp.current}
          max={state.resources.hp.max}
          tone="hp"
          icon={Heart}
        />
        <VitalMeter
          label="Stress"
          current={state.resources.stress.current}
          max={state.resources.stress.max}
          tone="stress"
          icon={Zap}
        />
        <VitalMeter
          label="Hope"
          current={state.hopeWithScars.current}
          max={hopeMax}
          tone="hope"
          icon={Sparkles}
        />
        <VitalMeter
          label="Armor"
          current={state.resources.armorScore.current}
          max={Math.max(state.resources.armorScore.max, 1)}
          tone="armor"
          icon={Shield}
        />
      </div>

      {variant === 'full' && (
        <div className="character-hero-stats relative flex flex-wrap gap-4 border-t px-4 py-2.5 text-xs sm:px-5">
          <span className="text-muted-foreground flex items-center gap-1.5">
            <Swords className="size-3.5" />
            Evasion{' '}
            <strong className="text-foreground">
              {state.coreScores.evasion}
            </strong>
          </span>
          <span className="text-muted-foreground flex items-center gap-1.5">
            <Shield className="size-3.5" />
            Proficiency{' '}
            <strong className="text-foreground">
              {state.coreScores.proficiency}
            </strong>
          </span>
          <span className="text-muted-foreground">
            Thresholds{' '}
            <strong className="text-foreground">
              {state.thresholds.values.major}/{state.thresholds.values.severe}
            </strong>
          </span>
          <span className="text-muted-foreground">
            Loadout{' '}
            <strong className="text-foreground">
              {state.loadout.activeCards.length} active
            </strong>
          </span>
        </div>
      )}
    </section>
  );
}
