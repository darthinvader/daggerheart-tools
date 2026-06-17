import { type ReactNode } from 'react';

import type { RestStudioSurface } from '@/components/rest/rest-studio-context';
import {
  StudioPanelRoot,
  StudioPanelShell,
  useStudioPanelLayout,
} from '@/components/shared/studio-panel-shell';

export type FeaturesStudioSubsection = 'sheet-toggles' | 'custom';

export const useFeaturesStudioPanelLayout = useStudioPanelLayout;

export function FeaturesStudioPanelShell({
  subsection,
  surface,
  scrollClassName,
  className,
  children,
}: {
  subsection: FeaturesStudioSubsection;
  surface?: RestStudioSurface;
  scrollClassName?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <StudioPanelShell
      namespace="features"
      subsection={subsection}
      surface={surface}
      scrollClassName={scrollClassName}
      className={className}
      dataTierAttr="data-features-tier"
    >
      {children}
    </StudioPanelShell>
  );
}

export const FeaturesStudioPanelRoot = StudioPanelRoot;
