import { useMemo } from 'react';

import { BeastformSection } from '@/components/beastform/beastform-section';
import { CharacterNotesDisplay } from '@/components/character-notes/character-notes-display';
import { CharacterHeroBanner } from '@/components/character-sheet/character-hero-banner';
import { CustomFeaturesDisplay } from '@/components/custom-features/custom-features-display';
import { DeathMoveModal } from '@/components/death-move';
import { InventoryDisplay } from '@/components/inventory';
import { LevelHistoryDisplay } from '@/components/level-history/level-history-display';
import { LoadoutDisplay } from '@/components/loadout-selector';
import { SessionTracker } from '@/components/session-tracker/session-tracker';
import { SheetSectionGuard } from '@/components/shared/sheet-section-guard';
import { ShopButton } from '@/components/shop';
import { getSubclassByName } from '@/lib/data/classes/lookup';
import { CompanionSection } from '../companion-section';
import { createRestHandler } from '../demo-handlers';
import type { TabProps } from '../demo-types';
import { useDeathMoveHandler } from '../use-death-move-handler';
import { RestGrid } from './combat-rest-grid';
import {
  AncestryClassGrid,
  ExperiencesEquipmentGrid,
  GoldConditionsGrid,
  HopeScoresThresholdsGrid,
  IdentityProgressionGrid,
  TraitsScoresGrid,
} from './overview-grids';

export function OverviewTab({
  state,
  handlers,
  isHydrated,
  pushUndo,
  shopSettings,
  campaignName,
}: TabProps) {
  const hasCompanionFeature = useMemo(() => {
    const hasCompanionFlag = (
      value: unknown
    ): value is { companion?: boolean } =>
      Boolean(value && typeof value === 'object' && 'companion' in value);
    const selection = state.classSelection;
    if (!selection?.className || !selection?.subclassName) return false;
    if (selection.isHomebrew && selection.homebrewClass) {
      const homebrewSubclass = selection.homebrewClass.subclasses.find(
        s => s.name === selection.subclassName
      );
      return Boolean(homebrewSubclass?.companion);
    }
    const subclass = getSubclassByName(
      selection.className,
      selection.subclassName
    );
    return hasCompanionFlag(subclass) && Boolean(subclass.companion);
  }, [state.classSelection]);

  const handleRest = useMemo(
    () =>
      createRestHandler({
        resources: state.resources,
        hopeWithScars: state.hopeWithScars,
        companion: state.companion,
        restState: state.restState,
        setResources: handlers.setResources,
        setHopeWithScars: handlers.setHopeWithScars,
        setCompanion: handlers.setCompanion,
        setRestState: handlers.setRestState,
      }),
    [state, handlers]
  );

  const handleExecuteDeathMove = useDeathMoveHandler({
    deathState: state.deathState,
    resources: state.resources,
    progressionLevel: state.progression.currentLevel,
    setDeathState: handlers.setDeathState,
    setResources: prev => handlers.setResources(prev(state.resources)),
  });

  return (
    <div className="space-y-4 pt-3 sm:space-y-6 sm:pt-4">
      <DeathMoveModal
        isOpen={state.deathState.deathMovePending}
        onClose={() =>
          handlers.setDeathState({
            ...state.deathState,
            deathMovePending: false,
          })
        }
        characterLevel={state.progression.currentLevel}
        characterName={state.identity.name}
        onExecuteMove={handleExecuteDeathMove}
      />

      <div className="animate-fade-up">
        <CharacterHeroBanner state={state} variant="full" />
      </div>

      {/* Core stats cluster */}
      <section className="character-sheet-cluster animate-fade-up stagger-1">
        <h3 className="character-sheet-cluster-title">Core Stats</h3>
        <div className="space-y-4">
          <IdentityProgressionGrid state={state} handlers={handlers} />
          <TraitsScoresGrid
            state={state}
            handlers={handlers}
            isHydrated={isHydrated}
          />
          <HopeScoresThresholdsGrid
            state={state}
            handlers={handlers}
            isHydrated={isHydrated}
          />
        </div>
      </section>

      {/* Heritage & identity */}
      <section className="character-sheet-cluster animate-fade-up stagger-2">
        <h3 className="character-sheet-cluster-title">Heritage & Class</h3>
        <AncestryClassGrid state={state} handlers={handlers} />
      </section>

      {/* Resources */}
      <section className="character-sheet-cluster animate-fade-up stagger-3">
        <h3 className="character-sheet-cluster-title">Resources</h3>
        <GoldConditionsGrid
          state={state}
          handlers={handlers}
          shopSettings={shopSettings}
        />
      </section>

      {/* Optional class features */}
      <section className="character-sheet-cluster animate-fade-up stagger-4">
        <h3 className="character-sheet-cluster-title">Class Features</h3>
        <div className="space-y-4">
          <CompanionSection
            hasCompanionFeature={hasCompanionFeature}
            companionEnabled={state.companionEnabled}
            companion={state.companion}
            setCompanion={handlers.setCompanion}
            setCompanionEnabled={handlers.setCompanionEnabled}
          />
          <BeastformSection state={state} handlers={handlers} />
        </div>
      </section>

      {/* Gear */}
      <section className="character-sheet-cluster animate-fade-up stagger-5">
        <h3 className="character-sheet-cluster-title">Gear & Loadout</h3>
        <div className="space-y-4">
          <ExperiencesEquipmentGrid state={state} handlers={handlers} />
          <LoadoutDisplay
            selection={state.loadout}
            onChange={handlers.setLoadout}
            classDomains={state.classSelection?.domains ?? ['Arcana', 'Codex']}
            tier={state.progression.currentTier as '1' | '2-4' | '5-7' | '8-10'}
          />
          <InventoryDisplay
            inventory={state.inventory}
            onChange={handlers.setInventory}
            shopSlot={
              shopSettings ? (
                <ShopButton
                  gold={state.gold}
                  setGold={handlers.setGold}
                  inventory={state.inventory}
                  setInventory={handlers.setInventory}
                  pushUndo={pushUndo}
                  shopSettings={shopSettings}
                  campaignName={campaignName}
                />
              ) : undefined
            }
          />
        </div>
      </section>

      {/* Journal & progression extras */}
      <section className="character-sheet-cluster animate-fade-up stagger-6">
        <h3 className="character-sheet-cluster-title">Journal & Extras</h3>
        <div className="space-y-4">
          <SheetSectionGuard section="rest" preferences={state.quickView}>
            <RestGrid state={state} onRest={handleRest} />
          </SheetSectionGuard>

          <SheetSectionGuard
            section="levelHistory"
            preferences={state.quickView}
          >
            <LevelHistoryDisplay
              entries={state.leveling}
              currentLevel={state.progression.currentLevel}
            />
          </SheetSectionGuard>

          <SheetSectionGuard
            section="customFeatures"
            preferences={state.quickView}
          >
            <CustomFeaturesDisplay
              features={state.customFeatures}
              onChange={handlers.setCustomFeatures}
            />
          </SheetSectionGuard>

          <div className="grid gap-3 sm:gap-4 sm:gap-6 md:h-112 md:grid-cols-2">
            <SheetSectionGuard section="sessions" preferences={state.quickView}>
              <SessionTracker
                sessions={state.sessions}
                currentSessionId={state.currentSessionId}
                onChange={handlers.setSessions}
              />
            </SheetSectionGuard>
            <SheetSectionGuard section="notes" preferences={state.quickView}>
              <CharacterNotesDisplay
                notes={state.notes}
                onChange={handlers.setNotes}
              />
            </SheetSectionGuard>
          </div>
        </div>
      </section>
    </div>
  );
}
