import { Moon, Sun } from 'lucide-react';
import { useState } from 'react';

import type { TabProps } from '@/components/demo/demo-types';
import { DowntimeMoves } from '@/components/downtime-moves';
import { RestModal } from '@/components/rest';
import type { RestType } from '@/components/rest/types';
import { SheetSectionGuard } from '@/components/shared/sheet-section-guard';
import { Badge } from '@/components/ui/badge';
import { useCompactSheet } from '@/hooks/use-compact-sheet';
import { REST_ZONES } from '@/lib/character-sheet/section-zones';
import { getTierFromLevel } from '@/lib/character-stats-engine';

import {
  SheetFlowSurface,
  SheetFlowZone,
  SheetFlowZones,
} from '../section-layout';
import { PlayRestShortcut } from './play-rest-shortcut';
import { useRestHandler } from './shared';

/** At-table rest — scene recovery and downtime journal. */
export function RestFullSection({ state, handlers }: TabProps) {
  const isCompact = useCompactSheet();
  const handleRest = useRestHandler(state, handlers);
  const [isRestModalOpen, setIsRestModalOpen] = useState(false);
  const [initialRestType, setInitialRestType] = useState<
    RestType | undefined
  >();
  const tier = getTierFromLevel(state.progression.currentLevel);
  const shortRestsToday = state.restState?.shortRestsToday ?? 0;
  const shortRestDisabled = shortRestsToday >= 3;

  const openRest = (type: RestType) => {
    setInitialRestType(type);
    setIsRestModalOpen(true);
  };

  const restModal = (
    <RestModal
      isOpen={isRestModalOpen}
      onClose={() => {
        setIsRestModalOpen(false);
        setInitialRestType(undefined);
      }}
      tier={tier}
      currentHp={state.resources.hp.current}
      maxHp={state.resources.hp.max}
      currentStress={state.resources.stress.current}
      maxStress={state.resources.stress.max}
      currentArmorMarked={
        state.resources.armorScore.max - state.resources.armorScore.current
      }
      totalArmorSlots={state.resources.armorScore.max}
      shortRestsToday={shortRestsToday}
      activeEffects={state.activeEffects}
      onActiveEffectsChange={handlers.setActiveEffects}
      initialRestType={initialRestType}
      onRestComplete={result => {
        handleRest(result);
        setIsRestModalOpen(false);
        setInitialRestType(undefined);
      }}
    />
  );

  if (isCompact) {
    return (
      <>
        <SheetFlowSurface className="sheet-flow-surface-play">
          <SheetFlowZones>
            <SheetFlowZone
              id={REST_ZONES.recovery}
              title="Rest recovery"
              hint="Short and long rest moves"
              variant="lite"
              defaultOpen
            >
              <SheetSectionGuard section="rest" preferences={state.quickView}>
                <PlayRestShortcut
                  state={state}
                  handlers={handlers}
                  onRest={handleRest}
                />
              </SheetSectionGuard>
            </SheetFlowZone>
            <SheetFlowZone
              id={REST_ZONES.downtime}
              title="Downtime moves"
              hint="Between-session projects and recovery"
              variant="lite"
            >
              <SheetSectionGuard
                section="downtime"
                preferences={state.quickView}
              >
                <DowntimeMoves
                  activities={state.downtimeActivities}
                  onChange={handlers.setDowntimeActivities}
                />
              </SheetSectionGuard>
            </SheetFlowZone>
          </SheetFlowZones>
        </SheetFlowSurface>
        {restModal}
      </>
    );
  }

  return (
    <>
      <div className="sheet-section sheet-section-rest">
        <SheetSectionGuard section="rest" preferences={state.quickView}>
          <div className="sheet-section-rest-cards">
            <button
              type="button"
              className="sheet-section-rest-card"
              disabled={shortRestDisabled}
              onClick={() => openRest('short')}
            >
              <span className="sheet-section-rest-card-title">
                <Sun className="size-4 text-amber-500" />
                Short rest
                <Badge
                  variant={shortRestDisabled ? 'destructive' : 'secondary'}
                  className="text-xs"
                >
                  {shortRestsToday}/3
                </Badge>
              </span>
              <span className="sheet-section-rest-card-desc">
                Catch your breath — pick two downtime moves to recover HP,
                stress, or armor.
              </span>
              <span className="text-primary text-sm font-medium">
                Take short rest →
              </span>
            </button>
            <button
              type="button"
              className="sheet-section-rest-card"
              onClick={() => openRest('long')}
            >
              <span className="sheet-section-rest-card-title">
                <Moon className="size-4 text-indigo-500" />
                Long rest
              </span>
              <span className="sheet-section-rest-card-desc">
                Full recovery between sessions — clears short-rest count and
                applies long-rest moves.
              </span>
              <span className="text-primary text-sm font-medium">
                Take long rest →
              </span>
            </button>
          </div>
        </SheetSectionGuard>
        <div className="sheet-section-rest-downtime">
          <SheetSectionGuard section="downtime" preferences={state.quickView}>
            <DowntimeMoves
              activities={state.downtimeActivities}
              onChange={handlers.setDowntimeActivities}
            />
          </SheetSectionGuard>
        </div>
      </div>
      {restModal}
    </>
  );
}
