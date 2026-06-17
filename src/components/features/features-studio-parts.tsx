import { LayoutGrid, Sparkles } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { type ReactNode } from 'react';

import type { RestStudioSurface } from '@/components/rest/rest-studio-context';
import {
  useStudioDensity,
  useStudioPanelLayout,
} from '@/components/shared/studio-panel-shell';
import { cn } from '@/lib/utils';

export type FeaturesStudioSubsection = 'sheet-toggles' | 'custom';

export const FEATURES_STUDIO_META: Record<
  FeaturesStudioSubsection,
  { title: string; blurb: string; Icon: LucideIcon }
> = {
  'sheet-toggles': {
    title: 'Sheet sections',
    blurb: 'Companion and beastform combat panels',
    Icon: LayoutGrid,
  },
  custom: {
    title: 'Custom features',
    blurb: 'Homebrew abilities and campaign gifts',
    Icon: Sparkles,
  },
};

export function FeaturesStudioHeader({
  subsection,
  minimal,
  flow,
}: {
  subsection: FeaturesStudioSubsection;
  minimal?: boolean;
  flow?: boolean;
}) {
  const meta = FEATURES_STUDIO_META[subsection];
  const Icon = meta.Icon;

  return (
    <header
      className={cn(
        'features-studio-header',
        minimal && 'features-studio-header-min',
        flow && 'features-studio-header-flow'
      )}
    >
      <div className="features-studio-header-top">
        <Icon className="features-studio-header-icon" aria-hidden />
        <div className="features-studio-header-copy">
          <h3 className="features-studio-header-title">{meta.title}</h3>
          {!minimal ? (
            <p className="features-studio-header-blurb">{meta.blurb}</p>
          ) : null}
        </div>
      </div>
    </header>
  );
}

export function FeaturesStudioBody({
  subsection,
  surface,
  children,
}: {
  subsection: FeaturesStudioSubsection;
  surface?: RestStudioSurface;
  children: ReactNode;
}) {
  const layoutTier = useStudioPanelLayout(surface);
  const { compact, sliver } = useStudioDensity(layoutTier);

  return (
    <div className="features-studio-body">
      <FeaturesStudioHeader
        subsection={subsection}
        minimal={compact || sliver}
        flow={surface === 'flow'}
      />
      <div className="features-studio-content">{children}</div>
    </div>
  );
}
