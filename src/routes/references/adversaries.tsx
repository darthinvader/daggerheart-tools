import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';

import {
  ReferenceRoutePage,
  useLoaderReferenceConfig,
} from '@/components/references/browser/reference-route-page';
import { referenceSearchSchema } from '@/components/references/browser/reference-search';
import { ReferencePageSkeleton } from '@/components/references/reference-page-skeleton';
import { RouteErrorFallback } from '@/components/ui/route-error-fallback';

import { createAdversariesConfig } from './-adversaries/config';

export const Route = createFileRoute('/references/adversaries')({
  loader: () =>
    import('@/lib/data/reference-loaders').then(m => m.loadAdversaries()),
  component: AdversariesReferencePage,
  validateSearch: search =>
    referenceSearchSchema({
      sort: z.enum(['name', 'tier', 'role']).optional().catch(undefined),
    }).parse(search),
  pendingComponent: () => <ReferencePageSkeleton />,
  pendingMs: 0,
  errorComponent: ({ error }) => <RouteErrorFallback error={error} />,
});

function AdversariesReferencePage() {
  const items = Route.useLoaderData();
  const searchParams = Route.useSearch();
  const config = useLoaderReferenceConfig(items, createAdversariesConfig);

  return <ReferenceRoutePage config={config} searchParams={searchParams} />;
}
