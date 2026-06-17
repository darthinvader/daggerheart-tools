import { CompanionSection } from '@/components/demo/companion-section';
import {
  CompanionStudioBody,
  type CompanionStudioVariant,
} from '@/components/demo/companion-studio-parts';
import type { TabProps } from '@/components/demo/demo-types';
import type { RestStudioSurface } from '@/components/rest/rest-studio-context';
import {
  StudioPanelRoot,
  StudioPanelShell,
} from '@/components/shared/studio-panel-shell';

type CompanionPanelProps = Pick<TabProps, 'state' | 'handlers'> & {
  surface?: RestStudioSurface;
  hasCompanionFeature: boolean;
  variant: CompanionStudioVariant;
};

function CompanionStudioPanel({
  state,
  handlers,
  surface,
  hasCompanionFeature,
  variant,
}: CompanionPanelProps) {
  return (
    <StudioPanelShell
      namespace="companion"
      subsection={variant}
      surface={surface}
      scrollClassName="companion-studio-scroll"
      dataTierAttr="data-companion-tier"
    >
      <CompanionStudioBody variant={variant} surface={surface}>
        <CompanionSection
          hasCompanionFeature={hasCompanionFeature}
          companionEnabled={state.companionEnabled}
          companion={state.companion}
          setCompanion={handlers.setCompanion}
          setCompanionEnabled={handlers.setCompanionEnabled}
          variant={variant}
          hideShell
        />
      </CompanionStudioBody>
    </StudioPanelShell>
  );
}

export function CompanionProfilePanel(
  props: Omit<CompanionPanelProps, 'variant'>
) {
  return (
    <StudioPanelRoot surface={props.surface}>
      <CompanionStudioPanel {...props} variant="profile" />
    </StudioPanelRoot>
  );
}

export function CompanionStressPanel(
  props: Omit<CompanionPanelProps, 'variant'>
) {
  return (
    <StudioPanelRoot surface={props.surface}>
      <CompanionStudioPanel {...props} variant="stress" />
    </StudioPanelRoot>
  );
}

export function CompanionTrainingPanel(
  props: Omit<CompanionPanelProps, 'variant'>
) {
  return (
    <StudioPanelRoot surface={props.surface}>
      <CompanionStudioPanel {...props} variant="training" />
    </StudioPanelRoot>
  );
}
