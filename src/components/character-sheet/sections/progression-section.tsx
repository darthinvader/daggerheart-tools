import { CustomFeaturesDisplay } from '@/components/custom-features/custom-features-display';
import type { TabProps } from '@/components/demo/demo-types';
import { ExperiencesDisplay } from '@/components/experiences';
import { LevelHistoryDisplay } from '@/components/level-history/level-history-display';
import { ProgressionDisplay } from '@/components/shared/progression-display';
import { SheetSectionGuard } from '@/components/shared/sheet-section-guard';
import { TraitsDisplay } from '@/components/traits';
import { isQuickViewSectionEnabled } from '@/lib/schemas/quick-view';

import { CharacterSectionPane } from '../section-layout';
import { usePlayModifiers } from './play-utils';

export function ProgressionSection({ state, handlers }: TabProps) {
  const { traitModifiersWithBeastform } = usePlayModifiers(state);

  return (
    <CharacterSectionPane>
      <TraitsDisplay
        traits={state.traits}
        onChange={handlers.setTraits}
        buildMode
        equipmentModifiers={traitModifiersWithBeastform}
      />
      <ProgressionDisplay
        progression={state.progression}
        onChange={handlers.setProgression}
        onLevelUp={handlers.onLevelUp}
      />
      {isQuickViewSectionEnabled(state.quickView, 'experiences') ? (
        <ExperiencesDisplay
          experiences={state.experiences}
          onChange={handlers.setExperiences}
        />
      ) : null}
      <SheetSectionGuard section="levelHistory" preferences={state.quickView}>
        <LevelHistoryDisplay
          entries={state.leveling}
          currentLevel={state.progression.currentLevel}
        />
      </SheetSectionGuard>
      <SheetSectionGuard section="customFeatures" preferences={state.quickView}>
        <CustomFeaturesDisplay
          features={state.customFeatures}
          onChange={handlers.setCustomFeatures}
        />
      </SheetSectionGuard>
    </CharacterSectionPane>
  );
}
