import type { TabProps } from '@/components/character-sheet/types';
import type { RestStudioSurface } from '@/components/rest/rest-studio-context';
import {
  StudioPanelRoot,
  StudioPanelShell,
} from '@/components/shared/studio-panel-shell';

import {
  IdentityReadEditSurface,
  IdentityStudioBody,
  type IdentityStudioSubsection,
} from './identity-studio-parts';
import { useIdentityStudioCore } from './use-identity-studio-core';

type IdentityPanelProps = Pick<TabProps, 'state' | 'handlers'> & {
  surface?: RestStudioSurface;
};

function IdentityHeritageStudioBody({
  subsection,
  surface,
  state,
  handlers,
}: IdentityPanelProps & { subsection: IdentityStudioSubsection }) {
  const core = useIdentityStudioCore(subsection, { state, handlers }, true);

  if (core.editing) {
    return (
      <div className="identity-heritage-subsection">
        <IdentityReadEditSurface core={core} />
      </div>
    );
  }

  return (
    <IdentityStudioBody subsection={subsection} surface={surface}>
      <IdentityReadEditSurface core={core} />
    </IdentityStudioBody>
  );
}

function makeIdentityPanel(
  subsection: IdentityStudioSubsection,
  scrollClass: string
) {
  return function IdentityPanel(props: IdentityPanelProps) {
    return (
      <StudioPanelRoot surface={props.surface}>
        <StudioPanelShell
          namespace="identity"
          subsection={subsection}
          surface={props.surface}
          scrollClassName={scrollClass}
          dataTierAttr="data-identity-tier"
        >
          <IdentityHeritageStudioBody {...props} subsection={subsection} />
        </StudioPanelShell>
      </StudioPanelRoot>
    );
  };
}

export const IdentityProfilePanel = makeIdentityPanel(
  'profile',
  'identity-profile-scroll'
);

export const IdentityBackgroundPanel = makeIdentityPanel(
  'background',
  'identity-background-scroll'
);

export const IdentityConnectionsPanel = makeIdentityPanel(
  'connections',
  'identity-connections-scroll'
);
