import { type ReactNode } from 'react';

import type { RestStudioSurface } from '@/components/rest/rest-studio-context';
import {
  StudioPanelRoot,
  StudioPanelShell,
  useStudioPanelLayout,
} from '@/components/shared/studio-panel-shell';

export type IdentityStudioSubsection = 'profile' | 'background' | 'connections';

export const useIdentityStudioPanelLayout = useStudioPanelLayout;

export function IdentityStudioPanelShell({
  subsection,
  surface,
  scrollClassName,
  className,
  children,
}: {
  subsection: IdentityStudioSubsection;
  surface?: RestStudioSurface;
  scrollClassName?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <StudioPanelShell
      namespace="identity"
      subsection={subsection}
      surface={surface}
      scrollClassName={scrollClassName}
      className={className}
      dataTierAttr="data-identity-tier"
    >
      {children}
    </StudioPanelShell>
  );
}

export const IdentityStudioPanelRoot = StudioPanelRoot;
