import {
  CompanionStudioBody,
  type CompanionStudioVariant,
} from '@/components/character-sheet/companion-studio-parts';
import type { TabProps } from '@/components/character-sheet/types';
import { useEnsureCompanionDefault } from '@/components/character-sheet/use-ensure-section-defaults';
import { CompanionDisplay } from '@/components/companion/companion-display';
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
  const showCompanion =
    hasCompanionFeature || state.companionEnabled || !!state.companion;

  useEnsureCompanionDefault(
    showCompanion,
    state.companion,
    handlers.setCompanion
  );

  return (
    <StudioPanelShell
      namespace="companion"
      subsection={variant}
      surface={surface}
      scrollClassName="companion-studio-scroll"
      dataTierAttr="data-companion-tier"
    >
      <CompanionStudioBody variant={variant} surface={surface}>
        {showCompanion ? (
          <CompanionDisplay
            companion={state.companion}
            onChange={handlers.setCompanion}
            isHomebrew={!hasCompanionFeature}
            variant={variant}
            hideShell
            studioMode
            onDisable={
              hasCompanionFeature
                ? undefined
                : () => {
                    handlers.setCompanion(undefined);
                    handlers.setCompanionEnabled(false);
                  }
            }
          />
        ) : null}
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
