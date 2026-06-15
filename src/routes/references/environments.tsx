import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';

import {
  ReferenceRoutePage,
  useLoaderReferenceConfig,
} from '@/components/references/browser/reference-route-page';
import { referenceSearchSchema } from '@/components/references/browser/reference-search';
import { ReferencePageSkeleton } from '@/components/references/reference-page-skeleton';

import { createEnvironmentsConfig } from './-environments/config';

export const Route = createFileRoute('/references/environments')({
  loader: () =>
    import('@/lib/data/reference-loaders').then(m => m.loadEnvironments()),
  component: EnvironmentsReferencePage,
  validateSearch: search =>
    referenceSearchSchema({
      sort: z.enum(['name', 'tier', 'type']).optional().catch(undefined),
    }).parse(search),
  pendingComponent: () => <ReferencePageSkeleton />,
  pendingMs: 0,
});

function EnvironmentsReferencePage() {
  const items = Route.useLoaderData();
  const searchParams = Route.useSearch();
  const config = useLoaderReferenceConfig(items, createEnvironmentsConfig);

  return <ReferenceRoutePage config={config} searchParams={searchParams} />;
}
