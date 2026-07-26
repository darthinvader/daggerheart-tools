import {
  BookOpen,
  Gauge,
  GraduationCap,
  Heart,
  Sparkles,
  Swords,
  Target,
  Users,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { type ReactNode } from 'react';

import {
  CombatInlineStepper,
  CombatTile,
  CombatTileGrid,
} from '@/components/character-sheet/sections/combat-panel-ui';
import type { RestStudioSurface } from '@/components/rest/rest-studio-context';
import {
  useStudioDensity,
  useStudioPanelLayout,
} from '@/components/shared/studio-panel-shell';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { SmartTooltip } from '@/components/ui/smart-tooltip';
import { cn } from '@/lib/utils';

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

function StatsStudioHeader({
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
