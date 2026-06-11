import { useMemo } from 'react';

import type { TabProps } from '@/components/demo/demo-types';
import { ExperiencesEditor } from '@/components/experiences/experiences-display';
import { ResourcesEditor } from '@/components/resources/resources-editor';
import { HopeEditor } from '@/components/scars/hope-editor';
import { ThresholdsEditor } from '@/components/thresholds-editor/thresholds-editor';
import { TraitsEditor } from '@/components/traits/traits-display';
import { detectNonStandardTraitDistribution } from '@/lib/character-sheet/rule-deviations';
import { BUILD_STATS_ZONES } from '@/lib/character-sheet/section-zones';

import { RuleDeviationBanner } from '../rule-deviation-banner';
import {
  SheetFlowRail,
  SheetFlowSurface,
  SheetFlowZone,
  SheetFlowZones,
} from '../section-layout';
import { BuildCoreScoresZone } from './build-core-scores-zone';
import { CombatPanel } from './combat-panel-ui';
import { HeritageClassSection } from './heritage-class-section';
import { IdentityStorySection } from './identity-story-section';
import { usePlayScoreContexts } from './play-utils';
import { SheetSectionGridShell } from './sheet-section-grid-shell';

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

/** Build: heritage, vitals, traits, thresholds, experiences, core, and identity. */
export function BuildStatsSection({ state, handlers }: TabProps) {
  const {
    classStats,
    armorStats,
    coreScoresAutoContext,
    combinedFeatureModifiers,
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
      equipmentFeatureModifiers: {
        evasion: combinedFeatureModifiers.evasion,
        proficiency: combinedFeatureModifiers.proficiency,
        armorScore: combinedFeatureModifiers.armorScore,
        majorThreshold: combinedFeatureModifiers.majorThreshold,
        severeThreshold: combinedFeatureModifiers.severeThreshold,
      },
    }),
    [
      classStats,
      armorStats,
      state.progression.currentLevel,
      combinedFeatureModifiers,
    ]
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

  const vitalsBlock = (
    <CombatPanel className="sheet-panel-vitals">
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
    </CombatPanel>
  );

  const traitsBlock = (
    <>
      <RuleDeviationBanner deviations={traitDeviations} className="mb-2" />
      <TraitsEditor traits={state.traits} onChange={handlers.setTraits} />
    </>
  );

  const thresholdsBlock = (
    <CombatPanel>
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
    </CombatPanel>
  );

  const panels = useMemo(
    () => ({
      heritage: (
        <CombatPanel>
          <HeritageClassSection state={state} handlers={handlers} />
        </CombatPanel>
      ),
      vitals: vitalsBlock,
      traits: traitsBlock,
      thresholds: thresholdsBlock,
      core: (
        <BuildCoreScoresZone
          scores={state.coreScores}
          onChange={handlers.setCoreScores}
          autoContext={coreScoresAutoContext}
        />
      ),
      experiences: (
        <ExperiencesEditor
          experiences={state.experiences}
          onChange={handlers.setExperiences}
        />
      ),
      identity: (
        <CombatPanel>
          <IdentityStorySection state={state} handlers={handlers} />
        </CombatPanel>
      ),
    }),
    [
      state,
      handlers,
      vitalsBlock,
      traitsBlock,
      thresholdsBlock,
      coreScoresAutoContext,
    ]
  );

  const mobile = (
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

  return (
    <SheetSectionGridShell
      sectionId="build-stats"
      state={state}
      handlers={handlers}
      panels={panels}
      mobile={mobile}
    />
  );
}
