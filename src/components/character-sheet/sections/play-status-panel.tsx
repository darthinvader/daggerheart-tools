import { useCallback } from 'react';

import { ActiveEffectsDisplay } from '@/components/active-effects';
import { ConditionsDisplay } from '@/components/conditions';
import type { TabProps } from '@/components/demo/demo-types';
import { QuickExperiencesInfo } from '@/components/quick-view/quick-experiences-info';
import { CharacterSectionLink } from '@/components/shared/character-section-link';
import { SheetSectionGuard } from '@/components/shared/sheet-section-guard';
import { CHARACTER_BUILD_ZONES } from '@/lib/character-sheet/section-zones';
import type { ActiveEffect } from '@/lib/schemas/equipment';
import { isQuickViewSectionEnabled } from '@/lib/schemas/quick-view';

import { PlayBonusPanel } from './play-bonus-panel';

/** Conditions, active effects, and bonus toggles for at-table play. */
export function PlayStatusPanel({ state, handlers }: TabProps) {
  const handleActiveEffectsChange = useCallback(
    (effects: ActiveEffect[]) => {
      handlers.setActiveEffects(effects);
    },
    [handlers]
  );

  const handleClearEffects = useCallback(() => {
    handlers.setActiveEffects([]);
  }, [handlers]);

  return (
    <div className="play-status-panel flex flex-col">
      <ConditionsDisplay
        conditions={state.conditions}
        onChange={handlers.setConditions}
      />
      <SheetSectionGuard section="activeEffects" preferences={state.quickView}>
        <ActiveEffectsDisplay
          effects={state.activeEffects ?? []}
          onChange={handleActiveEffectsChange}
          onClearAll={handleClearEffects}
          showWhenEmpty
        />
      </SheetSectionGuard>
      {isQuickViewSectionEnabled(state.quickView, 'experiences') ? (
        <div className="play-experiences-block flex flex-col gap-2">
          <QuickExperiencesInfo experiences={state.experiences} />
          {(state.experiences?.items?.length ?? 0) > 0 ? (
            <CharacterSectionLink
              section="character"
              zoneId={CHARACTER_BUILD_ZONES.progression}
              label="Edit experiences"
              variant="footer"
            />
          ) : null}
        </div>
      ) : null}
      <PlayBonusPanel state={state} handlers={handlers} />
    </div>
  );
}
