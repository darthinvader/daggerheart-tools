import type { TabProps } from '@/components/demo/demo-types';
import {
  IdentityForm,
  type IdentityFormSection,
} from '@/components/identity-editor/identity-form';
import type { RestStudioSurface } from '@/components/rest/rest-studio-context';

import {
  IdentityStudioPanelRoot,
  IdentityStudioPanelShell,
  type IdentityStudioSubsection,
} from './identity-studio-panel-shell';
import { IdentityStudioHeader } from './identity-studio-parts';

type IdentityPanelProps = Pick<TabProps, 'state' | 'handlers'> & {
  surface?: RestStudioSurface;
  sections: IdentityFormSection[];
};

function IdentityPanelBody({
  state,
  handlers,
  surface,
  sections,
  subsection,
}: IdentityPanelProps & { subsection: IdentityStudioSubsection }) {
  return (
    <div className="identity-studio-body">
      <IdentityStudioHeader subsection={subsection} flow={surface === 'flow'} />
      <IdentityForm
        defaultValues={state.identity}
        onSubmit={handlers.setIdentity}
        hideButtons
        liveSave
        sections={sections}
        classSelectionName={state.classSelection?.className}
      />
    </div>
  );
}

function makeIdentityPanel(
  subsection: IdentityStudioSubsection,
  sections: IdentityFormSection[],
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
          <IdentityPanelBody
            {...props}
            subsection={subsection}
            sections={sections}
          />
        </IdentityStudioPanelShell>
      </IdentityStudioPanelRoot>
    );
  };
}

export const IdentityProfilePanel = makeIdentityPanel(
  'profile',
  ['basic', 'appearance'],
  'identity-profile-scroll'
);

export const IdentityBackgroundPanel = makeIdentityPanel(
  'background',
  ['background', 'classBackground', 'startingItem'],
  'identity-background-scroll'
);

export const IdentityConnectionsPanel = makeIdentityPanel(
  'connections',
  ['connections'],
  'identity-connections-scroll'
);
