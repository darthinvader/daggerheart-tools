import { ChevronDown, Trash2, Users } from 'lucide-react';

import { hubPadding, HubSection } from '@/components/shared/hub-page-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { EmptyState } from '@/components/ui/empty-state';
import type { CharacterSummary } from '@/lib/api/characters';
import { cn } from '@/lib/utils';

import { CharacterRosterItem, RecycleBinCard } from './character-cards';
import type {
  CharacterSortDir,
  CharacterSortKey,
  CharacterViewMode,
} from './character-list-utils';
import { CharactersListToolbar } from './characters-list-toolbar';

interface CharacterRosterSectionProps {
  activeCharacters: CharacterSummary[];
  filteredActive: CharacterSummary[];
  availableClasses: string[];
  search: string;
  onSearchChange: (value: string) => void;
  sortKey: CharacterSortKey;
  sortDir: CharacterSortDir;
  onSortKeyChange: (key: CharacterSortKey) => void;
  onSortDirToggle: () => void;
  viewMode: CharacterViewMode;
  onViewModeChange: (mode: CharacterViewMode) => void;
  classFilter: string | null;
  onClassFilterChange: (value: string | null) => void;
  onClearFilters: () => void;
  onDelete: (id: string) => void;
  isDeleting: boolean;
  isAuthenticated: boolean;
}

export function CharacterRosterSection({
  activeCharacters,
  filteredActive,
  availableClasses,
  search,
  onSearchChange,
  sortKey,
  sortDir,
  onSortKeyChange,
  onSortDirToggle,
  viewMode,
  onViewModeChange,
  classFilter,
  onClassFilterChange,
  onClearFilters,
  onDelete,
  isDeleting,
  isAuthenticated,
}: CharacterRosterSectionProps) {
  if (activeCharacters.length === 0) {
    return (
      <section className={cn(hubPadding, 'py-4')}>
        <Card className="border-dashed hover:translate-y-0 hover:shadow-sm">
          <CardContent className="py-10">
            <EmptyState
              icon={Users}
              iconClassName="from-primary/15 to-violet-500/10"
              title="No characters yet"
              description={
                isAuthenticated
                  ? 'Create your first hero with the step-by-step setup wizard.'
                  : 'Sign in to create and save your characters.'
              }
              action={
                isAuthenticated
                  ? {
                      label: 'Create character',
                      to: '/character/new',
                    }
                  : {
                      label: 'Sign in',
                      to: '/login',
                    }
              }
            />
          </CardContent>
        </Card>
      </section>
    );
  }

  return (
    <section className={cn(hubPadding, 'space-y-2.5 pt-2 pb-5')}>
      <CharactersListToolbar
        search={search}
        onSearchChange={onSearchChange}
        sortKey={sortKey}
        sortDir={sortDir}
        onSortKeyChange={onSortKeyChange}
        onSortDirToggle={onSortDirToggle}
        viewMode={viewMode}
        onViewModeChange={onViewModeChange}
        classFilter={classFilter}
        onClassFilterChange={onClassFilterChange}
        availableClasses={availableClasses}
        resultCount={filteredActive.length}
        totalCount={activeCharacters.length}
      />

      {filteredActive.length === 0 ? (
        <Card className="border-dashed hover:translate-y-0 hover:shadow-sm">
          <CardContent className="py-8">
            <EmptyState
              title="No matching characters"
              description="Try a different search or clear filters."
              action={{
                label: 'Clear filters',
                onClick: onClearFilters,
                variant: 'outline',
              }}
            />
          </CardContent>
        </Card>
      ) : (
        <div
          className={cn(
            viewMode === 'grid'
              ? 'grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4'
              : 'flex flex-col gap-2'
          )}
        >
          {filteredActive.map(character => (
            <CharacterRosterItem
              key={character.id}
              character={character}
              onDelete={onDelete}
              isDeleting={isDeleting}
            />
          ))}
        </div>
      )}
    </section>
  );
}

interface CharacterRecycleBinSectionProps {
  deletedCharacters: CharacterSummary[];
  trashOpen: boolean;
  onTrashOpenChange: (open: boolean) => void;
  onEmptyBin: () => void;
  onRestore: (id: string) => void;
  onPermanentDelete: (id: string) => void;
  isRestoring: boolean;
  isDeleting: boolean;
  isEmptyingBin: boolean;
}

export function CharacterRecycleBinSection({
  deletedCharacters,
  trashOpen,
  onTrashOpenChange,
  onEmptyBin,
  onRestore,
  onPermanentDelete,
  isRestoring,
  isDeleting,
  isEmptyingBin,
}: CharacterRecycleBinSectionProps) {
  if (deletedCharacters.length === 0) return null;

  return (
    <HubSection dense className="pt-0 pb-4">
      <Collapsible open={trashOpen} onOpenChange={onTrashOpenChange}>
        <div className="flex items-center justify-between gap-3">
          <CollapsibleTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="text-muted-foreground h-8 gap-1.5 px-2"
            >
              <Trash2 className="size-3.5" />
              Trash ({deletedCharacters.length})
              <ChevronDown
                className={cn(
                  'size-3.5 transition-transform',
                  trashOpen && 'rotate-180'
                )}
              />
            </Button>
          </CollapsibleTrigger>
          {trashOpen && (
            <Button
              variant="outline"
              size="sm"
              className="text-destructive hover:bg-destructive/10 h-8"
              onClick={onEmptyBin}
              disabled={isEmptyingBin || isDeleting}
            >
              Empty
            </Button>
          )}
        </div>
        <CollapsibleContent className="mt-2 flex flex-col gap-2">
          {deletedCharacters.map(character => (
            <RecycleBinCard
              key={character.id}
              character={character}
              onRestore={onRestore}
              onPermanentDelete={onPermanentDelete}
              isRestoring={isRestoring}
              isDeleting={isDeleting}
            />
          ))}
        </CollapsibleContent>
      </Collapsible>
    </HubSection>
  );
}
