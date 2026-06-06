import * as React from 'react';

import { cn } from '@/lib/utils';

interface LogoProps {
  className?: string;
  size?: number;
}

/**
 * Daggerheart Tools logo — a stylized heart pierced by a dagger,
 * framed in a shield crest. Scales cleanly at any size.
 */
export function Logo({ className, size = 32 }: LogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('shrink-0', className)}
      aria-label="Daggerheart Tools logo"
    >
      {/* Shield background */}
      <path
        d="M32 4L56 14V30C56 44 32 60 32 60C32 60 8 44 8 30V14L32 4Z"
        className="fill-primary/10 stroke-primary"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {/* Heart */}
      <path
        d="M32 48C32 48 20 40 20 30C20 25 23 22 27 22C29.5 22 31 23.5 32 25C33 23.5 34.5 22 37 22C41 22 44 25 44 30C44 40 32 48 32 48Z"
        className="fill-rose-500"
      />
      {/* Dagger blade */}
      <path
        d="M24 18L32 30L40 18"
        className="stroke-slate-100"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Dagger cross-guard */}
      <line
        x1="20"
        y1="18"
        x2="44"
        y2="18"
        className="stroke-slate-100"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      {/* Dagger handle */}
      <line
        x1="32"
        y1="18"
        x2="32"
        y2="12"
        className="stroke-amber-400"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      {/* Dagger pommel */}
      <circle cx="32" cy="10" r="2" className="fill-amber-400" />
      {/* Decorative dice dots */}
      <circle cx="14" cy="26" r="1.5" className="fill-primary/60" />
      <circle cx="50" cy="26" r="1.5" className="fill-primary/60" />
      <circle cx="14" cy="34" r="1.5" className="fill-primary/40" />
      <circle cx="50" cy="34" r="1.5" className="fill-primary/40" />
    </svg>
  );
}

/**
 * Compact icon-only logo for favicon-style usage.
 */
export function LogoIcon({ className, size = 24 }: LogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('shrink-0', className)}
      aria-hidden="true"
    >
      <path
        d="M32 4L56 14V30C56 44 32 60 32 60C32 60 8 44 8 30V14L32 4Z"
        className="fill-primary/15 stroke-primary"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M32 48C32 48 20 40 20 30C20 25 23 22 27 22C29.5 22 31 23.5 32 25C33 23.5 34.5 22 37 22C41 22 44 25 44 30C44 40 32 48 32 48Z"
        className="fill-rose-500"
      />
      <path
        d="M24 18L32 30L40 18"
        className="stroke-slate-100"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <line
        x1="20"
        y1="18"
        x2="44"
        y2="18"
        className="stroke-slate-100"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <line
        x1="32"
        y1="18"
        x2="32"
        y2="12"
        className="stroke-amber-400"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <circle cx="32" cy="10" r="2" className="fill-amber-400" />
    </svg>
  );
}
