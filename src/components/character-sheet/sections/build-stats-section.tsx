import { type ReactNode, useMemo } from 'react';

import type { TabProps } from '@/components/demo/demo-types';
import { ExperiencesEditor } from '@/components/experiences/experiences-display';
import { ResourcesEditor } from '@/components/resources/resources-editor';
import { HopeEditor } from '@/components/scars/hope-editor';
import { ThresholdsEditor } from '@/components/thresholds-editor/thresholds-editor';
import { TraitsEditor } from '@/components/traits/traits-display';
import { useCompactSheet } from '@/hooks/use-compact-sheet';
import { detectNonStandardTraitDistribution } from '@/lib/character-sheet/rule-deviations';
import { BUILD_STATS_ZONES } from '@/lib/character-sheet/section-zones';

import { RuleDeviationBanner } from '../rule-deviation-banner';
import {
  SheetFlowRail,
  SheetFlowSurface,
  SheetFlowZone,
  SheetFlowZones,
} from '../section-layout';
import { useAutoUpdateScores } from '../use-auto-update-scores';
import { BuildCoreScoresZone } from './build-core-scores-zone';
import { HeritageClassSection } from './heritage-class-section';
import { IdentityStorySection } from './identity-story-section';
import { usePlayModifiers, usePlayScoreContexts } from './play-utils';

const BUILD_STATS_RAIL = [
  { id: BUILD_STATS_ZONES.heritage, label: 'Heritage' },
  { id: BUILD_STATS_ZONES.vitals, label: 'Vitals' },
  { id: BUILD_STATS_ZONES.traits, label: 'Traits' },
  { id: BUILD_STATS_ZONES.thresholds, label: 'Thresholds' },
  { id: BUILD_STATS_ZONES.experiences, label: 'Experiences' },
  { id: BUILD_STATS_ZONES.core, label: 'Core' },
  { id: BUILD_STATS_ZONES.identity, label: 'Identity' },
] as const;

function detectVitalOverMax(
  state: TabProps['state']
): { id: string; message: string; severity: 'warning' }[] {
  const deviations: { id: string; message: string; severity: 'warning' }[] = [];
  const { resources, hopeWithScars } = state;
  if (resources.hp.current > resources.hp.max) {
    deviations.push({
      id: 'hp-over-max',
      message:
        'Current HP exceeds maximum — allowed for homebrew, but unusual.',
      severity: 'warning',
    });
  }
  if (resources.stress.current > resources.stress.max) {
    deviations.push({
      id: 'stress-over-max',
      message: 'Current Stress exceeds maximum.',
      severity: 'warning',
    });
  }
  if (
    hopeWithScars.current >
    hopeWithScars.max + (hopeWithScars.extraSlots ?? 0)
  ) {
    deviations.push({
      id: 'hope-over-max',
      message: 'Current Hope exceeds maximum pool.',
      severity: 'warning',
    });
  }
  return deviations;
}

function StatsPanel({
  label,
  children,
  className,
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`sheet-section-stats-panel ${className ?? ''}`}>
      <p className="sheet-section-stats-panel-label">{label}</p>
      {children}
    </div>
  );
}

/** Build: heritage, vitals, traits, thresholds, experiences, core, and identity. */
export function BuildStatsSection({
  state,
  handlers,
  isHydrated = true,
}: TabProps) {
  const isCompact = useCompactSheet();
  const { beastformModifiers } = usePlayModifiers(state);
  const {
    classStats,
    armorStats,
    coreScoresAutoContext,
    combinedFeatureModifiers,
    thresholdsAutoContext,
  } = usePlayScoreContexts(state);

  const resourcesAutoContext = useMemo(
    () => ({
      classHp: classStats.hp,
      classEvasion: classStats.evasion,
      classTier: state.progression.currentLevel,
      armorScore: armorStats.score,
      armorEvasionModifier: armorStats.evasionMod,
      armorThresholdsMajor: armorStats.major,
      armorThresholdsSevere: armorStats.severe,
      level: state.progression.currentLevel,
    }),
    [classStats, armorStats, state.progression.currentLevel]
  );

  const vitalDeviations = useMemo(() => detectVitalOverMax(state), [state]);
  const traitDeviations = useMemo(
    () =>
      detectNonStandardTraitDistribution(
        Object.values(state.traits),
        state.progression.currentLevel
      ),
    [state.traits, state.progression.currentLevel]
  );
  const bonusHopeSlots = state.companion?.training.lightInTheDark ? 1 : 0;

  const autoEvasion = useMemo(
    () =>
      classStats.evasion +
      armorStats.evasionMod +
      combinedFeatureModifiers.evasion +
      beastformModifiers.evasion,
    [
      classStats.evasion,
      armorStats.evasionMod,
      combinedFeatureModifiers.evasion,
      beastformModifiers.evasion,
    ]
  );

  const autoThresholdsMajor = useMemo(
    () =>
      thresholdsAutoContext.armorThresholdsMajor +
      Math.max(0, thresholdsAutoContext.level) +
      thresholdsAutoContext.equipmentMajorModifier +
      thresholdsAutoContext.bonusMajorModifier,
    [thresholdsAutoContext]
  );

  const autoThresholdsSevere = useMemo(
    () =>
      thresholdsAutoContext.armorThresholdsSevere +
      Math.max(0, thresholdsAutoContext.level) +
      thresholdsAutoContext.equipmentSevereModifier +
      thresholdsAutoContext.bonusSevereModifier,
    [thresholdsAutoContext]
  );

  useAutoUpdateScores({
    isHydrated,
    autoEvasion,
    autoThresholdsMajor,
    autoThresholdsSevere,
    state,
    handlers,
  });

  const vitalsBlock = (
    <>
      <RuleDeviationBanner deviations={vitalDeviations} className="mb-2" />
      <ResourcesEditor
        resources={state.resources}
        onChange={handlers.setResources}
        autoContext={resourcesAutoContext}
      />
      <HopeEditor
        state={state.hopeWithScars}
        onChange={handlers.setHopeWithScars}
        bonusHopeSlots={bonusHopeSlots}
      />
    </>
  );

  const traitsBlock = (
    <>
      <RuleDeviationBanner deviations={traitDeviations} className="mb-2" />
      <TraitsEditor traits={state.traits} onChange={handlers.setTraits} />
    </>
  );

  const thresholdsBlock = (
    <ThresholdsEditor
      major={state.thresholds.values.major}
      severe={state.thresholds.values.severe}
      massiveDamage={state.thresholds.values.critical}
      autoCalculate={state.thresholds.auto}
      autoCalculateMassiveDamage={state.thresholds.autoMajor}
      showMassiveDamage={state.thresholds.enableCritical}
      baseHp={classStats.hp}
      onMajorChange={major =>
        handlers.setThresholds({
          ...state.thresholds,
          values: { ...state.thresholds.values, major },
        })
      }
      onSevereChange={severe =>
        handlers.setThresholds({
          ...state.thresholds,
          values: { ...state.thresholds.values, severe },
        })
      }
      onMassiveDamageChange={critical =>
        handlers.setThresholds({
          ...state.thresholds,
          values: { ...state.thresholds.values, critical },
        })
      }
      onAutoCalculateChange={auto =>
        handlers.setThresholds({ ...state.thresholds, auto })
      }
      onAutoCalculateMassiveDamageChange={autoMajor =>
        handlers.setThresholds({ ...state.thresholds, autoMajor })
      }
      onShowMassiveDamageChange={enableCritical =>
        handlers.setThresholds({ ...state.thresholds, enableCritical })
      }
    />
  );

  if (isCompact) {
    return (
      <SheetFlowSurface>
        <SheetFlowRail items={[...BUILD_STATS_RAIL]} />
        <SheetFlowZones>
          <SheetFlowZone
            id={BUILD_STATS_ZONES.heritage}
            title="Heritage & class"
            hint="Ancestry, community, class, and subclass"
            variant="lite"
            defaultOpen
          >
            <HeritageClassSection state={state} handlers={handlers} />
          </SheetFlowZone>
          <SheetFlowZone
            id={BUILD_STATS_ZONES.vitals}
            title="Vitals"
            hint="Maximum HP, stress, hope, and armor"
            variant="lite"
          >
            {vitalsBlock}
          </SheetFlowZone>
          <SheetFlowZone
            id={BUILD_STATS_ZONES.traits}
            title="Traits"
            hint="Trait scores and marked state"
            variant="lite"
          >
            {traitsBlock}
          </SheetFlowZone>
          <SheetFlowZone
            id={BUILD_STATS_ZONES.thresholds}
            title="Thresholds"
            hint="Major, severe, and optional critical damage"
            variant="lite"
          >
            {thresholdsBlock}
          </SheetFlowZone>
          <SheetFlowZone
            id={BUILD_STATS_ZONES.experiences}
            title="Experiences"
            hint="Named bonuses for rolls"
            variant="lite"
          >
            <ExperiencesEditor
              experiences={state.experiences}
              onChange={handlers.setExperiences}
            />
          </SheetFlowZone>
          <SheetFlowZone
            id={BUILD_STATS_ZONES.core}
            title="Core scores"
            hint="Evasion and proficiency"
            variant="lite"
          >
            <BuildCoreScoresZone
              scores={state.coreScores}
              onChange={handlers.setCoreScores}
              autoContext={coreScoresAutoContext}
            />
          </SheetFlowZone>
          <SheetFlowZone
            id={BUILD_STATS_ZONES.identity}
            title="Identity & story"
            hint="Name, portrait, background, and connections"
            variant="lite"
          >
            <IdentityStorySection state={state} handlers={handlers} />
          </SheetFlowZone>
        </SheetFlowZones>
      </SheetFlowSurface>
    );
  }

  return (
    <div className="sheet-section sheet-section-stats">
      <div className="sheet-section-stats-heritage">
        <HeritageClassSection state={state} handlers={handlers} />
      </div>
      <div className="sheet-section-stats-dashboard">
        <StatsPanel label="Vitals" className="sheet-section-stats-vitals">
          {vitalsBlock}
        </StatsPanel>
        <StatsPanel label="Traits" className="sheet-section-stats-traits">
          {traitsBlock}
        </StatsPanel>
        <StatsPanel
          label="Thresholds"
          className="sheet-section-stats-thresholds"
        >
          {thresholdsBlock}
        </StatsPanel>
        <StatsPanel label="Core scores" className="sheet-section-stats-core">
          <BuildCoreScoresZone
            scores={state.coreScores}
            onChange={handlers.setCoreScores}
            autoContext={coreScoresAutoContext}
          />
        </StatsPanel>
        <StatsPanel
          label="Experiences"
          className="sheet-section-stats-experiences"
        >
          <ExperiencesEditor
            experiences={state.experiences}
            onChange={handlers.setExperiences}
          />
        </StatsPanel>
        <StatsPanel label="Identity" className="sheet-section-stats-identity">
          <IdentityStorySection state={state} handlers={handlers} />
        </StatsPanel>
      </div>
    </div>
  );
}
