import { GripVertical, Plus, X } from 'lucide-react';
import { Suspense, useMemo } from 'react';

import { BattleGraveyardSection } from '@/components/battle-tracker/battle-graveyard-section';
import { DetailSidebar } from '@/components/battle-tracker/detail-sidebar';
import {
  AdversaryCard,
  CharacterCard,
} from '@/components/battle-tracker/roster-cards-lazy';
import type { AdversaryTracker } from '@/components/battle-tracker/types';
import type { useBattleRosterState } from '@/components/battle-tracker/use-battle-tracker-state';
import { useInspectorWidth } from '@/components/battle-tracker/use-inspector-width';
import { useSpendFear } from '@/components/battle-tracker/use-spend-fear';
import { GmSectionTitle } from '@/components/gm/gm-page-shell';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

type RosterState = ReturnType<typeof useBattleRosterState>['rosterState'];
type RosterActions = ReturnType<typeof useBattleRosterState>['rosterActions'];

const CARD_FALLBACK = (
  <div className="space-y-1.5">
    <Skeleton className="h-20 w-full rounded-md" />
    <Skeleton className="h-20 w-full rounded-md" />
  </div>
);

function RosterSection({
  title,
  count,
  tone,
  onAdd,
  addLabel,
  emptyText,
  children,
  graveyard,
}: {
  title: string;
  count: number;
  tone: 'blue' | 'rose';
  onAdd?: () => void;
  addLabel: string;
  emptyText: string;
  children: React.ReactNode;
  graveyard?: React.ReactNode;
}) {
  const stripe = tone === 'blue' ? 'bg-blue-500' : 'bg-rose-500';

  return (
    <section className="battle-roster-section">
      <div className="battle-roster-section__head flex items-center gap-2 px-1 py-1">
        <span className={cn('h-3.5 w-0.5 rounded-full', stripe)} aria-hidden />
        <GmSectionTitle
          title={`${title} (${count})`}
          className="mb-0 min-w-0 flex-1"
          action={
            onAdd ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-6 gap-1 px-1.5 text-[11px]"
                onClick={onAdd}
              >
                <Plus className="size-3" />
                {addLabel}
              </Button>
            ) : undefined
          }
        />
      </div>
      {count === 0 ? (
        <p className="text-muted-foreground px-2 py-3 text-xs">{emptyText}</p>
      ) : (
        <div className="battle-roster-section__items grid gap-1.5 px-1 pb-1 sm:grid-cols-2 xl:grid-cols-2 2xl:grid-cols-3">
          {children}
        </div>
      )}
      {graveyard}
    </section>
  );
}

export function BattleRosterGrid({
  rosterState,
  rosterActions,
  onEditAdversary,
  onAddCharacterClick,
  onAddAdversaryClick,
  className,
}: {
  rosterState: RosterState;
  rosterActions: RosterActions;
  onEditAdversary: (adversary: AdversaryTracker) => void;
  onAddCharacterClick?: () => void;
  onAddAdversaryClick?: () => void;
  className?: string;
}) {
  const handleSpendFear = useSpendFear(rosterState, rosterActions);
  const hasSelection = Boolean(rosterState.selectedItem);
  const inspector = useInspectorWidth();

  const activeCharacters = useMemo(
    () => rosterState.characters.filter(c => !c.isDefeated),
    [rosterState.characters]
  );
  const defeatedCharacters = useMemo(
    () => rosterState.characters.filter(c => c.isDefeated),
    [rosterState.characters]
  );
  const activeAdversaries = useMemo(
    () => rosterState.adversaries.filter(a => !a.isDefeated),
    [rosterState.adversaries]
  );
  const defeatedAdversaries = useMemo(
    () => rosterState.adversaries.filter(a => a.isDefeated),
    [rosterState.adversaries]
  );

  const recordRoll = rosterActions.addRollToHistory;

  const inspectorPanel = (
    <DetailSidebar
      className="min-h-0 flex-1"
      item={rosterState.selectedItem}
      spotlight={rosterState.spotlight}
      spotlightHistory={rosterState.spotlightHistory}
      spotlightHistoryTimeline={rosterState.spotlightHistoryTimeline}
      rollHistory={rosterState.rollHistory}
      currentRound={rosterState.currentRound}
      characters={rosterState.characters}
      adversaries={rosterState.adversaries}
      environments={rosterState.environments}
      useMassiveThreshold={rosterState.useMassiveThreshold}
      fearPool={rosterState.fearPool}
      onSpendFear={handleSpendFear}
      onClearSpotlight={() => rosterActions.setSpotlight(null)}
      onSetSpotlight={rosterActions.setSpotlight}
      onClearSpotlightHistoryTimeline={
        rosterActions.clearSpotlightHistoryTimeline
      }
      onClearRollHistory={rosterActions.clearRollHistory}
      onCharacterChange={rosterActions.updateCharacter}
      onAdversaryChange={rosterActions.updateAdversary}
      onEnvironmentChange={rosterActions.updateEnvironment}
    />
  );

  return (
    <div
      className={cn(
        'battle-roster-master flex min-h-0 flex-col lg:flex-row',
        className
      )}
    >
      <div className="battle-roster-master__list flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <ScrollArea className="min-h-0 flex-1">
          <div className="space-y-3 py-1 pr-2">
            <RosterSection
              title="Party"
              count={activeCharacters.length}
              tone="blue"
              onAdd={onAddCharacterClick}
              addLabel="PC"
              emptyText="No characters — add from the menu or Fight builder."
              graveyard={
                <BattleGraveyardSection
                  title="Party graveyard"
                  tone="blue"
                  characters={defeatedCharacters}
                  onSelect={rosterActions.handleSelect}
                  onRevive={rosterActions.handleRevive}
                  onPermanentlyRemove={rosterActions.handleRemove}
                />
              }
            >
              <Suspense fallback={CARD_FALLBACK}>
                {activeCharacters.map(character => (
                  <CharacterCard
                    key={character.id}
                    character={character}
                    isSelected={
                      rosterState.selection?.id === character.id &&
                      rosterState.selection.kind === 'character'
                    }
                    isSpotlight={
                      rosterState.spotlight?.id === character.id &&
                      rosterState.spotlight.kind === 'character'
                    }
                    useMassiveThreshold={rosterState.useMassiveThreshold}
                    onSelect={rosterActions.handleSelect}
                    onDefeat={rosterActions.handleDefeat}
                    onSpotlight={rosterActions.handleSpotlight}
                    onChange={rosterActions.updateCharacter}
                  />
                ))}
              </Suspense>
            </RosterSection>

            <RosterSection
              title="Foes"
              count={activeAdversaries.length}
              tone="rose"
              onAdd={onAddAdversaryClick}
              addLabel="Foe"
              emptyText="No adversaries — add from SRD or Fight builder."
              graveyard={
                <BattleGraveyardSection
                  title="Foe graveyard"
                  tone="rose"
                  adversaries={defeatedAdversaries}
                  onSelect={rosterActions.handleSelect}
                  onRevive={rosterActions.handleRevive}
                  onPermanentlyRemove={rosterActions.handleRemove}
                />
              }
            >
              <Suspense fallback={CARD_FALLBACK}>
                {activeAdversaries.map(adversary => (
                  <AdversaryCard
                    key={adversary.id}
                    adversary={adversary}
                    isSelected={
                      rosterState.selection?.id === adversary.id &&
                      rosterState.selection.kind === 'adversary'
                    }
                    isSpotlight={
                      rosterState.spotlight?.id === adversary.id &&
                      rosterState.spotlight.kind === 'adversary'
                    }
                    useMassiveThreshold={rosterState.useMassiveThreshold}
                    currentRound={rosterState.currentRound}
                    onRecordRoll={recordRoll}
                    onSelect={rosterActions.handleSelect}
                    onDefeat={rosterActions.handleDefeat}
                    onSpotlight={rosterActions.handleSpotlight}
                    onChange={rosterActions.updateAdversary}
                    onEdit={onEditAdversary}
                  />
                ))}
              </Suspense>
            </RosterSection>
          </div>
        </ScrollArea>
      </div>

      {/* Mobile: inspector when a unit is selected */}
      {hasSelection ? (
        <aside className="battle-roster-master__detail flex min-h-0 min-w-0 flex-col border-t lg:hidden">
          <div className="flex items-center justify-between gap-2 px-2 py-1">
            <span className="text-muted-foreground text-[11px] font-semibold tracking-wide uppercase">
              Inspector
            </span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0"
              onClick={() => rosterActions.setSelection(null)}
              aria-label="Close inspector"
            >
              <X className="size-3.5" />
            </Button>
          </div>
          {inspectorPanel}
        </aside>
      ) : null}

      {/* Desktop: always-visible resizable inspector */}
      <div
        className="battle-inspector-resize hidden min-h-0 shrink-0 lg:flex"
        style={{ width: inspector.width }}
      >
        <div
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize inspector"
          className="battle-inspector-resize__handle group flex w-2 shrink-0 cursor-col-resize items-stretch justify-center border-l"
          onPointerDown={inspector.onResizePointerDown}
          onPointerMove={inspector.onResizePointerMove}
          onPointerUp={inspector.onResizePointerUp}
        >
          <GripVertical className="text-muted-foreground/50 group-hover:text-muted-foreground mt-2 size-3.5 shrink-0" />
        </div>
        <aside className="battle-roster-master__detail flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden border-l">
          <div className="flex items-center justify-between gap-2 px-2 py-1">
            <span className="text-muted-foreground text-[11px] font-semibold tracking-wide uppercase">
              Inspector
            </span>
            {hasSelection ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-6 px-1.5 text-[10px]"
                onClick={() => rosterActions.setSelection(null)}
              >
                Clear
              </Button>
            ) : null}
          </div>
          {inspectorPanel}
        </aside>
      </div>
    </div>
  );
}
