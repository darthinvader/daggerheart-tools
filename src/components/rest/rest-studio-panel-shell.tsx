import { type ReactNode } from 'react';

import { cn } from '@/lib/utils';

import {
  type RestStudioLayout,
  RestStudioMeasure,
  type RestStudioSurface,
  useRestStudioLayout,
} from './rest-studio-context';

export type RestStudioPanelSubsection = 'gold' | 'shop' | 'inventory' | 'kit';

/** Effective layout tier for equipment subsection panels (flow → compact). */
export function useRestStudioPanelLayout(
  surface?: RestStudioSurface
): RestStudioLayout {
  const layout = useRestStudioLayout();
  return surface === 'flow' ? 'compact' : layout;
}

/** Compact / sliver density flags derived from a rest-studio layout tier. */
export function useStudioDensity(layoutTier: RestStudioLayout) {
  const compact = layoutTier === 'compact' || layoutTier === 'sliver';
  const sliver = layoutTier === 'sliver';
  return { compact, sliver };
}

export function restStudioPanelShellClassName(
  subsection: RestStudioPanelSubsection,
  layoutTier: RestStudioLayout,
  surface?: RestStudioSurface
): string {
  return cn(
    'rest-studio',
    `rest-studio-${subsection}`,
    layoutTier === 'compact' || layoutTier === 'sliver'
      ? 'rest-studio-compact'
      : 'rest-studio-standard',
    layoutTier === 'sliver' && 'rest-studio-sliver',
    surface === 'flow' && 'rest-studio-compact-flow'
  );
}

export interface RestStudioPanelShellProps {
  subsection: RestStudioPanelSubsection;
  surface?: RestStudioSurface;
  scrollClassName?: string;
  className?: string;
  children: ReactNode;
}

/** Shared rest-studio shell for equipment subsection grid/flow panels. */
export function RestStudioPanelShell({
  subsection,
  surface,
  scrollClassName,
  className,
  children,
}: RestStudioPanelShellProps) {
  const layoutTier = useRestStudioPanelLayout(surface);

  return (
    <div
      className={cn(
        restStudioPanelShellClassName(subsection, layoutTier, surface),
        className
      )}
    >
      {scrollClassName ? (
        <div className={scrollClassName}>{children}</div>
      ) : (
        children
      )}
    </div>
  );
}

/** ResizeObserver wrapper shared by equipment subsection panels. */
export function RestStudioPanelRoot({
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
