import { useCallback, useState } from 'react';

import { PlayRestShortcut } from '@/components/character-sheet/sections/play-rest-shortcut';
import { PlayTraitsPanel } from '@/components/character-sheet/sections/play-traits-panel';
import {
  CharacterDeathMoveModal,
  useRestHandler,
} from '@/components/character-sheet/sections/shared';
import { QuickFlowShell } from '@/components/character-sheet/sheet-flow-layout';
import type {
  CharacterSheetHandlers,
  CharacterSheetState,
} from '@/components/character-sheet/types';
import { GameActions } from '@/components/game-actions/game-actions';
import { SheetSectionGuard } from '@/components/shared/sheet-section-guard';
import { useCompactSheet } from '@/hooks/use-compact-sheet';
import type { ActiveEffect } from '@/lib/schemas/equipment';
import {
  isQuickViewSectionEnabled,
  type QuickViewSections,
} from '@/lib/schemas/quick-view';

import { QuickActiveEffects } from './quick-active-effects';
import { QuickBeastformStrip } from './quick-beastform-strip';
import { QuickCombatSummary } from './quick-combat-summary';
import { QuickSection } from './quick-section';
import { QuickStatusBanner } from './quick-status-banner';
import {
  QuickViewCombatBlocks,
  QuickViewGearBlocks,
  QuickViewHeroSection,
  QuickViewIdentityBlocks,
  QuickViewSessionBlocks,
} from './quick-view-sections';

interface QuickViewTabProps {
  state: CharacterSheetState;
  handlers: CharacterSheetHandlers;
}

type QuickSectionKey = keyof QuickViewSections;

export function QuickViewTab({ state, handlers }: QuickViewTabProps) {
  const isMobile = useCompactSheet();
  const hasCompanion = !!(state.companionEnabled && state.companion);
  const bonusHopeSlots = state.companion?.training.lightInTheDark ? 1 : 0;
  const handleRest = useRestHandler(state, handlers);
  const [mobileOpen, setMobileOpen] = useState<
    Partial<Record<QuickSectionKey, boolean>>
  >({});

  const isSectionOpen = useCallback(
    (id: QuickSectionKey) => {
      if (!isMobile) return true;
      if (id in mobileOpen) return mobileOpen[id] ?? true;
      return isQuickViewSectionEnabled(state.quickView, id);
    },
    [isMobile, mobileOpen, state.quickView]
  );

  const handleToggleSection = useCallback((id: QuickSectionKey) => {
    setMobileOpen(prev => ({
      ...prev,
      [id]: !(prev[id] ?? true),
    }));
  }, []);

  const handleRemoveEffect = useCallback(
    (effectId: string) => {
      const updated = (state.activeEffects ?? []).filter(
        (e: ActiveEffect) => e.id !== effectId
      );
      handlers.setActiveEffects(updated);
    },
    [state.activeEffects, handlers]
  );

  const hpPercent =
    state.resources.hp.max > 0
      ? state.resources.hp.current / state.resources.hp.max
      : 1;
  const isDanger = hpPercent <= 0.25 && state.resources.hp.current > 0;

  const sectionProps = {
    state,
    handlers,
    isMobile,
    isSectionOpen,
    onToggle: handleToggleSection,
  };

  const showCombatSummary =
    isQuickViewSectionEnabled(state.quickView, 'coreScores') ||
    isQuickViewSectionEnabled(state.quickView, 'thresholds');

  return (
    <QuickFlowShell danger={isDanger}>
      <CharacterDeathMoveModal state={state} handlers={handlers} />

      <QuickStatusBanner
        deathState={state.deathState}
        hpCurrent={state.resources.hp.current}
        hpMax={state.resources.hp.max}
        stressCurrent={state.resources.stress.current}
        stressMax={state.resources.stress.max}
      />

      <SheetSectionGuard section="activeEffects" preferences={state.quickView}>
        <QuickActiveEffects
          effects={state.activeEffects ?? []}
          onRemove={handleRemoveEffect}
        />
      </SheetSectionGuard>

      {isQuickViewSectionEnabled(state.quickView, 'beastform') ? (
        <QuickBeastformStrip beastform={state.beastform} />
      ) : null}

      <QuickViewHeroSection {...sectionProps} bonusHopeSlots={bonusHopeSlots} />

      {showCombatSummary ? (
        <QuickCombatSummary
          coreScores={state.coreScores}
          thresholds={state.thresholds}
        />
      ) : null}

      {isQuickViewSectionEnabled(state.quickView, 'traits') ? (
        <QuickSection
          id="traits"
          label="Traits"
          icon="traits"
          isOpen={isSectionOpen('traits')}
          isMobile={isMobile}
          onToggle={handleToggleSection}
          className="quick-flow-block"
        >
          <PlayTraitsPanel state={state} handlers={handlers} compact />
        </QuickSection>
      ) : null}

      <QuickViewCombatBlocks {...sectionProps} />
      <QuickViewIdentityBlocks {...sectionProps} />
      <QuickViewSessionBlocks {...sectionProps} hasCompanion={hasCompanion} />
      <QuickViewGearBlocks {...sectionProps} />

      <section className="quick-flow-block quick-flow-actions">
        <SheetSectionGuard section="rest" preferences={state.quickView}>
          <PlayRestShortcut
            state={state}
            handlers={handlers}
            onRest={handleRest}
          />
        </SheetSectionGuard>
        <SheetSectionGuard section="gameActions" preferences={state.quickView}>
          <GameActions
            state={{
              currentStress: state.resources.stress.current,
              maxStress: state.resources.stress.max,
              currentHope: state.hopeWithScars.current,
              tagTeamUsedThisSession:
                state.restState?.tagTeamUsedThisSession ?? false,
            }}
            callbacks={{
              onStressChange: newStress => {
                handlers.setResources({
                  ...state.resources,
                  stress: { ...state.resources.stress, current: newStress },
                });
              },
              onHopeChange: newHope => {
                handlers.setHopeWithScars({
                  ...state.hopeWithScars,
                  current: newHope,
                });
              },
              onTagTeamUsed: () => {
                handlers.setRestState({
                  ...state.restState,
                  tagTeamUsedThisSession: true,
                });
              },
            }}
          />
        </SheetSectionGuard>
      </section>
    </QuickFlowShell>
  );
}
