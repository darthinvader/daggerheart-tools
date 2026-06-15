import type { TabProps } from '@/components/demo/demo-types';
import { GameActions } from '@/components/game-actions/game-actions';
import { SheetSectionGuard } from '@/components/shared/sheet-section-guard';

import { CharacterSectionPane } from '../section-layout';

export function PlayActionsSection({ state, handlers }: TabProps) {
  return (
    <CharacterSectionPane>
      <SheetSectionGuard section="gameActions" preferences={state.quickView}>
        <GameActions
          state={{
            currentStress: state.resources.stress.current,
            maxStress: state.resources.stress.max,
            currentHope: state.hopeWithScars.current,
            tagTeamUsedThisSession:
              state.restState?.tagTeamUsedThisSession ?? false,
          }}
          callbacks={{
            onStressChange: newStress => {
              handlers.setResources({
                ...state.resources,
                stress: { ...state.resources.stress, current: newStress },
              });
            },
            onHopeChange: newHope => {
              handlers.setHopeWithScars({
                ...state.hopeWithScars,
                current: newHope,
              });
            },
            onTagTeamUsed: () => {
              handlers.setRestState({
                ...state.restState,
                tagTeamUsedThisSession: true,
              });
            },
          }}
        />
      </SheetSectionGuard>
    </CharacterSectionPane>
  );
}
