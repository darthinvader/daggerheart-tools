import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

export interface GearBazaarStudioShellProps {
  detailOpen: boolean;
  panelClassName?: string;
  tierAttr?: Record<`data-${string}`, string>;
  dense?: boolean;
  sliver?: boolean;
  cartOpen?: boolean;
  children: ReactNode;
  focus?: ReactNode;
}

export function GearBazaarStudioShell({
  detailOpen,
  panelClassName,
  tierAttr,
  dense,
  sliver,
  cartOpen,
  children,
  focus,
}: GearBazaarStudioShellProps) {
  return (
    <div
      className={cn(
        'gear-bazaar-shell',
        detailOpen && 'gear-bazaar-detail-open'
      )}
    >
      <div
        className={cn(
          'shop-bazaar gear-bazaar',
          panelClassName,
          dense && 'shop-bazaar-dense',
          sliver && 'shop-bazaar-sliver',
          cartOpen && 'shop-bazaar-cart-open'
        )}
        {...tierAttr}
      >
        {children}
      </div>
      {focus}
    </div>
  );
}
