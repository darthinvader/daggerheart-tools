import * as React from 'react';

import { cn } from '@/lib/utils';

interface LogoProps {
  className?: string;
  size?: number;
}

/**
 * Daggerheart Tools logo — rendered from the site's logo PNG.
 * Scales cleanly at any size.
 */
export function Logo({ className, size = 32 }: LogoProps) {
  return (
    <img
      src="/logo.png"
      alt="Daggerheart Tools logo"
      width={size}
      height={size}
      className={cn('shrink-0', className)}
      style={{ width: size, height: size }}
    />
  );
}

/**
 * Compact icon-only logo for favicon-style usage.
 */
export function LogoIcon({ className, size = 24 }: LogoProps) {
  return (
    <img
      src="/logo.png"
      alt="Daggerheart Tools"
      width={size}
      height={size}
      className={cn('shrink-0', className)}
      style={{ width: size, height: size }}
      aria-hidden="true"
    />
  );
}
