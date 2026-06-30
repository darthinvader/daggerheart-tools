import { Heart, PawPrint, Sparkles } from 'lucide-react';
import type { ReactNode } from 'react';

import type { CompanionDisplayVariant } from '@/components/companion/companion-display';
import type { RestStudioSurface } from '@/components/rest/rest-studio-context';
import {
  BuildStudioBody,
  type BuildStudioMeta,
} from '@/components/shared/build-studio-parts';

export type CompanionStudioVariant = Exclude<CompanionDisplayVariant, 'full'>;

const COMPANION_STUDIO_META = {
  profile: {
    title: 'Companion profile',
    blurb: 'Name, type, evasion, and attack',
    Icon: PawPrint,
  },
  stress: {
    title: 'Stress tracker',
    blurb: 'Mark stress — companion flees when full',
    Icon: Heart,
  },
  training: {
    title: 'Training & experiences',
    blurb: 'Experiences and Beastbound training picks',
    Icon: Sparkles,
  },
} satisfies Record<CompanionStudioVariant, BuildStudioMeta>;

export function CompanionStudioBody({
  variant,
  surface,
  children,
}: {
  variant: CompanionStudioVariant;
  surface?: RestStudioSurface;
  children: ReactNode;
}) {
  return (
    <BuildStudioBody
      namespace="companion"
      surface={surface}
      meta={COMPANION_STUDIO_META[variant]}
      headerMinimal
    >
      {children}
    </BuildStudioBody>
  );
}
