import { useCallback } from 'react';

import { ActiveEffectsDisplay } from '@/components/active-effects/active-effects-display';
import type { TabProps } from '@/components/character-sheet/types';
import { ConditionsDisplay } from '@/components/conditions/conditions-display';
import { QuickExperiencesInfo } from '@/components/quick-view/quick-experiences-info';
import { SheetSectionGuard } from '@/components/shared/sheet-section-guard';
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
    <div className="play-status-panel flex flex-col gap-3">
      <section className="play-status-block">
        <p className="text-muted-foreground mb-2 text-[10px] font-semibold tracking-wide uppercase">
          Conditions
        </p>
        <ConditionsDisplay
          conditions={state.conditions}
          onChange={handlers.setConditions}
          embedded
        />
      </section>
      <SheetSectionGuard section="activeEffects" preferences={state.quickView}>
        <section className="play-status-block">
          <p className="text-muted-foreground mb-2 text-[10px] font-semibold tracking-wide uppercase">
            Active effects
          </p>
          <ActiveEffectsDisplay
            effects={state.activeEffects ?? []}
            onChange={handleActiveEffectsChange}
            onClearAll={handleClearEffects}
            showWhenEmpty
            embedded
          />
        </section>
      </SheetSectionGuard>
      {isQuickViewSectionEnabled(state.quickView, 'experiences') ? (
        <section className="play-status-block">
          <p className="text-muted-foreground mb-2 text-[10px] font-semibold tracking-wide uppercase">
            Experiences
          </p>
          <QuickExperiencesInfo experiences={state.experiences} />
        </section>
      ) : null}
      <section className="play-status-block">
        <PlayBonusPanel state={state} handlers={handlers} />
      </section>
    </div>
  );
}
