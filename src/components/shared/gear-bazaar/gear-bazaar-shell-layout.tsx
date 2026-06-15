import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

export function GearBazaarShell({
  detailOpen,
  panelClassName,
  dense,
  sliver,
  tierDataAttr,
  cartOpen,
  controls,
  main,
  footer,
  focus,
}: {
  detailOpen: boolean;
  panelClassName?: string;
  dense?: boolean;
  sliver?: boolean;
  tierDataAttr?: Record<string, string>;
  cartOpen?: boolean;
  controls: ReactNode;
  main?: ReactNode;
  footer?: ReactNode;
  focus?: ReactNode;
}) {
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
        {...tierDataAttr}
      >
        <div className="gear-bazaar-controls">{controls}</div>
        {main ? <div className="gear-bazaar-main">{main}</div> : null}
        {footer}
      </div>
      {focus}
    </div>
  );
}

export function GearBazaarCatalogSection({
  ariaLabel,
  children,
}: {
  ariaLabel: string;
  children: ReactNode;
}) {
  return (
    <section className="gear-bazaar-catalog" aria-label={ariaLabel}>
      {children}
    </section>
  );
}
