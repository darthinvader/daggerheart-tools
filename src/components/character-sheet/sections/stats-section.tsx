import { CountdownTracker } from '@/components/countdown-tracker';
import type { TabProps } from '@/components/demo/demo-types';
import { DowntimeMoves } from '@/components/downtime-moves';
import { LoadoutDisplay } from '@/components/loadout-selector';
import { usePlayLoadoutHandlers } from '@/components/loadout-selector/use-play-loadout-handlers';
import { SheetSectionGuard } from '@/components/shared/sheet-section-guard';

import {
  SheetFlowRail,
  SheetFlowSurface,
  SheetFlowZone,
  SheetFlowZones,
} from '../section-layout';
import { CoreStatsSection } from './core-stats-section';
import { PlayActionsSection } from './play-actions-section';
import { RestSection } from './rest-section';
import { StatusBonusesSection } from './status-bonuses-section';

const STATS_GROUPS = [
  { id: 'stats-core', label: 'Vitals' },
  { id: 'stats-status', label: 'Conditions' },
  { id: 'stats-loadout', label: 'Loadout' },
  { id: 'stats-rest', label: 'Rest' },
  { id: 'stats-downtime', label: 'Downtime' },
  { id: 'stats-actions', label: 'Actions' },
] as const;

export function StatsSection(props: TabProps) {
  const playLoadout = usePlayLoadoutHandlers(props.state, props.handlers);
  const tier = props.state.progression.currentTier as
    | '1'
    | '2-4'
    | '5-7'
    | '8-10';
  const classDomains = props.state.classSelection?.domains ?? [
    'Arcana',
    'Codex',
  ];

  return (
    <SheetFlowSurface className="sheet-flow-surface-play">
      <SheetFlowRail items={[...STATS_GROUPS]} />
      <SheetFlowZones>
        <SheetFlowZone
          id="stats-core"
          title="Vitals & traits"
          hint="HP, stress, hope, armor, and trait marks"
          variant="lite"
          defaultOpen
        >
          <CoreStatsSection {...props} />
        </SheetFlowZone>
        <SheetFlowZone
          id="stats-status"
          title="Status & bonuses"
          hint="Conditions, active effects, and bonus toggles"
          variant="lite"
          defaultOpen
        >
          <StatusBonusesSection {...props} />
        </SheetFlowZone>
        <SheetFlowZone
          id="stats-loadout"
          title="Domain loadout"
          hint="Swap vault cards, tap exhausted, drag to reorder"
          variant="lite"
          defaultOpen
        >
          <LoadoutDisplay
            selection={props.state.loadout}
            onChange={props.handlers.setLoadout}
            classDomains={classDomains}
            tier={tier}
            mode="play"
            hideHeader
            cardUsage={props.state.cardUsage}
            onCardUsageChange={playLoadout.handleCardUsageChange}
            className="sheet-loadout-block"
          />
        </SheetFlowZone>
        <SheetFlowZone
          id="stats-rest"
          title="Rest"
          hint="Short and long rest recovery"
          variant="lite"
        >
          <RestSection {...props} />
        </SheetFlowZone>
        <SheetFlowZone
          id="stats-downtime"
          title="Downtime moves"
          hint="Between-session projects and recovery"
          variant="lite"
        >
          <SheetSectionGuard
            section="downtime"
            preferences={props.state.quickView}
          >
            <DowntimeMoves
              activities={props.state.downtimeActivities}
              onChange={props.handlers.setDowntimeActivities}
            />
          </SheetSectionGuard>
        </SheetFlowZone>
        <SheetFlowZone
          id="stats-actions"
          title="Table actions"
          hint="Critical success, tag team, and countdowns"
          variant="lite"
        >
          <PlayActionsSection {...props} />
          <SheetSectionGuard
            section="countdowns"
            preferences={props.state.quickView}
          >
            <CountdownTracker
              countdowns={props.state.countdowns}
              onChange={props.handlers.setCountdowns}
            />
          </SheetSectionGuard>
        </SheetFlowZone>
      </SheetFlowZones>
    </SheetFlowSurface>
  );
}
