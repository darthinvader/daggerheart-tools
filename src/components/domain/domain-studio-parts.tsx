import { Package, Scroll, Zap } from 'lucide-react';
import { type ReactNode } from 'react';

import type { RestStudioSurface } from '@/components/rest/rest-studio-context';
import {
  BuildStudioHeader,
  type BuildStudioMeta,
} from '@/components/shared/build-studio-parts';
import {
  useStudioDensity,
  useStudioPanelLayout,
} from '@/components/shared/studio-panel-shell';
import { Button } from '@/components/ui/button';

export type DomainStudioSubsection = 'active' | 'vault';

export const DOMAIN_STUDIO_META = {
  active: {
    title: 'Active loadout',
    blurb: 'Equipped domain cards for play',
    Icon: Zap,
  },
  vault: {
    title: 'Vault',
    blurb: 'Stored cards between sessions',
    Icon: Scroll,
  },
} satisfies Record<DomainStudioSubsection, BuildStudioMeta>;

export function DomainStudioBody({
  subsection,
  surface,
  children,
  trailing,
}: {
  subsection: DomainStudioSubsection;
  surface?: RestStudioSurface;
  children: ReactNode;
  trailing?: ReactNode;
}) {
  const layoutTier = useStudioPanelLayout(surface);
  const { compact, sliver } = useStudioDensity(layoutTier);
  const meta = DOMAIN_STUDIO_META[subsection];

  return (
    <div className="domain-studio-body">
      <BuildStudioHeader
        namespace="domain"
        meta={meta}
        minimal={compact || sliver}
        flow={surface === 'flow'}
        trailing={trailing}
      />
      <div className="domain-studio-content build-studio-content">
        {children}
      </div>
    </div>
  );
}

export function DomainEditTrailing({
  onEdit,
  disabled,
}: {
  onEdit: () => void;
  disabled?: boolean;
}) {
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={onEdit}
      disabled={disabled}
      className="domain-studio-edit-btn h-7 gap-1.5 px-2.5 text-xs"
    >
      <Scroll className="size-3.5" />
      Edit loadout
    </Button>
  );
}

export function DomainVaultEditTrailing({
  onEdit,
  disabled,
}: {
  onEdit: () => void;
  disabled?: boolean;
}) {
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={onEdit}
      disabled={disabled}
      className="domain-studio-edit-btn h-7 gap-1.5 px-2.5 text-xs"
    >
      <Package className="size-3.5" />
      Edit vault
    </Button>
  );
}
