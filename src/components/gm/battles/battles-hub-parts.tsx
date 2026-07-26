import { Flame, FolderOpen, Plus, Swords } from 'lucide-react';
import type { KeyboardEvent } from 'react';

import {
  BattleListSkeleton,
  BattlesEmptyState,
  CampaignBattleRow,
  StandaloneBattleRow,
} from '@/components/gm/battles/battle-list-rows';
import { GmListStack, GmStatTile } from '@/components/gm/gm-surface';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

import type { BattleFilter, SortedEntry } from './battles-hub-types';

export function BattleStatsTiles({
  totalCount,
  campaignCount,
  liveCount,
}: {
  totalCount: number;
  campaignCount: number;
  liveCount: number;
}) {
  return (
    <div className="grid grid-cols-3 gap-2">
      <GmStatTile
        icon={Swords}
        label="Total battles"
        value={totalCount}
        tone="rose"
      />
      <GmStatTile
        icon={FolderOpen}
        label="Campaign"
        value={campaignCount}
        tone="blue"
      />
      <GmStatTile
        icon={Flame}
        label="Live now"
        value={liveCount}
        tone="orange"
      />
    </div>
  );
}

export function CreateBattleBar({
  name,
  onNameChange,
  onKeyDown,
  onCreate,
  isCreating,
}: {
  name: string;
  onNameChange: (value: string) => void;
  onKeyDown: (e: KeyboardEvent<HTMLInputElement>) => void;
  onCreate: () => void;
  isCreating: boolean;
}) {
  return (
    <div className="gm-surface-card flex flex-wrap items-center gap-2 px-2.5 py-1.5">
      <Swords className="size-3.5 shrink-0 text-rose-500" aria-hidden />
      <Input
        placeholder="New battle name…"
        value={name}
        onChange={e => onNameChange(e.target.value)}
        onKeyDown={onKeyDown}
        aria-label="New battle name"
        className="h-8 min-w-[10rem] flex-1 border-0 bg-transparent px-1 shadow-none focus-visible:ring-0"
      />
      <Button
        size="sm"
        onClick={onCreate}
        disabled={isCreating}
        className="h-8 shrink-0 gap-1 px-2.5"
      >
        <Plus className="size-3.5" />
        {isCreating ? 'Creating…' : 'Create'}
      </Button>
    </div>
  );
}

export function BattleFilterChips({
  options,
  filter,
  onFilterChange,
  shownCount,
}: {
  options: Array<{ id: BattleFilter; label: string }>;
  filter: BattleFilter;
  onFilterChange: (filter: BattleFilter) => void;
  shownCount: number;
}) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {options.map(option => (
        <Button
          key={option.id}
          type="button"
          size="sm"
          variant={filter === option.id ? 'secondary' : 'ghost'}
          className={cn(
            'h-7 rounded-full px-2.5 text-xs',
            filter === option.id && 'ring-primary/20 ring-1'
          )}
          onClick={() => onFilterChange(option.id)}
        >
          {option.label}
        </Button>
      ))}
      <span className="text-muted-foreground ml-auto text-[10px] tabular-nums">
        {shownCount} shown
      </span>
    </div>
  );
}

export function BattleEntries({
  isLoading,
  filter,
  entries,
  onDelete,
}: {
  isLoading: boolean;
  filter: BattleFilter;
  entries: SortedEntry[];
  onDelete: (id: string) => void;
}) {
  if (isLoading) return <BattleListSkeleton />;
  if (entries.length === 0) return <BattlesEmptyState filter={filter} />;
  return (
    <GmListStack>
      {entries.map(entry =>
        entry.kind === 'standalone' ? (
          <StandaloneBattleRow
            key={entry.id}
            battle={entry.battle}
            onDelete={onDelete}
          />
        ) : (
          <CampaignBattleRow key={entry.id} battle={entry.battle} />
        )
      )}
    </GmListStack>
  );
}
