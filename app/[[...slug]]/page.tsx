'use client';

import * as React from 'react';

import { SpaLayout } from './spa-layout';

/**
 * Catch-all route that renders the TanStack Router SPA.
 * Marked as a Client Component because TanStack Router and Radix UI
 * are not SSR-safe. The initial mount shows a loading placeholder
 * to avoid hydration mismatches.
 */
export default function CatchAllPage() {
  const mounted = React.useSyncExternalStore(
    React.useCallback(() => () => {}, []),
    () => true,
    () => false
  );

  if (!mounted) {
    return (
      <div className="flex min-h-svh flex-col items-center justify-center gap-4">
        <div className="bg-primary/20 size-12 animate-pulse rounded-xl" />
        <p className="text-muted-foreground text-sm">
          Loading Daggerheart Tools…
        </p>
      </div>
    );
  }

  return <SpaLayout />;
}
