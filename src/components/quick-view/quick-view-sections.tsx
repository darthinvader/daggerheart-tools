import type { DemoHandlers, DemoState } from '@/components/demo/demo-types';
import { usePlayLoadoutHandlers } from '@/components/loadout-selector/use-play-loadout-handlers';
import { CharacterSectionLink } from '@/components/shared/character-section-link';
import {
  CHARACTER_BUILD_ZONES,
  GEAR_ZONES,
} from '@/lib/character-sheet/section-zones';
import {
  isQuickViewSectionEnabled,
  type QuickViewSections,
} from '@/lib/schemas/quick-view';

import { QuickAncestryInfo } from './quick-ancestry-info';
import { QuickClassInfo } from './quick-class-info';
import { QuickCommunityInfo } from './quick-community-info';
import { QuickCompanionInfo } from './quick-companion-info';
import { QuickConditionsInfo } from './quick-conditions-info';
import { QuickCoreScoresInfo } from './quick-core-scores-info';
import { QuickEquipmentInfo } from './quick-equipment-info';
import { QuickExperiencesInfo } from './quick-experiences-info';
import { QuickGoldInfo } from './quick-gold-info';
import { QuickInventoryInfo } from './quick-inventory-info';
import { QuickLoadoutInfo } from './quick-loadout-info';
import { QuickSection } from './quick-section';
import { QuickThresholdsInfo } from './quick-thresholds-info';
import { QuickVitalsInfo } from './quick-vitals-info';

type QuickSectionKey = keyof QuickViewSections;

interface SectionProps {
  state: DemoState;
  handlers: DemoHandlers;
  isMobile: boolean;
  isSectionOpen: (id: QuickSectionKey) => boolean;
  onToggle: (id: QuickSectionKey) => void;
}

function SectionEditLink({
  section,
  zoneId,
  label,
}: {
  section: 'character' | 'gear' | 'stats' | 'session';
  zoneId?: string;
  label: string;
}) {
  return (
    <CharacterSectionLink
      section={section}
      zoneId={zoneId}
      label={label}
      variant="footer"
    />
  );
}

/** Vitals hero — always visible on mobile quick dashboard. */
export function QuickViewHeroSection({
  state,
  handlers,
  bonusHopeSlots,
}: SectionProps & { bonusHopeSlots: number }) {
  if (!isQuickViewSectionEnabled(state.quickView, 'vitals')) return null;

  const handleResourcesChange: typeof handlers.setResources = resources => {
    handlers.setResources(resources);
    if (resources.hp.current <= 0) {
      handlers.setDeathState({
        ...state.deathState,
        deathMovePending: true,
      });
    }
  };

  return (
    <section className="quick-flow-hero">
      <QuickVitalsInfo
        resources={state.resources}
        hopeState={state.hopeWithScars}
        onResourcesChange={handleResourcesChange}
        onHopeChange={handlers.setHopeWithScars}
        bonusHopeSlots={bonusHopeSlots}
        conditions={state.conditions}
        onConditionsChange={handlers.setConditions}
      />
    </section>
  );
}

/** Combat scores — read-only at table; edit thresholds in Gear/Stats if needed. */
export function QuickViewCombatBlocks({
  state,
  isMobile,
  isSectionOpen,
  onToggle,
}: Omit<SectionProps, 'handlers'>) {
  const showCore = isQuickViewSectionEnabled(state.quickView, 'coreScores');
  const showThresholds = isQuickViewSectionEnabled(
    state.quickView,
    'thresholds'
  );
  if (!showCore && !showThresholds) return null;

  return (
    <div className="quick-section-group">
      <div className="grid grid-cols-1 items-stretch gap-3 sm:grid-cols-2">
        {showCore ? (
          <QuickSection
            id="coreScores"
            label="Core scores"
            icon="combat"
            isOpen={isSectionOpen('coreScores')}
            isMobile={isMobile}
            onToggle={onToggle}
            className="quick-flow-block"
          >
            <QuickCoreScoresInfo scores={state.coreScores} />
          </QuickSection>
        ) : null}
        {showThresholds ? (
          <QuickSection
            id="thresholds"
            label="Thresholds"
            icon="thresholds"
            isOpen={isSectionOpen('thresholds')}
            isMobile={isMobile}
            onToggle={onToggle}
            className="quick-flow-block"
          >
            <QuickThresholdsInfo thresholds={state.thresholds} />
          </QuickSection>
        ) : null}
      </div>
    </div>
  );
}

/** Heritage cards — read-only reference; edit in Character section. */
export function QuickViewIdentityBlocks({
  state,
  isMobile,
  isSectionOpen,
  onToggle,
}: Omit<SectionProps, 'handlers'>) {
  const showAncestry = isQuickViewSectionEnabled(state.quickView, 'ancestry');
  const showCommunity = isQuickViewSectionEnabled(state.quickView, 'community');
  const showClass = isQuickViewSectionEnabled(state.quickView, 'class');
  if (!showAncestry && !showCommunity && !showClass) return null;

  return (
    <div className="quick-section-group">
      <div className="grid grid-cols-1 items-stretch gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {showAncestry ? (
          <QuickSection
            id="ancestry"
            label="Ancestry"
            icon="ancestry"
            isOpen={isSectionOpen('ancestry')}
            isMobile={isMobile}
            onToggle={onToggle}
            className="quick-flow-block"
          >
            <QuickAncestryInfo selection={state.ancestry} />
            <SectionEditLink
              section="character"
              zoneId={CHARACTER_BUILD_ZONES.heritage}
              label="Edit heritage"
            />
          </QuickSection>
        ) : null}
        {showCommunity ? (
          <QuickSection
            id="community"
            label="Community"
            icon="community"
            isOpen={isSectionOpen('community')}
            isMobile={isMobile}
            onToggle={onToggle}
            className="quick-flow-block"
          >
            <QuickCommunityInfo selection={state.community} />
            <SectionEditLink
              section="character"
              zoneId={CHARACTER_BUILD_ZONES.heritage}
              label="Edit community"
            />
          </QuickSection>
        ) : null}
        {showClass ? (
          <QuickSection
            id="class"
            label="Class"
            icon="class"
            isOpen={isSectionOpen('class')}
            isMobile={isMobile}
            onToggle={onToggle}
            className="quick-flow-block"
          >
            <QuickClassInfo
              selection={state.classSelection}
              unlockedSubclassFeatures={state.unlockedSubclassFeatures}
            />
            <SectionEditLink
              section="character"
              zoneId={CHARACTER_BUILD_ZONES.heritage}
              label="Edit class"
            />
          </QuickSection>
        ) : null}
      </div>
    </div>
  );
}

/** Session-adjacent play state — gold inline; companion read-only with edit link. */
export function QuickViewSessionBlocks({
  state,
  handlers,
  isMobile,
  isSectionOpen,
  onToggle,
  hasCompanion,
}: SectionProps & { hasCompanion: boolean }) {
  const showGold = isQuickViewSectionEnabled(state.quickView, 'gold');
  const showConditions = isQuickViewSectionEnabled(
    state.quickView,
    'conditions'
  );
  const showCompanion =
    hasCompanion && isQuickViewSectionEnabled(state.quickView, 'companion');
  const showExperiences = isQuickViewSectionEnabled(
    state.quickView,
    'experiences'
  );
  if (!showGold && !showConditions && !showCompanion && !showExperiences) {
    return null;
  }

  return (
    <div className="quick-section-group">
      <div className="grid grid-cols-1 items-stretch gap-3 sm:grid-cols-2">
        {showGold ? (
          <QuickSection
            id="gold"
            label="Gold"
            icon="gold"
            isOpen={isSectionOpen('gold')}
            isMobile={isMobile}
            onToggle={onToggle}
            className="quick-flow-block"
          >
            <QuickGoldInfo gold={state.gold} onChange={handlers.setGold} />
          </QuickSection>
        ) : null}
        {showConditions ? (
          <QuickSection
            id="conditions"
            label="Conditions"
            icon="conditions"
            isOpen={isSectionOpen('conditions')}
            isMobile={isMobile}
            onToggle={onToggle}
            className="quick-flow-block"
          >
            <QuickConditionsInfo
              conditions={state.conditions}
              onChange={handlers.setConditions}
            />
          </QuickSection>
        ) : null}
      </div>

      {showCompanion ? (
        <QuickSection
          id="companion"
          label="Companion"
          icon="companion"
          isOpen={isSectionOpen('companion')}
          isMobile={isMobile}
          onToggle={onToggle}
          className="quick-flow-block"
        >
          <QuickCompanionInfo
            companion={state.companion}
            onChange={handlers.setCompanion}
          />
          <SectionEditLink
            section="character"
            zoneId={CHARACTER_BUILD_ZONES.companion}
            label="Edit companion"
          />
        </QuickSection>
      ) : null}

      {showExperiences ? (
        <QuickSection
          id="experiences"
          label="Experiences"
          icon="experiences"
          isOpen={isSectionOpen('experiences')}
          isMobile={isMobile}
          onToggle={onToggle}
          className="quick-flow-block"
        >
          <QuickExperiencesInfo experiences={state.experiences} />
          <SectionEditLink
            section="character"
            zoneId={CHARACTER_BUILD_ZONES.progression}
            label="Edit experiences"
          />
        </QuickSection>
      ) : null}
    </div>
  );
}

/** Fight gear — worn equipment read-only; inventory edits in Gear. */
export function QuickViewGearBlocks({
  state,
  handlers,
  isMobile,
  isSectionOpen,
  onToggle,
}: SectionProps) {
  const playLoadout = usePlayLoadoutHandlers(state, handlers);
  const showEquipment = isQuickViewSectionEnabled(state.quickView, 'equipment');
  const showLoadout = isQuickViewSectionEnabled(state.quickView, 'loadout');
  const showInventory = isQuickViewSectionEnabled(state.quickView, 'inventory');
  if (!showEquipment && !showLoadout && !showInventory) return null;

  return (
    <div className="quick-section-group">
      {showEquipment ? (
        <QuickSection
          id="equipment"
          label="Worn equipment"
          icon="equipment"
          isOpen={isSectionOpen('equipment')}
          isMobile={isMobile}
          onToggle={onToggle}
          className="quick-flow-block"
        >
          <QuickEquipmentInfo equipment={state.equipment} />
          <SectionEditLink
            section="gear"
            zoneId={GEAR_ZONES.kit}
            label="Edit equipment"
          />
        </QuickSection>
      ) : null}

      {showLoadout ? (
        <QuickSection
          id="loadout"
          label="Active loadout"
          icon="loadout"
          isOpen={isSectionOpen('loadout')}
          isMobile={isMobile}
          onToggle={onToggle}
          className="quick-flow-block"
        >
          <QuickLoadoutInfo
            selection={state.loadout}
            activeOnly
            cardUsage={state.cardUsage}
            onCardUsageChange={playLoadout.handleCardUsageChange}
            onSwapToVault={playLoadout.handleSwapToVault}
            onSwapToActive={playLoadout.handleSwapToActive}
            canSwapToActive={playLoadout.canSwapToActive}
          />
          <SectionEditLink
            section="stats"
            zoneId="stats-loadout"
            label="Full loadout"
          />
        </QuickSection>
      ) : null}

      {showInventory ? (
        <QuickSection
          id="inventory"
          label="Inventory"
          icon="inventory"
          isOpen={isSectionOpen('inventory')}
          isMobile={isMobile}
          onToggle={onToggle}
          className="quick-flow-block"
        >
          <QuickInventoryInfo
            inventory={state.inventory}
            onChange={handlers.setInventory}
          />
          <SectionEditLink
            section="gear"
            zoneId={GEAR_ZONES.kit}
            label="Full inventory"
          />
        </QuickSection>
      ) : null}
    </div>
  );
}
