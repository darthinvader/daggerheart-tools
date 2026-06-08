import { ClassDisplay } from '@/components/class-selector';
import type { TabProps } from '@/components/demo/demo-types';
import { LoadoutDisplay } from '@/components/loadout-selector';

import { CharacterSectionBlock, CharacterSectionPane } from '../section-layout';

export function SpellsAbilitiesSection({ state, handlers }: TabProps) {
  return (
    <CharacterSectionPane>
      <CharacterSectionBlock title="Domain loadout">
        <LoadoutDisplay
          selection={state.loadout}
          onChange={handlers.setLoadout}
          classDomains={state.classSelection?.domains ?? ['Arcana', 'Codex']}
          tier={state.progression.currentTier as '1' | '2-4' | '5-7' | '8-10'}
          mode="build"
        />
      </CharacterSectionBlock>
      <CharacterSectionBlock title="Class abilities">
        <ClassDisplay
          selection={state.classSelection}
          onChange={handlers.setClassSelection}
          unlockedSubclassFeatures={state.unlockedSubclassFeatures}
        />
      </CharacterSectionBlock>
    </CharacterSectionPane>
  );
}
