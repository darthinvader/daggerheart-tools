import {
  BookOpen,
  Gauge,
  GraduationCap,
  Heart,
  HeartCrack,
  Shield,
  Sparkles,
  Swords,
  Target,
  Users,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { type ReactNode, useState } from 'react';

import {
  CombatChip,
  CombatInlineStepper,
  CombatTile,
  CombatTileGrid,
} from '@/components/character-sheet/sections/combat-panel-ui';
import type { RestStudioSurface } from '@/components/rest/rest-studio-context';
import type { HopeWithScarsState } from '@/components/scars/hope-with-scars-display';
import {
  useStudioDensity,
  useStudioPanelLayout,
} from '@/components/shared/studio-panel-shell';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { SmartTooltip } from '@/components/ui/smart-tooltip';
import type { Scar } from '@/lib/schemas/session-state';
import { cn, generateId } from '@/lib/utils';

export const STATS_STUDIO_META: Record<
  string,
  { title: string; blurb: string; Icon: LucideIcon }
> = {
  ancestry: {
    title: 'Ancestry',
    blurb: 'Primary, secondary, or mixed heritage',
    Icon: Sparkles,
  },
  community: {
    title: 'Community',
    blurb: 'Where you grew up and its gift',
    Icon: Users,
  },
  class: {
    title: 'Class',
    blurb: 'Combat style, domains, and class features',
    Icon: GraduationCap,
  },
  subclass: {
    title: 'Subclass',
    blurb: 'Specialization and subclass features',
    Icon: GraduationCap,
  },
  vitals: {
    title: 'Vitals',
    blurb: 'HP, stress, hope, armor, and scars',
    Icon: Heart,
  },
  traits: {
    title: 'Traits',
    blurb: 'Scores, marks, and SRD starting spread',
    Icon: Swords,
  },
  thresholds: {
    title: 'Thresholds',
    blurb: 'Major, severe, and optional critical damage',
    Icon: Target,
  },
  core: {
    title: 'Core scores',
    blurb: 'Evasion and proficiency',
    Icon: Gauge,
  },
  experiences: {
    title: 'Experiences',
    blurb: 'Named bonuses you can burn on rolls',
    Icon: BookOpen,
  },
};

export function StatsStudioHeader({
  subsection,
  minimal,
  flow,
  trailing,
}: {
  subsection: keyof typeof STATS_STUDIO_META;
  minimal?: boolean;
  flow?: boolean;
  trailing?: ReactNode;
}) {
  const meta = STATS_STUDIO_META[subsection];
  const Icon = meta.Icon;

  return (
    <header
      className={cn(
        'stats-studio-header',
        minimal && 'stats-studio-header-min',
        flow && 'stats-studio-header-flow'
      )}
    >
      <div className="stats-studio-header-top">
        <Icon className="stats-studio-header-icon" aria-hidden />
        <div className="stats-studio-header-copy">
          <h3 className="stats-studio-header-title">{meta.title}</h3>
          {!minimal ? (
            <p className="stats-studio-header-blurb">{meta.blurb}</p>
          ) : null}
        </div>
        {trailing}
      </div>
    </header>
  );
}

interface StatsAutoChipProps {
  id: string;
  checked: boolean;
  onToggle: () => void;
  label: string;
  tooltip: string;
}

export function StatsAutoChip({
  id,
  checked,
  onToggle,
  label,
  tooltip,
}: StatsAutoChipProps) {
  return (
    <div className="stats-auto-chip">
      <Checkbox
        id={id}
        checked={checked}
        onCheckedChange={value => {
          if (value === 'indeterminate' || value === checked) return;
          onToggle();
        }}
      />
      <SmartTooltip content={tooltip}>
        <Label htmlFor={id} className="stats-auto-chip-label cursor-pointer">
          {label}
        </Label>
      </SmartTooltip>
    </div>
  );
}

interface StatsResourceDrawerProps {
  label: string;
  sublabel: string;
  tone: 'hp' | 'stress' | 'armor';
  Icon: LucideIcon;
  current: number;
  max: number;
  onCurrentChange: (value: number) => void;
  onMaxChange?: (value: number) => void;
  maxLocked?: boolean;
  compact?: boolean;
  sliver?: boolean;
}

export function StatsResourceDrawer({
  label,
  sublabel,
  tone,
  Icon,
  current,
  max,
  onCurrentChange,
  onMaxChange,
  maxLocked,
  compact,
  sliver,
}: StatsResourceDrawerProps) {
  return (
    <article
      className={cn(
        'stats-resource-drawer',
        `stats-resource-drawer-${tone}`,
        compact && 'stats-resource-drawer-compact',
        sliver && 'stats-resource-drawer-sliver'
      )}
    >
      <div className="stats-resource-drawer-head">
        <span
          className={cn(
            'stats-resource-drawer-icon',
            `stats-resource-icon-${tone}`
          )}
        >
          <Icon aria-hidden />
        </span>
        <div className="stats-resource-drawer-copy">
          <span className="stats-resource-drawer-label">{label}</span>
          <span className="stats-resource-drawer-factor">{sublabel}</span>
        </div>
        <span className="stats-resource-drawer-value">
          {current}
          <span className="stats-resource-drawer-sep">/</span>
          {max}
          {maxLocked ? (
            <span className="stats-resource-drawer-auto">auto</span>
          ) : null}
        </span>
      </div>

      <div className="stats-resource-drawer-controls">
        <div className="stats-resource-drawer-field">
          <span className="stats-resource-drawer-field-label">Current</span>
          <CombatInlineStepper
            value={current}
            onChange={onCurrentChange}
            min={0}
            max={max}
            compact={compact || sliver}
          />
        </div>
        {!maxLocked && onMaxChange ? (
          <div className="stats-resource-drawer-field">
            <span className="stats-resource-drawer-field-label">Max</span>
            <CombatInlineStepper
              value={max}
              onChange={onMaxChange}
              min={1}
              compact={compact || sliver}
            />
          </div>
        ) : null}
      </div>
    </article>
  );
}

export function StatsHopeVault({
  state,
  onChange,
  bonusHopeSlots = 0,
  compact,
}: {
  state: HopeWithScarsState;
  onChange: (state: HopeWithScarsState) => void;
  bonusHopeSlots?: number;
  compact?: boolean;
}) {
  const extraSlots = state.extraSlots ?? 0;
  const poolMax = state.max + extraSlots + bonusHopeSlots;
  const companionHopeFilled = state.companionHopeFilled ?? false;

  return (
    <section className="stats-hope-vault" aria-label="Hope and scars">
      <div className="stats-hope-hero">
        <div className="stats-hope-hero-top">
          <div className="stats-hope-hero-title">
            <Sparkles className="stats-hope-hero-mark" aria-hidden />
            <span className="stats-hope-hero-kicker">Hope</span>
          </div>
          {bonusHopeSlots ? (
            <span className="stats-hope-hero-badge">
              +{bonusHopeSlots} companion
            </span>
          ) : null}
        </div>
        <p className="stats-hope-hero-amount">
          {state.current}
          <span className="stats-hope-hero-max"> / {poolMax}</span>
        </p>
        <div className="stats-hope-vault-controls">
          <div className="stats-resource-drawer-field">
            <span className="stats-resource-drawer-field-label">Current</span>
            <CombatInlineStepper
              value={state.current}
              onChange={current =>
                onChange({
                  ...state,
                  current: Math.min(poolMax, Math.max(0, current)),
                })
              }
              min={0}
              max={poolMax}
              compact={compact}
            />
          </div>
          <div className="stats-resource-drawer-field">
            <span className="stats-resource-drawer-field-label">Max</span>
            <CombatInlineStepper
              value={state.max}
              onChange={max =>
                onChange({
                  ...state,
                  max: Math.max(0, Math.min(6, max)),
                  current: Math.min(state.current, max),
                })
              }
              min={0}
              max={6}
              compact={compact}
            />
          </div>
        </div>
      </div>

      {bonusHopeSlots > 0 ? (
        <CombatChip
          label="Companion hope"
          detail={companionHopeFilled ? 'filled' : 'empty'}
          tone="hope"
          active={companionHopeFilled}
          onClick={() =>
            onChange({
              ...state,
              companionHopeFilled: !companionHopeFilled,
            })
          }
        />
      ) : null}

      <StatsScarsPanel state={state} onChange={onChange} compact={compact} />
    </section>
  );
}

function StatsScarsPanel({
  state,
  onChange,
  compact,
}: {
  state: HopeWithScarsState;
  onChange: (state: HopeWithScarsState) => void;
  compact?: boolean;
}) {
  const totalSlots = 6 + (state.extraSlots ?? 0);
  const availableSlots = Array.from({ length: totalSlots }, (_, i) => i).filter(
    idx => !state.scars.some(s => s.hopeSlotIndex === idx)
  );

  const addScar = (description: string) => {
    if (availableSlots.length === 0 || !description.trim()) return;
    const hopeSlotIndex = availableSlots[availableSlots.length - 1];
    const newScar: Scar = {
      id: generateId(),
      description: description.trim(),
      hopeSlotIndex,
    };
    const newMax = Math.max(0, state.max - 1);
    onChange({
      ...state,
      max: newMax,
      current: Math.min(state.current, newMax),
      scars: [...state.scars, newScar],
    });
  };

  const removeScar = (scarId: string) => {
    onChange({
      ...state,
      max: Math.min(6, state.max + 1),
      scars: state.scars.filter(s => s.id !== scarId),
    });
  };

  return (
    <div className="stats-scars-panel">
      <div className="stats-scars-head">
        <span className="stats-scars-title">Scars ({state.scars.length})</span>
        <span className="stats-scars-hint">
          Cross out hope slots permanently
        </span>
      </div>
      {state.scars.length > 0 ? (
        <ul className="stats-scars-list">
          {state.scars.map(scar => (
            <li key={scar.id} className="stats-scar-row">
              <span className="stats-scar-copy">
                <span className="stats-scar-name">{scar.description}</span>
                <span className="stats-scar-meta">
                  Slot #{scar.hopeSlotIndex + 1}
                </span>
              </span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="stats-scar-remove"
                onClick={() => removeScar(scar.id)}
              >
                Remove
              </Button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="stats-scars-empty">
          No scars — gained when cheating death.
        </p>
      )}
      {availableSlots.length > 0 ? (
        <StatsScarAddForm onAdd={addScar} compact={compact} />
      ) : null}
    </div>
  );
}

function StatsScarAddForm({
  onAdd,
  compact,
}: {
  onAdd: (description: string) => void;
  compact?: boolean;
}) {
  const [description, setDescription] = useState('');
  return (
    <div className="stats-scar-add">
      <Input
        value={description}
        placeholder="Scar description…"
        className={cn('stats-scar-input', compact && 'h-8 text-sm')}
        onChange={e => setDescription(e.target.value)}
        onKeyDown={e => {
          if (e.key === 'Enter') {
            onAdd(description);
            setDescription('');
          }
        }}
      />
      <Button
        type="button"
        size="sm"
        variant="destructive"
        disabled={!description.trim()}
        onClick={() => {
          onAdd(description);
          setDescription('');
        }}
      >
        Add scar
      </Button>
    </div>
  );
}

export function StatsHopeHero({
  current,
  max,
  extraSlots,
  onCurrentChange,
  compact,
}: {
  current: number;
  max: number;
  extraSlots?: number;
  onCurrentChange: (value: number) => void;
  compact?: boolean;
}) {
  const poolMax = max + (extraSlots ?? 0);

  return (
    <section className="stats-hope-hero" aria-label="Hope pool">
      <div className="stats-hope-hero-top">
        <div className="stats-hope-hero-title">
          <Sparkles className="stats-hope-hero-mark" aria-hidden />
          <span className="stats-hope-hero-kicker">Hope pool</span>
        </div>
        {extraSlots ? (
          <span className="stats-hope-hero-badge">+{extraSlots} companion</span>
        ) : null}
      </div>
      <p className="stats-hope-hero-amount">
        {current}
        <span className="stats-hope-hero-max"> / {poolMax}</span>
      </p>
      <p className="stats-hope-hero-sub">Build max — spend at the table</p>
      <CombatInlineStepper
        value={current}
        onChange={onCurrentChange}
        min={0}
        max={poolMax}
        compact={compact}
        className="stats-hope-hero-stepper"
      />
    </section>
  );
}

export function StatsThresholdTiles({
  major,
  severe,
  massiveDamage,
  showMassiveDamage,
  onMajorChange,
  onSevereChange,
  onMassiveDamageChange,
  majorLocked,
  severeLocked,
  massiveLocked,
  compact,
}: {
  major: number;
  severe: number;
  massiveDamage: number;
  showMassiveDamage: boolean;
  onMajorChange: (value: number) => void;
  onSevereChange: (value: number) => void;
  onMassiveDamageChange: (value: number) => void;
  majorLocked?: boolean;
  severeLocked?: boolean;
  massiveLocked?: boolean;
  compact?: boolean;
}) {
  const columns = showMassiveDamage ? 3 : 2;

  return (
    <CombatTileGrid columns={columns as 2 | 3}>
      <CombatTile
        value={
          majorLocked ? (
            major
          ) : (
            <CombatInlineStepper
              value={major}
              onChange={onMajorChange}
              min={1}
              compact={compact}
            />
          )
        }
        label="Major"
        tone="neutral"
        active={!majorLocked}
      />
      <CombatTile
        value={
          severeLocked ? (
            severe
          ) : (
            <CombatInlineStepper
              value={severe}
              onChange={onSevereChange}
              min={1}
              compact={compact}
            />
          )
        }
        label="Severe"
        tone="neutral"
        active={!severeLocked}
      />
      {showMassiveDamage ? (
        <CombatTile
          value={
            massiveLocked ? (
              massiveDamage
            ) : (
              <CombatInlineStepper
                value={massiveDamage}
                onChange={onMassiveDamageChange}
                min={1}
                compact={compact}
              />
            )
          }
          label="Massive"
          tone="neutral"
          active={!massiveLocked}
        />
      ) : null}
    </CombatTileGrid>
  );
}

export function StatsStudioBody({
  subsection,
  surface,
  children,
  trailing,
}: {
  subsection: keyof typeof STATS_STUDIO_META;
  surface?: RestStudioSurface;
  children: ReactNode;
  trailing?: ReactNode;
}) {
  const layoutTier = useStudioPanelLayout(surface);
  const { compact, sliver } = useStudioDensity(layoutTier);

  return (
    <div className="stats-studio-body">
      <StatsStudioHeader
        subsection={subsection}
        minimal={compact || sliver}
        flow={surface === 'flow'}
        trailing={trailing}
      />
      <div className="stats-studio-content">{children}</div>
    </div>
  );
}

export function StatsHeritageStripe({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: string;
}) {
  return (
    <div className="stats-heritage-row">
      <span
        className={cn('stats-heritage-stripe', `stats-heritage-stripe-${tone}`)}
        aria-hidden
      />
      <div className="stats-heritage-row-body">
        <span className="stats-heritage-row-label">{label}</span>
        <span className="stats-heritage-row-value">{value || '—'}</span>
      </div>
    </div>
  );
}

export function StatsIdentityKicker({
  icon: Icon,
  label,
}: {
  icon: LucideIcon;
  label: string;
}) {
  return (
    <div className="stats-identity-kicker">
      <Icon className="size-3.5 shrink-0 opacity-70" aria-hidden />
      <span>{label}</span>
    </div>
  );
}

export { CombatChip, Heart, HeartCrack, Shield };
