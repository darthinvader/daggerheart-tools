import { type ReactNode } from 'react';

import {
  type RestStudioLayout,
  RestStudioMeasure,
  type RestStudioSurface,
  useRestStudioLayout,
} from '@/components/rest/rest-studio-context';
import { cn } from '@/lib/utils';

export type StudioNamespace =
  | 'rest'
  | 'stats'
  | 'identity'
  | 'features'
  | 'level'
  | 'beastform'
  | 'companion'
  | 'domain'
  | 'actions'
  | 'notes';

/** Effective layout tier for subsection panels (flow → compact). */
export function useStudioPanelLayout(
  surface?: RestStudioSurface
): RestStudioLayout {
  const layout = useRestStudioLayout();
  return surface === 'flow' ? 'compact' : layout;
}

/** Compact / sliver density flags derived from a layout tier. */
export function useStudioDensity(layoutTier: RestStudioLayout) {
  const compact = layoutTier === 'compact' || layoutTier === 'sliver';
  const sliver = layoutTier === 'sliver';
  return { compact, sliver };
}

export function studioPanelShellClassName(
  namespace: StudioNamespace,
  subsection: string,
  layoutTier: RestStudioLayout,
  surface?: RestStudioSurface
): string {
  return cn(
    `${namespace}-studio`,
    `${namespace}-studio-${subsection}`,
    layoutTier === 'compact' || layoutTier === 'sliver'
      ? `${namespace}-studio-compact`
      : `${namespace}-studio-standard`,
    layoutTier === 'sliver' && `${namespace}-studio-sliver`,
    surface === 'flow' && `${namespace}-studio-compact-flow`
  );
}

export interface StudioPanelShellProps {
  namespace: StudioNamespace;
  subsection: string;
  surface?: RestStudioSurface;
  scrollClassName?: string;
  className?: string;
  dataTierAttr?: string;
  children: ReactNode;
}

/** Shared measure + density shell for stats, identity, and equipment panels. */
export function StudioPanelShell({
  namespace,
  subsection,
  surface,
  scrollClassName,
  className,
  dataTierAttr,
  children,
}: StudioPanelShellProps) {
  const layoutTier = useStudioPanelLayout(surface);

  return (
    <div
      className={cn(
        studioPanelShellClassName(namespace, subsection, layoutTier, surface),
        className
      )}
      {...(dataTierAttr ? { [dataTierAttr]: layoutTier } : {})}
    >
      {scrollClassName ? (
        <div className={scrollClassName}>{children}</div>
      ) : (
        children
      )}
    </div>
  );
}

/** ResizeObserver wrapper shared by grid subsection panels. */
export function StudioPanelRoot({
  surface,
  children,
}: {
  surface?: RestStudioSurface;
  children: ReactNode;
}) {
  return (
    <RestStudioMeasure surface={surface ?? 'grid'}>
      {children}
    </RestStudioMeasure>
  );
}
