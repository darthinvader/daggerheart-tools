/**
 * Unified session chronicle — spotlight events + dice rolls in one feed.
 */
import {
  Clock,
  Dices,
  RotateCcw,
  Sparkles,
  Swords,
  Target,
  TreePine,
  User,
  Zap,
} from 'lucide-react';
import { useMemo, useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { formatRelativeTimeFromMs } from '@/lib/utils/date';

import type {
  RollHistoryEntry,
  SpotlightHistoryEntry,
  TrackerSelection,
} from './types';

type LogFilter = 'all' | 'spotlight' | 'rolls';

type SessionLogItem =
  | { kind: 'spotlight'; timestamp: number; entry: SpotlightHistoryEntry }
  | { kind: 'roll'; timestamp: number; entry: RollHistoryEntry };

const KIND_ICONS: Record<string, React.ReactNode> = {
  character: <User className="size-3 text-blue-500" />,
  adversary: <Swords className="size-3 text-red-500" />,
  environment: <TreePine className="size-3 text-emerald-500" />,
};

function formatTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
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

  const items = useMemo(() => {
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
  }, [filter, rollHistory, spotlightHistory]);

  const hasAny = spotlightHistory.length > 0 || rollHistory.length > 0;

  return (
    <div className="battle-session-log space-y-2">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <Clock className="text-muted-foreground size-3.5" />
          <span className="text-xs font-semibold">Session log</span>
          <Badge variant="outline" className="h-4 px-1 text-[9px]">
            R{currentRound}
          </Badge>
        </div>
        {hasAny ? (
          <div className="flex items-center gap-0.5">
            {onClearSpotlightHistory ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-6 px-1.5 text-[10px]"
                onClick={onClearSpotlightHistory}
              >
                Clear spotlight
              </Button>
            ) : null}
            {onClearRollHistory ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-6 px-1.5 text-[10px]"
                onClick={onClearRollHistory}
              >
                Clear rolls
              </Button>
            ) : null}
          </div>
        ) : null}
      </div>

      <div className="flex flex-wrap gap-1">
        {(
          [
            ['all', 'All'],
            ['spotlight', 'Spotlight'],
            ['rolls', 'Rolls'],
          ] as const
        ).map(([id, label]) => (
          <Button
            key={id}
            type="button"
            size="sm"
            variant={filter === id ? 'secondary' : 'ghost'}
            className="h-6 px-2 text-[10px]"
            onClick={() => setFilter(id)}
          >
            {label}
          </Button>
        ))}
      </div>

      {!hasAny ? (
        <div className="border-muted-foreground/25 bg-muted/15 rounded-lg border border-dashed px-3 py-6 text-center">
          <RotateCcw className="text-muted-foreground mx-auto mb-2 size-5 opacity-50" />
          <p className="text-muted-foreground text-xs">
            No session activity yet
          </p>
          <p className="text-muted-foreground mt-0.5 text-[10px]">
            Spotlight changes and attack rolls appear here
          </p>
        </div>
      ) : (
        <ScrollArea className="max-h-[min(42vh,20rem)]">
          <div className="space-y-1 pr-1">
            {items.map(item => {
              if (item.kind === 'spotlight') {
                const entry = item.entry;
                const isCurrent =
                  spotlight !== null &&
                  spotlight.kind === entry.selection.kind &&
                  spotlight.id === entry.selection.id;
                return (
                  <button
                    key={`spot-${entry.selection.kind}-${entry.selection.id}-${entry.timestamp}`}
                    type="button"
                    onClick={() => onSelectSpotlight(entry.selection)}
                    className={cn(
                      'flex w-full items-start gap-2 rounded-md border px-2 py-1.5 text-left transition-colors',
                      isCurrent
                        ? 'border-amber-400/50 bg-amber-500/10'
                        : 'border-muted-foreground/15 hover:bg-muted/25'
                    )}
                  >
                    <Sparkles className="mt-0.5 size-3 shrink-0 text-amber-500" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        {KIND_ICONS[entry.selection.kind]}
                        <span className="truncate text-[11px] font-medium">
                          {entry.entityName}
                        </span>
                        {entry.round ? (
                          <Badge
                            variant="outline"
                            className="h-4 px-1 text-[9px]"
                          >
                            R{entry.round}
                          </Badge>
                        ) : null}
                      </div>
                      <p className="text-muted-foreground text-[10px]">
                        Spotlight · {formatTime(entry.timestamp)} (
                        {formatRelativeTimeFromMs(entry.timestamp, {
                          includeSeconds: true,
                        })}
                        )
                      </p>
                    </div>
                  </button>
                );
              }

              const entry = item.entry;
              const isAttack = entry.type === 'attack';
              return (
                <div
                  key={entry.id}
                  className={cn(
                    'rounded-md border px-2 py-1.5',
                    entry.isCritical && 'border-green-500/40 bg-green-500/10',
                    entry.isFumble && 'border-red-500/40 bg-red-500/10',
                    !entry.isCritical &&
                      !entry.isFumble &&
                      'border-muted-foreground/15 bg-muted/10'
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-1.5">
                      {KIND_ICONS[entry.entityKind]}
                      <span className="truncate text-[11px] font-medium">
                        {entry.entityName}
                      </span>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      {entry.round ? (
                        <Badge
                          variant="outline"
                          className="h-4 px-1 text-[9px]"
                        >
                          R{entry.round}
                        </Badge>
                      ) : null}
                      <Badge
                        variant="secondary"
                        className={cn(
                          'h-4 gap-0.5 px-1 text-[9px]',
                          isAttack && 'bg-blue-500/80 text-white',
                          !isAttack && 'bg-orange-500/80 text-white'
                        )}
                      >
                        {isAttack ? (
                          <Target className="size-2.5" />
                        ) : (
                          <Zap className="size-2.5" />
                        )}
                        {isAttack ? 'ATK' : 'DMG'}
                      </Badge>
                    </div>
                  </div>
                  <div className="mt-1 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 font-mono text-xs font-bold">
                      <Dices className="text-primary size-3" />
                      {entry.total}
                      <span className="text-muted-foreground text-[10px] font-normal">
                        {isAttack
                          ? `d20${entry.modifier !== undefined ? ` ${entry.modifier}` : ''}`
                          : entry.dice}
                      </span>
                    </div>
                    <span className="text-muted-foreground text-[10px]">
                      {formatTime(entry.timestamp)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </ScrollArea>
      )}
    </div>
  );
}
