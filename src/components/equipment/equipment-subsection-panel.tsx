import type { ReactNode } from 'react';

import type { RestStudioSurface } from '@/components/rest/rest-studio-context';
import { RestStudioPanelRoot } from '@/components/rest/rest-studio-panel-shell';

/** Shared root wrapper for equipment grid subsection panels. */
export function EquipmentSubsectionPanel({
  surface,
  children,
}: {
  surface?: RestStudioSurface;
  children: ReactNode;
}) {
  return (
    <RestStudioPanelRoot surface={surface}>{children}</RestStudioPanelRoot>
  );
}
