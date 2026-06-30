import {
  BeastformActivePanel,
  BeastformControlsPanel,
} from '@/components/character-sheet/sections/beastform-grid-panels';
import type { TabProps } from '@/components/character-sheet/types';
import type { RestStudioSurface } from '@/components/rest/rest-studio-context';
import {
  StudioPanelRoot,
  StudioPanelShell,
} from '@/components/shared/studio-panel-shell';

import { BeastformStudioBody } from './beastform-studio-parts';

type BeastformPanelProps = TabProps & {
  surface?: RestStudioSurface;
  variant: 'controls' | 'active-form';
};

function BeastformStudioPanel({
  state,
  handlers,
  surface,
  variant,
}: BeastformPanelProps) {
  return (
    <StudioPanelShell
      namespace="beastform"
      subsection={variant}
      surface={surface}
      scrollClassName="beastform-studio-scroll"
      dataTierAttr="data-beastform-tier"
    >
      <BeastformStudioBody subsection={variant} surface={surface}>
        {variant === 'controls' ? (
          <BeastformControlsPanel state={state} handlers={handlers} />
        ) : (
          <BeastformActivePanel state={state} handlers={handlers} />
        )}
      </BeastformStudioBody>
    </StudioPanelShell>
  );
}

export function BeastformControlsStudioPanel(
  props: Omit<BeastformPanelProps, 'variant'>
) {
  return (
    <StudioPanelRoot surface={props.surface}>
      <BeastformStudioPanel {...props} variant="controls" />
    </StudioPanelRoot>
  );
}

export function BeastformActiveStudioPanel(
  props: Omit<BeastformPanelProps, 'variant'>
) {
  return (
    <StudioPanelRoot surface={props.surface}>
      <BeastformStudioPanel {...props} variant="active-form" />
    </StudioPanelRoot>
  );
}
