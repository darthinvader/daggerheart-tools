import type { TabProps } from '@/components/demo/demo-types';
import { QuickVitalsInfo } from '@/components/quick-view/quick-vitals-info';
import { ResourcesDisplay } from '@/components/resources';
import { CharacterSectionLink } from '@/components/shared/character-section-link';
import { GEAR_ZONES } from '@/lib/character-sheet/section-zones';

import { CharacterSectionPane } from '../section-layout';
import { PlayDamageShortcut } from './play-damage-shortcut';
import { PlayFightStats } from './play-fight-stats';
import { PlayHopeScarsPanel } from './play-hope-scars-panel';
import { PlayIdentityStrip } from './play-identity-strip';
import { PlayTraitsPanel } from './play-traits-panel';
import { CharacterDeathMoveModal } from './shared';

export function CoreStatsSection({ state, handlers }: TabProps) {
  const bonusHopeSlots = state.companion?.training.lightInTheDark ? 1 : 0;

  const handleResourcesChange: typeof handlers.setResources = resources => {
    handlers.setResources(resources);
    if (resources.hp.current <= 0) {
      handlers.setDeathState({
        ...state.deathState,
        deathMovePending: true,
      });
    }
  };

  return (
    <>
      <CharacterDeathMoveModal state={state} handlers={handlers} />
      <CharacterSectionPane className="gap-4">
        <PlayIdentityStrip state={state} handlers={handlers} />
        <div className="space-y-2">
          <QuickVitalsInfo
            resources={state.resources}
            hopeState={state.hopeWithScars}
            onResourcesChange={handleResourcesChange}
            onHopeChange={handlers.setHopeWithScars}
            bonusHopeSlots={bonusHopeSlots}
            conditions={state.conditions}
            onConditionsChange={handlers.setConditions}
          />
          <div className="play-vitals-links flex flex-wrap items-center justify-between gap-2">
            <PlayDamageShortcut
              state={state}
              handlers={handlers}
              className="w-auto"
            />
            <div className="flex flex-wrap items-center gap-2">
              <ResourcesDisplay
                resources={state.resources}
                onChange={handleResourcesChange}
                playMode
                maintenanceOnly
                hideHeader
              />
              <CharacterSectionLink
                section="gear"
                zoneId={GEAR_ZONES.kit}
                label="Kit & gold"
                variant="inline"
              />
            </div>
          </div>
        </div>
        <PlayHopeScarsPanel state={state} handlers={handlers} />
        <PlayFightStats state={state} handlers={handlers} />
        <PlayTraitsPanel state={state} handlers={handlers} compact />
      </CharacterSectionPane>
    </>
  );
}
