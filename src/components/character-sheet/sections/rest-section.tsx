import type { TabProps } from '@/components/demo/demo-types';
import { SheetSectionGuard } from '@/components/shared/sheet-section-guard';

import { CharacterSectionPane } from '../section-layout';
import { PlayRestShortcut } from './play-rest-shortcut';
import { useRestHandler } from './shared';

export function RestSection({ state, handlers }: TabProps) {
  const handleRest = useRestHandler(state, handlers);

  return (
    <CharacterSectionPane>
      <SheetSectionGuard section="rest" preferences={state.quickView}>
        <PlayRestShortcut
          state={state}
          handlers={handlers}
          onRest={handleRest}
        />
      </SheetSectionGuard>
    </CharacterSectionPane>
  );
}
