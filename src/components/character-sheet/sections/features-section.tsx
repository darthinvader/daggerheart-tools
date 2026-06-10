import { AncestryDisplay } from '@/components/ancestry-selector';
import { ClassDisplay } from '@/components/class-selector';
import { CommunityDisplay } from '@/components/community-selector';
import { CustomFeaturesDisplay } from '@/components/custom-features/custom-features-display';
import type { TabProps } from '@/components/demo/demo-types';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useCompactSheet } from '@/hooks/use-compact-sheet';
import { FEATURES_ZONES } from '@/lib/character-sheet/section-zones';

import {
  SheetFlowRail,
  SheetFlowSurface,
  SheetFlowZone,
  SheetFlowZones,
} from '../section-layout';
import { SheetFeatureToggles } from '../sheet-feature-toggles';
import { useHasCompanionFeature } from './shared';

const FEATURES_RAIL = [
  { id: FEATURES_ZONES.class, label: 'Class' },
  { id: FEATURES_ZONES.ancestry, label: 'Ancestry' },
  { id: FEATURES_ZONES.community, label: 'Community' },
  { id: 'sheet-features', label: 'Sheet' },
  { id: FEATURES_ZONES.custom, label: 'Custom' },
] as const;

const FEATURE_HINT =
  'Change heritage picks in Stats. Toggle and edit feature text here.';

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
  const isCompact = useCompactSheet();
  const hasNativeCompanion = useHasCompanionFeature(props.state.classSelection);
  const isNativeDruid =
    (props.state.classSelection?.className ?? '').toLowerCase() === 'druid';

  if (isCompact) {
    const { state, handlers } = props;
    return (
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
            <CustomFeaturesDisplay
              features={props.state.customFeatures}
              onChange={props.handlers.setCustomFeatures}
            />
          </SheetFlowZone>
        </SheetFlowZones>
      </SheetFlowSurface>
    );
  }

  return (
    <Tabs
      defaultValue="class"
      className="sheet-section sheet-section-features flex min-h-0 flex-col"
    >
      <TabsList className="sheet-section-features-tabs">
        <TabsTrigger value="class">Class</TabsTrigger>
        <TabsTrigger value="ancestry">Ancestry</TabsTrigger>
        <TabsTrigger value="community">Community</TabsTrigger>
        <TabsTrigger value="sheet">Sheet</TabsTrigger>
        <TabsTrigger value="custom">Custom</TabsTrigger>
      </TabsList>
      <div className="sheet-section-features-body">
        <TabsContent value="class">
          <ClassFeaturesPanel {...props} />
        </TabsContent>
        <TabsContent value="ancestry">
          <AncestryFeaturesPanel {...props} />
        </TabsContent>
        <TabsContent value="community">
          <CommunityFeaturesPanel {...props} />
        </TabsContent>
        <TabsContent value="sheet">
          <SheetFeatureToggles
            beastformEnabled={props.state.beastformEnabled}
            companionEnabled={props.state.companionEnabled}
            onBeastformEnabledChange={props.handlers.setBeastformEnabled}
            onCompanionEnabledChange={props.handlers.setCompanionEnabled}
            isNativeDruid={isNativeDruid}
            hasNativeCompanion={hasNativeCompanion}
          />
        </TabsContent>
        <TabsContent value="custom">
          <CustomFeaturesDisplay
            features={props.state.customFeatures}
            onChange={props.handlers.setCustomFeatures}
          />
        </TabsContent>
      </div>
    </Tabs>
  );
}
