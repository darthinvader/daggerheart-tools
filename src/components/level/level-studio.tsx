import type { LevelUpSectionContext } from '@/components/character-sheet/character-section-renderer';
import type { TabProps } from '@/components/character-sheet/types';
import { LevelHistoryDisplay } from '@/components/level-history/level-history-display';
import { LevelUpInline } from '@/components/level-up/level-up-modal';
import type { RestStudioSurface } from '@/components/rest/rest-studio-context';
import { SheetSectionGuard } from '@/components/shared/sheet-section-guard';
import {
  StudioPanelRoot,
  StudioPanelShell,
} from '@/components/shared/studio-panel-shell';
import { getTierForLevel } from '@/lib/schemas/core';

import { InlineLevelPicker, LevelStudioBody } from './level-studio-parts';

type LevelPanelProps = Pick<TabProps, 'state' | 'handlers'> & {
  surface?: RestStudioSurface;
  levelUp?: LevelUpSectionContext;
};

function LevelOverviewBody({
  state,
  handlers,
  surface,
  levelUp,
}: LevelPanelProps) {
  const { progression } = state;

  if (levelUp?.isOpen) {
    return (
      <StudioPanelShell
        namespace="level"
        subsection="overview"
        surface={surface}
        scrollClassName="level-studio-scroll"
        dataTierAttr="data-level-tier"
      >
        <LevelUpInline
          isOpen
          onClose={levelUp.onClose}
          onConfirm={levelUp.onConfirm}
          currentLevel={progression.currentLevel}
          currentTier={progression.currentTier}
          currentTraits={levelUp.currentTraits}
          currentExperiences={levelUp.currentExperiences}
          tierHistory={progression.tierHistory}
          classSelection={state.classSelection}
          unlockedSubclassFeatures={state.unlockedSubclassFeatures}
          ownedCardNames={levelUp.ownedCardNames}
          currentCompanionTraining={state.companion?.training}
          hasCompanion={!!state.companion}
          companionName={state.companion?.name}
          companionExperiences={state.companion?.experiences ?? []}
        />
      </StudioPanelShell>
    );
  }

  const handleLevelSelect = (nextLevel: number) => {
    handlers.setProgression({
      ...progression,
      currentLevel: nextLevel,
      currentTier: getTierForLevel(nextLevel),
    });
  };

  return (
    <StudioPanelShell
      namespace="level"
      subsection="overview"
      surface={surface}
      scrollClassName="level-studio-scroll"
      dataTierAttr="data-level-tier"
    >
      <LevelStudioBody
        subsection="overview"
        surface={surface}
        progression={progression}
        onLevelUp={handlers.onLevelUp}
      >
        <InlineLevelPicker
          level={progression.currentLevel}
          onSelect={handleLevelSelect}
        />
      </LevelStudioBody>
    </StudioPanelShell>
  );
}

function LevelHistoryBody({ state, handlers, surface }: LevelPanelProps) {
  const { progression } = state;

  return (
    <StudioPanelShell
      namespace="level"
      subsection="history"
      surface={surface}
      scrollClassName="level-studio-scroll"
      dataTierAttr="data-level-tier"
    >
      <LevelStudioBody
        subsection="history"
        surface={surface}
        progression={progression}
        onLevelUp={handlers.onLevelUp}
      >
        <SheetSectionGuard section="levelHistory" preferences={state.quickView}>
          <LevelHistoryDisplay
            entries={state.leveling}
            currentLevel={progression.currentLevel}
            embedded
          />
        </SheetSectionGuard>
      </LevelStudioBody>
    </StudioPanelShell>
  );
}

export function LevelOverviewPanel(props: LevelPanelProps) {
  return (
    <StudioPanelRoot surface={props.surface}>
      <LevelOverviewBody {...props} />
    </StudioPanelRoot>
  );
}

export function LevelHistoryPanel(props: LevelPanelProps) {
  return (
    <StudioPanelRoot surface={props.surface}>
      <LevelHistoryBody {...props} />
    </StudioPanelRoot>
  );
}
