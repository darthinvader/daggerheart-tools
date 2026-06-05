'use client';

import { QueryClientProvider } from '@tanstack/react-query';
import { createRouter, RouterProvider } from '@tanstack/react-router';

import {
  AuthProvider,
  DeviceTypeProvider,
  MeasurementProvider,
  ThemeProvider,
} from '@/components/providers';
import { queryClient } from '@/lib/api/query-client';
import { routeTree } from '@/routeTree.gen';

// Router is created at module level. Since the parent page.tsx uses
// next/dynamic with ssr:false, this component only runs on the client.
const router = createRouter({
  routeTree,
  defaultPreload: 'intent',
  defaultPendingMs: 100,
  defaultPendingMinMs: 200,
});

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

export function SpaLayout() {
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
