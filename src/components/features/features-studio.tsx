import type { ReactNode } from 'react';

import { BuildCustomFeaturesEditor } from '@/components/character-sheet/sections/build-combat-editors';
import { useHasCompanionFeature } from '@/components/character-sheet/sections/shared';
import { SheetFeatureToggles } from '@/components/character-sheet/sheet-feature-toggles';
import type { TabProps } from '@/components/character-sheet/types';
import type { RestStudioSurface } from '@/components/rest/rest-studio-context';
import {
  StudioPanelRoot,
  StudioPanelShell,
} from '@/components/shared/studio-panel-shell';
import { FeaturesStudioBody } from './features-studio-parts';

type FeaturesPanelProps = Pick<TabProps, 'state' | 'handlers'> & {
  surface?: RestStudioSurface;
};

function FeaturesSheetSectionsBody({
  state,
  handlers,
  surface,
}: FeaturesPanelProps) {
  const hasNativeCompanion = useHasCompanionFeature(state.classSelection);
  const isNativeDruid =
    (state.classSelection?.className ?? '').toLowerCase() === 'druid';

  return (
    <FeaturesStudioBody subsection="sheet-toggles" surface={surface}>
      <SheetFeatureToggles
        beastformEnabled={state.beastformEnabled}
        companionEnabled={state.companionEnabled}
        onBeastformEnabledChange={handlers.setBeastformEnabled}
        onCompanionEnabledChange={handlers.setCompanionEnabled}
        isNativeDruid={isNativeDruid}
        hasNativeCompanion={hasNativeCompanion}
        showHint={false}
      />
    </FeaturesStudioBody>
  );
}

function FeaturesCustomBody({ state, handlers, surface }: FeaturesPanelProps) {
  return (
    <FeaturesStudioBody subsection="custom" surface={surface}>
      <BuildCustomFeaturesEditor
        features={state.customFeatures}
        onChange={handlers.setCustomFeatures}
        bare
      />
    </FeaturesStudioBody>
  );
}

function makeFeaturesPanel(
  subsection: 'sheet-toggles' | 'custom',
  Body: (props: FeaturesPanelProps) => ReactNode,
  scrollClass: string
) {
  return function FeaturesPanel(props: FeaturesPanelProps) {
    return (
      <StudioPanelRoot surface={props.surface}>
        <StudioPanelShell
          namespace="features"
          subsection={subsection}
          surface={props.surface}
          scrollClassName={scrollClass}
          dataTierAttr="data-features-tier"
        >
          <Body {...props} />
        </StudioPanelShell>
      </StudioPanelRoot>
    );
  };
}

export const FeaturesSheetSectionsPanel = makeFeaturesPanel(
  'sheet-toggles',
  FeaturesSheetSectionsBody,
  'features-sheet-scroll'
);

export const FeaturesCustomPanel = makeFeaturesPanel(
  'custom',
  FeaturesCustomBody,
  'features-custom-scroll'
);
