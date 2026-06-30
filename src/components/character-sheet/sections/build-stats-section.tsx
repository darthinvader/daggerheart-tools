import { useMemo } from 'react';

import type { TabProps } from '@/components/character-sheet/types';
import {
  StatsCorePanelWithContext,
  StatsExperiencesPanel,
  StatsThresholdsPanelWithHp,
  StatsTraitsPanel,
  StatsVitalsPanel,
} from '@/components/stats/stats-studio';
import { getSectionGridConfig } from '@/lib/character-sheet/section-grid';
import { BUILD_STATS_ZONES } from '@/lib/character-sheet/section-zones';

import {
  SheetFlowRail,
  SheetFlowSurface,
  SheetFlowZone,
  SheetFlowZones,
} from '../sheet-flow-layout';
import { CombatPanel } from './combat-panel-ui';
import { usePlayScoreContexts } from './play-utils';
import { SheetSectionGridShell } from './sheet-section-grid-shell';

const BUILD_STATS_GRID = getSectionGridConfig('build-stats');

const BUILD_STATS_RAIL = [
  { id: BUILD_STATS_ZONES.vitals, label: BUILD_STATS_GRID.labels.vitals },
  { id: BUILD_STATS_ZONES.traits, label: BUILD_STATS_GRID.labels.traits },
  {
    id: BUILD_STATS_ZONES.thresholds,
    label: BUILD_STATS_GRID.labels.thresholds,
  },
  {
    id: BUILD_STATS_ZONES.experiences,
    label: BUILD_STATS_GRID.labels.experiences,
  },
  { id: BUILD_STATS_ZONES.core, label: BUILD_STATS_GRID.labels.core },
] as const;

/** Build: vitals, traits, thresholds, experiences, and core scores. */
export function BuildStatsSection(props: TabProps) {
  const { state, handlers } = props;
  const {
    classStats,
    armorStats,
    coreScoresAutoContext,
    combinedFeatureModifiers,
  } = usePlayScoreContexts(state);

  const vitalsAutoContext = useMemo(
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

  const bonusHopeSlots = state.companion?.training.lightInTheDark ? 1 : 0;

  const panelProps = useMemo(
    () => ({
      state,
      handlers,
      surface: 'grid' as const,
    }),
    [state, handlers]
  );

  const panels = useMemo(
    () => ({
      vitals: (
        <CombatPanel className="stats-vitals-panel">
          <StatsVitalsPanel
            {...panelProps}
            autoContext={vitalsAutoContext}
            bonusHopeSlots={bonusHopeSlots}
          />
        </CombatPanel>
      ),
      traits: (
        <CombatPanel className="stats-traits-panel">
          <StatsTraitsPanel {...panelProps} />
        </CombatPanel>
      ),
      thresholds: (
        <CombatPanel className="stats-thresholds-panel">
          <StatsThresholdsPanelWithHp {...panelProps} baseHp={classStats.hp} />
        </CombatPanel>
      ),
      core: (
        <CombatPanel className="stats-core-panel">
          <StatsCorePanelWithContext
            {...panelProps}
            autoContext={coreScoresAutoContext}
          />
        </CombatPanel>
      ),
      experiences: (
        <CombatPanel className="stats-experiences-panel">
          <StatsExperiencesPanel {...panelProps} />
        </CombatPanel>
      ),
    }),
    [
      panelProps,
      vitalsAutoContext,
      bonusHopeSlots,
      classStats.hp,
      coreScoresAutoContext,
    ]
  );

  const mobile = (
    <SheetFlowSurface className="sheet-flow-surface-build">
      <SheetFlowRail items={[...BUILD_STATS_RAIL]} />
      <SheetFlowZones>
        <SheetFlowZone
          id={BUILD_STATS_ZONES.vitals}
          title={BUILD_STATS_GRID.labels.vitals}
          hint={BUILD_STATS_GRID.hints.vitals}
          variant="lite"
          defaultOpen
        >
          <StatsVitalsPanel
            {...props}
            surface="flow"
            autoContext={vitalsAutoContext}
            bonusHopeSlots={bonusHopeSlots}
          />
        </SheetFlowZone>
        <SheetFlowZone
          id={BUILD_STATS_ZONES.traits}
          title={BUILD_STATS_GRID.labels.traits}
          hint={BUILD_STATS_GRID.hints.traits}
          variant="lite"
        >
          <StatsTraitsPanel {...props} surface="flow" />
        </SheetFlowZone>
        <SheetFlowZone
          id={BUILD_STATS_ZONES.thresholds}
          title={BUILD_STATS_GRID.labels.thresholds}
          hint={BUILD_STATS_GRID.hints.thresholds}
          variant="lite"
        >
          <StatsThresholdsPanelWithHp
            {...props}
            surface="flow"
            baseHp={classStats.hp}
          />
        </SheetFlowZone>
        <SheetFlowZone
          id={BUILD_STATS_ZONES.experiences}
          title={BUILD_STATS_GRID.labels.experiences}
          hint={BUILD_STATS_GRID.hints.experiences}
          variant="lite"
        >
          <StatsExperiencesPanel {...props} surface="flow" />
        </SheetFlowZone>
        <SheetFlowZone
          id={BUILD_STATS_ZONES.core}
          title={BUILD_STATS_GRID.labels.core}
          hint={BUILD_STATS_GRID.hints.core}
          variant="lite"
        >
          <StatsCorePanelWithContext
            {...props}
            surface="flow"
            autoContext={coreScoresAutoContext}
          />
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
