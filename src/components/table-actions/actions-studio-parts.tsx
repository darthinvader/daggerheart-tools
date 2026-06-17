import { Zap } from 'lucide-react';
import type { ReactNode } from 'react';

import type { RestStudioSurface } from '@/components/rest/rest-studio-context';
import {
  BuildStudioBody,
  type BuildStudioMeta,
} from '@/components/shared/build-studio-parts';

export const ACTIONS_STUDIO_META = {
  'table-actions': {
    title: 'Table actions',
    blurb: 'Custom shortcuts — SRD actions stay in Combat',
    Icon: Zap,
  },
} satisfies Record<string, BuildStudioMeta>;

export function ActionsStudioBody({
  surface,
  children,
}: {
  surface?: RestStudioSurface;
  children: ReactNode;
}) {
  return (
    <BuildStudioBody
      namespace="actions"
      surface={surface}
      meta={ACTIONS_STUDIO_META['table-actions']}
    >
      {children}
    </BuildStudioBody>
  );
}
