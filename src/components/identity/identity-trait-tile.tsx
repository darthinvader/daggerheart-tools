import type { LucideIcon } from 'lucide-react';
import type { ElementType, ReactNode } from 'react';

import { IdentityTraitSwatch } from '@/components/identity/identity-trait-swatch';
import { cn } from '@/lib/utils';
import {
  getTraitVisual,
  type IdentityTraitVisualKind,
} from '@/lib/utils/identity-trait-visuals';

export function IdentityTraitTile({
  label,
  tone,
  visualKind,
  value = '',
  Icon,
  className,
  as: Root = 'div',
  children,
}: {
  label: string;
  tone: string;
  visualKind?: IdentityTraitVisualKind;
  value?: string;
  Icon?: LucideIcon;
  className?: string;
  as?: ElementType;
  children?: ReactNode;
}) {
  const visual =
    visualKind && value.trim() ? getTraitVisual(visualKind, value) : null;

  return (
    <Root
      className={cn(
        'identity-read-trait-tile',
        `identity-read-trait-tile-${tone}`,
        children && 'identity-edit-trait-tile',
        className
      )}
    >
      {visual ? (
        <IdentityTraitSwatch
          visual={visual}
          className="identity-read-trait-swatch"
        />
      ) : Icon ? (
        <Icon className="identity-read-trait-icon" aria-hidden />
      ) : null}
      <div className="identity-read-trait-copy">
        <span className="identity-read-trait-label">{label}</span>
        {children ?? <span className="identity-read-trait-value">{value}</span>}
      </div>
    </Root>
  );
}
