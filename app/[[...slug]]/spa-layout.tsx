'use client';

import '@/global-error-log';

import { QueryClientProvider } from '@tanstack/react-query';
import { createRouter, RouterProvider } from '@tanstack/react-router';
import * as React from 'react';

import {
  AuthProvider,
  DeviceTypeProvider,
  MeasurementProvider,
  ThemeProvider,
} from '@/components/providers';
import { queryClient } from '@/lib/api/query-client';
import { routeTree } from '@/routeTree.gen';

// In development, recreate the router on every mount so HMR changes to
// route files are picked up without a full server restart.
// In production, reuse the same router instance.
function useAppRouter() {
  const [router] = React.useState(() =>
    createRouter({
      routeTree,
      defaultPreload: 'intent',
      defaultPendingMs: 50,
      defaultPendingMinMs: 0,
    })
  );

  // Expose boot diagnostics in dev
  React.useEffect(() => {
    if (process.env.NODE_ENV === 'development') {
      console.info('[app] router boot', {
        ts: Date.now(),
        routes: Object.keys(router.routesById),
      });
    }
  }, [router]);

  return router;
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof createRouter>;
  }
}

export function SpaLayout() {
  const router = useAppRouter();

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ThemeProvider defaultTheme="system" storageKey="vite-ui-theme">
          <MeasurementProvider>
            <DeviceTypeProvider>
              <RouterProvider router={router} />
            </DeviceTypeProvider>
          </MeasurementProvider>
        </ThemeProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
