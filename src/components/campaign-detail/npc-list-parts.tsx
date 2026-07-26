import { Plus, User } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { CampaignNPC } from '@/lib/schemas/campaign';
import { cn } from '@/lib/utils';

interface NpcToolbarControlsProps {
  searchQuery: string;
  onSearchQueryChange: (value: string) => void;
  tagFilter: string | null;
  onTagFilterChange: (tag: string | null) => void;
  allTags: string[];
  onOpenAddDialog: () => void;
}

export function NpcToolbarControls({
  searchQuery,
  onSearchQueryChange,
  tagFilter,
  onTagFilterChange,
  allTags,
  onOpenAddDialog,
}: NpcToolbarControlsProps) {
  return (
    <>
      <Button onClick={onOpenAddDialog} size="sm">
        <Plus className="mr-2 h-4 w-4" />
        Add Character
      </Button>
      <div className="relative min-w-[12rem] flex-1 sm:max-w-xs">
        <Input
          value={searchQuery}
          onChange={event => onSearchQueryChange(event.target.value)}
          placeholder="Search characters..."
          className="pr-8 pl-9"
        />
        <User className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onSearchQueryChange('')}
            className="text-muted-foreground hover:text-foreground absolute top-1/2 right-2 h-4 w-4 -translate-y-1/2"
          >
            ×
          </button>
        )}
      </div>
      {allTags.length > 0 && (
        <Select
          value={tagFilter ?? 'all'}
          onValueChange={v => onTagFilterChange(v === 'all' ? null : v)}
        >
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue placeholder="Filter by tag" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Tags</SelectItem>
            {allTags.map(tag => (
              <SelectItem key={tag} value={tag}>
                {tag}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
    </>
  );
}

interface NpcEmptyStateProps {
  kind: 'no-characters' | 'no-matches';
  onAdd: () => void;
  onClearFilters: () => void;
}

export function NpcEmptyState({
  kind,
  onAdd,
  onClearFilters,
}: NpcEmptyStateProps) {
  return (
    <Card className="border-dashed">
      <CardContent className="py-12">
        {kind === 'no-characters' ? (
          <EmptyState
            icon={User}
            title="No characters created yet"
            description="Add the NPCs your players will encounter — allies, villains, shopkeepers, quest givers, and more. Each character needs a name, description, and motive to bring them to life."
            action={{
              label: 'Add First Character',
              onClick: onAdd,
              variant: 'outline',
            }}
          />
        ) : (
          <EmptyState
            icon={User}
            title="No characters found"
            description="Try adjusting your search or filters to find what you're looking for."
            action={{
              label: 'Clear Filters',
              onClick: onClearFilters,
              variant: 'outline',
            }}
          />
        )}
      </CardContent>
    </Card>
  );
}

interface NpcSplitListItemProps {
  npc: CampaignNPC;
  selected: boolean;
  onSelect: () => void;
}

export function NpcSplitListItem({
  npc,
  selected,
  onSelect,
}: NpcSplitListItemProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        'hover:bg-muted/60 flex w-full flex-col rounded-lg px-2.5 py-2 text-left transition-colors',
        selected && 'bg-primary/10 ring-primary/30 ring-1'
      )}
    >
      <span className="truncate text-sm font-medium">{npc.name}</span>
      {npc.titleRole ? (
        <span className="text-muted-foreground truncate text-[11px]">
          {npc.titleRole}
        </span>
      ) : null}
    </button>
  );
}
