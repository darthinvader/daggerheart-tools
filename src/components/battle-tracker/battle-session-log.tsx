/**
 * Unified session chronicle — spotlight events + dice rolls in one feed.
 */
import { useMemo, useState } from 'react';

import { ScrollArea } from '@/components/ui/scroll-area';

import type { LogFilter } from './battle-session-log-parts';
import {
  RollLogItem,
  SessionLogEmptyState,
  SessionLogFilterBar,
  SessionLogHeader,
  SpotlightLogItem,
} from './battle-session-log-parts';
import type {
  RollHistoryEntry,
  SpotlightHistoryEntry,
  TrackerSelection,
} from './types';

type SessionLogItem =
  | { kind: 'spotlight'; timestamp: number; entry: SpotlightHistoryEntry }
  | { kind: 'roll'; timestamp: number; entry: RollHistoryEntry };

function buildSessionLogItems(
  spotlightHistory: SpotlightHistoryEntry[],
  rollHistory: RollHistoryEntry[],
  filter: LogFilter
): SessionLogItem[] {
  const spotlightItems: SessionLogItem[] = spotlightHistory.map(entry => ({
    kind: 'spotlight' as const,
    timestamp: entry.timestamp,
    entry,
  }));
  const rollItems: SessionLogItem[] = rollHistory.map(entry => ({
    kind: 'roll' as const,
    timestamp: entry.timestamp,
    entry,
  }));
  const merged = [...spotlightItems, ...rollItems].sort(
    (a, b) => b.timestamp - a.timestamp
  );
  if (filter === 'spotlight') {
    return merged.filter(item => item.kind === 'spotlight');
  }
  if (filter === 'rolls') {
    return merged.filter(item => item.kind === 'roll');
  }
  return merged;
}

export function BattleSessionLog({
  spotlightHistory,
  rollHistory,
  currentRound,
  spotlight,
  onSelectSpotlight,
  onClearSpotlightHistory,
  onClearRollHistory,
}: {
  spotlightHistory: SpotlightHistoryEntry[];
  rollHistory: RollHistoryEntry[];
  currentRound: number;
  spotlight: TrackerSelection | null;
  onSelectSpotlight: (selection: TrackerSelection) => void;
  onClearSpotlightHistory?: () => void;
  onClearRollHistory?: () => void;
}) {
  const [filter, setFilter] = useState<LogFilter>('all');

  const items = useMemo(
    () => buildSessionLogItems(spotlightHistory, rollHistory, filter),
    [filter, rollHistory, spotlightHistory]
  );

  const hasAny = spotlightHistory.length > 0 || rollHistory.length > 0;

  return (
    <div className="battle-session-log space-y-2">
      <SessionLogHeader
        currentRound={currentRound}
        hasAny={hasAny}
        onClearSpotlightHistory={onClearSpotlightHistory}
        onClearRollHistory={onClearRollHistory}
      />
      <SessionLogFilterBar filter={filter} onFilterChange={setFilter} />
      {!hasAny ? (
        <SessionLogEmptyState />
      ) : (
        <ScrollArea className="max-h-[min(42vh,20rem)]">
          <div className="space-y-1 pr-1">
            {items.map(item =>
              item.kind === 'spotlight' ? (
                <SpotlightLogItem
                  key={`spot-${item.entry.selection.kind}-${item.entry.selection.id}-${item.entry.timestamp}`}
                  entry={item.entry}
                  isCurrent={
                    spotlight !== null &&
                    spotlight.kind === item.entry.selection.kind &&
                    spotlight.id === item.entry.selection.id
                  }
                  onSelectSpotlight={onSelectSpotlight}
                />
              ) : (
                <RollLogItem key={item.entry.id} entry={item.entry} />
              )
            )}
          </div>
        </ScrollArea>
      )}
    </div>
  );
}
