import { useMemo } from 'react';

import { AncestryDisplay } from '@/components/ancestry-selector';
import { ClassDisplay } from '@/components/class-selector';
import { CommunityDisplay } from '@/components/community-selector';
import { CustomFeaturesEditor } from '@/components/custom-features/custom-features-display';
import type { TabProps } from '@/components/demo/demo-types';
import { FEATURES_ZONES } from '@/lib/character-sheet/section-zones';

import {
  SheetFlowRail,
  SheetFlowSurface,
  SheetFlowZone,
  SheetFlowZones,
} from '../section-layout';
import { SheetFeatureToggles } from '../sheet-feature-toggles';
import { CombatPanel } from './combat-panel-ui';
import { useHasCompanionFeature } from './shared';
import { SheetSectionGridShell } from './sheet-section-grid-shell';

const FEATURES_RAIL = [
  { id: FEATURES_ZONES.class, label: 'Class' },
  { id: FEATURES_ZONES.ancestry, label: 'Ancestry' },
  { id: FEATURES_ZONES.community, label: 'Community' },
  { id: 'sheet-features', label: 'Sheet' },
  { id: FEATURES_ZONES.custom, label: 'Custom' },
] as const;

const FEATURE_HINT =
  'Change ancestry, community, and class in Stats. Toggle and edit feature text here.';

function ClassFeaturesPanel({ state, handlers }: TabProps) {
  return (
    <>
      <p className="sheet-section-features-hint">{FEATURE_HINT}</p>
      <ClassDisplay
        selection={state.classSelection}
        onChange={handlers.setClassSelection}
        unlockedSubclassFeatures={state.unlockedSubclassFeatures}
        featuresOnly
        buildMode
      />
    </>
  );
}

function AncestryFeaturesPanel({ state, handlers }: TabProps) {
  return (
    <>
      <p className="sheet-section-features-hint">{FEATURE_HINT}</p>
      <AncestryDisplay
        selection={state.ancestry}
        onChange={handlers.setAncestry}
        featuresOnly
        buildMode
      />
    </>
  );
}

function CommunityFeaturesPanel({ state, handlers }: TabProps) {
  return (
    <>
      <p className="sheet-section-features-hint">{FEATURE_HINT}</p>
      <CommunityDisplay
        selection={state.community}
        onChange={handlers.setCommunity}
        featuresOnly
        buildMode
      />
    </>
  );
}

function SheetFeaturesPanel({ state, handlers }: TabProps) {
  const hasNativeCompanion = useHasCompanionFeature(state.classSelection);
  const isNativeDruid =
    (state.classSelection?.className ?? '').toLowerCase() === 'druid';

  return (
    <SheetFeatureToggles
      beastformEnabled={state.beastformEnabled}
      companionEnabled={state.companionEnabled}
      onBeastformEnabledChange={handlers.setBeastformEnabled}
      onCompanionEnabledChange={handlers.setCompanionEnabled}
      isNativeDruid={isNativeDruid}
      hasNativeCompanion={hasNativeCompanion}
    />
  );
}

/** Build: class, ancestry, community, and custom ability editors. */
export function FeaturesSection(props: TabProps) {
  const { state, handlers } = props;

  const panels = useMemo(
    () => ({
      class: (
        <CombatPanel>
          <ClassFeaturesPanel state={state} handlers={handlers} />
        </CombatPanel>
      ),
      ancestry: (
        <CombatPanel>
          <AncestryFeaturesPanel state={state} handlers={handlers} />
        </CombatPanel>
      ),
      community: (
        <CombatPanel>
          <CommunityFeaturesPanel state={state} handlers={handlers} />
        </CombatPanel>
      ),
      'sheet-toggles': (
        <CombatPanel>
          <SheetFeaturesPanel state={state} handlers={handlers} />
        </CombatPanel>
      ),
      custom: (
        <CustomFeaturesEditor
          features={state.customFeatures}
          onChange={handlers.setCustomFeatures}
        />
      ),
    }),
    [state, handlers]
  );

  const mobile = (
    <SheetFlowSurface>
      <SheetFlowRail items={[...FEATURES_RAIL]} />
      <SheetFlowZones>
        <SheetFlowZone
          id={FEATURES_ZONES.class}
          title="Class abilities"
          hint="Toggle and review class and subclass features"
          variant="lite"
          defaultOpen
        >
          <ClassFeaturesPanel state={state} handlers={handlers} />
        </SheetFlowZone>
        <SheetFlowZone
          id={FEATURES_ZONES.ancestry}
          title="Ancestry features"
          hint="Primary and secondary ancestry abilities"
          variant="lite"
        >
          <AncestryFeaturesPanel state={state} handlers={handlers} />
        </SheetFlowZone>
        <SheetFlowZone
          id={FEATURES_ZONES.community}
          title="Community feature"
          hint="Community ability toggle and text"
          variant="lite"
        >
          <CommunityFeaturesPanel state={state} handlers={handlers} />
        </SheetFlowZone>
        <SheetFlowZone
          id="sheet-features"
          title="Sheet sections"
          hint="Companion and beastform combat panels"
          variant="lite"
        >
          <SheetFeaturesPanel state={state} handlers={handlers} />
        </SheetFlowZone>
        <SheetFlowZone
          id={FEATURES_ZONES.custom}
          title="Custom features"
          hint="Homebrew abilities and unlocks"
          variant="lite"
        >
          <CustomFeaturesEditor
            features={state.customFeatures}
            onChange={handlers.setCustomFeatures}
          />
        </SheetFlowZone>
      </SheetFlowZones>
    </SheetFlowSurface>
  );

  return (
    <SheetSectionGridShell
      sectionId="features"
      state={state}
      handlers={handlers}
      panels={panels}
      mobile={mobile}
    />
  );
}
