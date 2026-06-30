import { PawPrint, Sparkles } from 'lucide-react';
import type { ReactNode } from 'react';

import type { RestStudioSurface } from '@/components/rest/rest-studio-context';
import {
  BuildStudioBody,
  type BuildStudioMeta,
} from '@/components/shared/build-studio-parts';

export const BEASTFORM_STUDIO_META = {
  controls: {
    title: 'Shapeshift controls',
    blurb: 'Activate or deactivate beastform',
    Icon: PawPrint,
  },
  'active-form': {
    title: 'Active form',
    blurb: 'Bonuses and features while transformed',
    Icon: Sparkles,
  },
} satisfies Record<string, BuildStudioMeta>;

export function BeastformStudioBody({
  subsection,
  surface,
  children,
}: {
  subsection: keyof typeof BEASTFORM_STUDIO_META;
  surface?: RestStudioSurface;
  children: ReactNode;
}) {
  return (
    <BuildStudioBody
      namespace="beastform"
      surface={surface}
      meta={BEASTFORM_STUDIO_META[subsection]}
      headerMinimal
    >
      {children}
    </BuildStudioBody>
  );
}
