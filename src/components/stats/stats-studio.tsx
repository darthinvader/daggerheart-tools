import { type ReactNode, useCallback, useMemo } from 'react';

import { RuleDeviationBanner } from '@/components/character-sheet/rule-deviation-banner';
import {
  BuildCoreScoresEditor,
  BuildExperiencesEditor,
  BuildTraitsEditor,
} from '@/components/character-sheet/sections/build-combat-editors';
import { CombatDamageFlow } from '@/components/character-sheet/sections/combat-damage-flow';
import { CombatChip } from '@/components/character-sheet/sections/combat-panel-ui';
import type { TabProps } from '@/components/demo/demo-types';
import type { AutoCalculateContext } from '@/components/resources/resources-display';
import type { RestStudioSurface } from '@/components/rest/rest-studio-context';
import {
  StudioPanelRoot,
  StudioPanelShell,
  useStudioDensity,
  useStudioPanelLayout,
} from '@/components/shared/studio-panel-shell';
import { useThresholdsEditorState } from '@/components/thresholds-editor/use-thresholds-editor-state';
import { detectNonStandardTraitDistribution } from '@/lib/character-sheet/rule-deviations';
import {
  applySrdStartingTraits,
  matchesSrdStartingTraits,
} from '@/lib/character-sheet/srd-starting-traits';

import { BuildVitalsPanel } from './build-vitals-panel';
import {
  useStatsClassPanel,
  useStatsSubclassPanel,
} from './stats-class-heritage';
import {
  useStatsAncestryPicker,
  useStatsCommunityPicker,
} from './stats-heritage-parts';
import { StatsStudioBody, StatsThresholdTiles } from './stats-studio-parts';

export type StatsStudioPanelSubsection =
  | 'ancestry'
  | 'community'
  | 'class'
  | 'subclass'
  | 'vitals'
  | 'traits'
  | 'thresholds'
  | 'core'
  | 'experiences';

export const useStatsStudioPanelLayout = useStudioPanelLayout;
export const useStatsStudioDensity = useStudioDensity;
export const StatsStudioPanelRoot = StudioPanelRoot;

export function StatsStudioPanelShell({
  subsection,
  surface,
  scrollClassName,
  className,
  children,
}: {
  subsection: StatsStudioPanelSubsection;
  surface?: RestStudioSurface;
  scrollClassName?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <StudioPanelShell
      namespace="stats"
      subsection={subsection}
      surface={surface}
      scrollClassName={scrollClassName}
      className={className}
      dataTierAttr="data-stats-tier"
    >
      {children}
    </StudioPanelShell>
  );
}

type StatsPanelProps = Pick<TabProps, 'state' | 'handlers'> & {
  surface?: RestStudioSurface;
};

function detectVitalOverMax(state: TabProps['state']) {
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

type HeritagePanelHook = (args: Pick<TabProps, 'state' | 'handlers'>) => {
  editing: boolean;
  body: ReactNode;
};

function HeritageStatsStudioBody({
  subsection,
  surface,
  state,
  handlers,
  usePanel,
}: {
  subsection: 'ancestry' | 'community' | 'class' | 'subclass';
  surface?: RestStudioSurface;
  state: TabProps['state'];
  handlers: TabProps['handlers'];
  usePanel: HeritagePanelHook;
}) {
  const panel = usePanel({ state, handlers });
  if (panel.editing) {
    return <div className="stats-heritage-subsection">{panel.body}</div>;
  }
  return (
    <StatsStudioBody subsection={subsection} surface={surface}>
      {panel.body}
    </StatsStudioBody>
  );
}

function StatsAncestryStudioBody(props: StatsPanelProps) {
  return (
    <HeritageStatsStudioBody
      {...props}
      subsection="ancestry"
      usePanel={useStatsAncestryPicker}
    />
  );
}

function StatsCommunityStudioBody(props: StatsPanelProps) {
  return (
    <HeritageStatsStudioBody
      {...props}
      subsection="community"
      usePanel={useStatsCommunityPicker}
    />
  );
}

function StatsClassStudioBody(props: StatsPanelProps) {
  return (
    <HeritageStatsStudioBody
      {...props}
      subsection="class"
      usePanel={useStatsClassPanel}
    />
  );
}

function StatsSubclassStudioBody(props: StatsPanelProps) {
  return (
    <HeritageStatsStudioBody
      {...props}
      subsection="subclass"
      usePanel={useStatsSubclassPanel}
    />
  );
}

function StatsVitalsStudioBody({
  state,
  handlers,
  surface,
  autoContext,
  bonusHopeSlots,
}: StatsPanelProps & {
  autoContext?: AutoCalculateContext;
  bonusHopeSlots: number;
}) {
  const vitalDeviations = useMemo(() => detectVitalOverMax(state), [state]);

  return (
    <StatsStudioBody subsection="vitals" surface={surface}>
      <RuleDeviationBanner deviations={vitalDeviations} className="mb-2" />
      <BuildVitalsPanel
        state={state}
        handlers={handlers}
        autoContext={autoContext}
        bonusHopeSlots={bonusHopeSlots}
      />
    </StatsStudioBody>
  );
}

function StatsThresholdsStudioBody({
  state,
  handlers,
  surface,
  baseHp,
}: StatsPanelProps & { baseHp: number }) {
  const layoutTier = useStatsStudioPanelLayout(surface);
  const { compact, sliver } = useStatsStudioDensity(layoutTier);
  const thresholds = state.thresholds;

  const patchValues = (values: Partial<typeof thresholds.values>) =>
    handlers.setThresholds({
      ...thresholds,
      values: { ...thresholds.values, ...values },
    });

  const {
    effectiveMajor,
    effectiveSevere,
    effectiveMassiveDamage,
    autoCalculate: isAutoCalculate,
    autoCalculateMassiveDamage: isAutoCalculateMassiveDamage,
    showMassiveDamage: isShowMassiveDamage,
    handleAutoToggle,
    handleShowMassiveDamageToggle,
    handleAutoMassiveDamageToggle,
  } = useThresholdsEditorState(
    {
      major: thresholds.values.major,
      severe: thresholds.values.severe,
      massiveDamage: thresholds.values.critical,
      autoCalculate: thresholds.auto,
      autoCalculateMassiveDamage: thresholds.autoMajor,
      showMassiveDamage: thresholds.enableCritical,
      baseHp,
    },
    {
      onMajorChange: major => patchValues({ major }),
      onSevereChange: severe => patchValues({ severe }),
      onMassiveDamageChange: critical => patchValues({ critical }),
      onAutoCalculateChange: auto =>
        handlers.setThresholds({ ...thresholds, auto }),
      onAutoCalculateMassiveDamageChange: autoMajor =>
        handlers.setThresholds({ ...thresholds, autoMajor }),
      onShowMassiveDamageChange: enableCritical =>
        handlers.setThresholds({ ...thresholds, enableCritical }),
    }
  );

  return (
    <StatsStudioBody
      subsection="thresholds"
      surface={surface}
      trailing={
        <div className="stats-studio-header-trailing">
          <CombatChip
            label="Auto"
            detail={`${effectiveMajor} / ${effectiveSevere}`}
            tone="neutral"
            active={isAutoCalculate}
            onClick={() => handleAutoToggle(!isAutoCalculate)}
          />
          <CombatChip
            label="Massive"
            detail={isShowMassiveDamage ? 'on' : 'off'}
            tone="neutral"
            active={isShowMassiveDamage}
            optional={!isShowMassiveDamage}
            onClick={() => handleShowMassiveDamageToggle(!isShowMassiveDamage)}
          />
          {isShowMassiveDamage ? (
            <CombatChip
              label="Auto massive"
              detail={String(effectiveMassiveDamage)}
              tone="neutral"
              active={isAutoCalculateMassiveDamage}
              onClick={() =>
                handleAutoMassiveDamageToggle(!isAutoCalculateMassiveDamage)
              }
            />
          ) : null}
        </div>
      }
    >
      <div className="stats-thresholds-stack">
        <StatsThresholdTiles
          major={effectiveMajor}
          severe={effectiveSevere}
          massiveDamage={effectiveMassiveDamage}
          showMassiveDamage={isShowMassiveDamage}
          onMajorChange={major => patchValues({ major })}
          onSevereChange={severe => patchValues({ severe })}
          onMassiveDamageChange={critical => patchValues({ critical })}
          majorLocked={isAutoCalculate}
          severeLocked={isAutoCalculate}
          massiveLocked={isAutoCalculateMassiveDamage}
          compact={compact || sliver}
        />
        <CombatDamageFlow
          className="stats-thresholds-flow min-h-0 shrink"
          major={effectiveMajor}
          severe={effectiveSevere}
          massiveValue={effectiveMassiveDamage}
          showMassive={isShowMassiveDamage}
        />
      </div>
    </StatsStudioBody>
  );
}

function StatsTraitsStudioBody({ state, handlers, surface }: StatsPanelProps) {
  const layoutTier = useStatsStudioPanelLayout(surface);
  const { compact } = useStatsStudioDensity(layoutTier);
  const traitDeviations = useMemo(
    () =>
      detectNonStandardTraitDistribution(
        Object.values(state.traits),
        state.progression.currentLevel
      ),
    [state.traits, state.progression.currentLevel]
  );

  const applySrd = useCallback(() => {
    handlers.setTraits(applySrdStartingTraits(state.traits));
  }, [handlers, state.traits]);

  const srdActive = matchesSrdStartingTraits(state.traits);
  const showTraitToolbar = state.progression.currentLevel <= 1;

  return (
    <StatsStudioBody
      subsection="traits"
      surface={surface}
      trailing={
        showTraitToolbar ? (
          <div className="stats-studio-header-trailing">
            <CombatChip
              label="Reset SRD"
              detail="+2/+1/+1/0/0/−1"
              tone="trait"
              onClick={applySrd}
            />
            <CombatChip
              label="Auto"
              detail={srdActive ? 'SRD spread' : 'custom'}
              tone="trait"
              active={srdActive}
              onClick={applySrd}
            />
          </div>
        ) : undefined
      }
    >
      <RuleDeviationBanner deviations={traitDeviations} className="mb-2" />
      <BuildTraitsEditor
        traits={state.traits}
        onChange={handlers.setTraits}
        level={state.progression.currentLevel}
        compact={compact}
        bare
        hideToolbar
      />
    </StatsStudioBody>
  );
}

function StatsCoreStudioBody({
  state,
  handlers,
  surface,
  autoContext,
}: StatsPanelProps & {
  autoContext?: Parameters<typeof BuildCoreScoresEditor>[0]['autoContext'];
}) {
  const layoutTier = useStatsStudioPanelLayout(surface);
  const { compact } = useStatsStudioDensity(layoutTier);

  return (
    <StatsStudioBody subsection="core" surface={surface}>
      <BuildCoreScoresEditor
        scores={state.coreScores}
        onChange={handlers.setCoreScores}
        autoContext={autoContext}
        compact={compact}
        bare
      />
    </StatsStudioBody>
  );
}

function StatsExperiencesStudioBody({
  state,
  handlers,
  surface,
}: StatsPanelProps) {
  return (
    <StatsStudioBody subsection="experiences" surface={surface}>
      <BuildExperiencesEditor
        experiences={state.experiences}
        onChange={handlers.setExperiences}
        bare
      />
    </StatsStudioBody>
  );
}

function makePanel(
  subsection: StatsStudioPanelSubsection,
  Body: (props: StatsPanelProps) => ReactNode,
  scrollClass: string
) {
  return function StatsPanel(props: StatsPanelProps) {
    return (
      <StatsStudioPanelRoot surface={props.surface}>
        <StatsStudioPanelShell
          subsection={subsection}
          surface={props.surface}
          scrollClassName={scrollClass}
        >
          <Body {...props} />
        </StatsStudioPanelShell>
      </StatsStudioPanelRoot>
    );
  };
}

export interface StatsVitalsPanelProps extends StatsPanelProps {
  autoContext?: AutoCalculateContext;
  bonusHopeSlots?: number;
}

export const StatsAncestryPanel = makePanel(
  'ancestry',
  StatsAncestryStudioBody,
  'stats-ancestry-scroll'
);
export const StatsCommunityPanel = makePanel(
  'community',
  StatsCommunityStudioBody,
  'stats-community-scroll'
);
export const StatsClassPanel = makePanel(
  'class',
  StatsClassStudioBody,
  'stats-class-scroll'
);
export const StatsSubclassPanel = makePanel(
  'subclass',
  StatsSubclassStudioBody,
  'stats-subclass-scroll'
);
export const StatsTraitsPanel = makePanel(
  'traits',
  StatsTraitsStudioBody,
  'stats-traits-scroll'
);
export const StatsExperiencesPanel = makePanel(
  'experiences',
  StatsExperiencesStudioBody,
  'stats-experiences-scroll'
);

export function StatsVitalsPanel({
  autoContext,
  bonusHopeSlots = 0,
  ...props
}: StatsVitalsPanelProps) {
  return (
    <StatsStudioPanelRoot surface={props.surface}>
      <StatsStudioPanelShell
        subsection="vitals"
        surface={props.surface}
        scrollClassName="stats-vitals-scroll"
      >
        <StatsVitalsStudioBody
          {...props}
          autoContext={autoContext}
          bonusHopeSlots={bonusHopeSlots}
        />
      </StatsStudioPanelShell>
    </StatsStudioPanelRoot>
  );
}

export function StatsThresholdsPanelWithHp(
  props: StatsPanelProps & { baseHp: number }
) {
  const { baseHp, ...rest } = props;
  return (
    <StatsStudioPanelRoot surface={rest.surface}>
      <StatsStudioPanelShell
        subsection="thresholds"
        surface={rest.surface}
        scrollClassName="stats-thresholds-scroll"
      >
        <StatsThresholdsStudioBody {...rest} baseHp={baseHp} />
      </StatsStudioPanelShell>
    </StatsStudioPanelRoot>
  );
}

export function StatsCorePanelWithContext(
  props: StatsPanelProps & {
    autoContext?: Parameters<typeof BuildCoreScoresEditor>[0]['autoContext'];
  }
) {
  const { autoContext, ...rest } = props;
  return (
    <StatsStudioPanelRoot surface={rest.surface}>
      <StatsStudioPanelShell
        subsection="core"
        surface={rest.surface}
        scrollClassName="stats-core-scroll"
      >
        <StatsCoreStudioBody {...rest} autoContext={autoContext} />
      </StatsStudioPanelShell>
    </StatsStudioPanelRoot>
  );
}
