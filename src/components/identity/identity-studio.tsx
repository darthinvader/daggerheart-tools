import type { TabProps } from '@/components/demo/demo-types';
import type { RestStudioSurface } from '@/components/rest/rest-studio-context';

import {
  IdentityStudioPanelRoot,
  IdentityStudioPanelShell,
  type IdentityStudioSubsection,
} from './identity-studio-panel-shell';
import {
  IdentityReadEditSurface,
  IdentityStudioBody,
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
      <IdentityStudioPanelRoot surface={props.surface}>
        <IdentityStudioPanelShell
          subsection={subsection}
          surface={props.surface}
          scrollClassName={scrollClass}
        >
          <IdentityHeritageStudioBody {...props} subsection={subsection} />
        </IdentityStudioPanelShell>
      </IdentityStudioPanelRoot>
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
