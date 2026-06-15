import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';

import {
  ReferenceRoutePage,
  useLoaderReferenceConfig,
} from '@/components/references/browser/reference-route-page';
import { referenceSearchSchema } from '@/components/references/browser/reference-search';
import { ReferencePageSkeleton } from '@/components/references/reference-page-skeleton';

import { createClassesConfig } from './-classes/config';

export const Route = createFileRoute('/references/classes')({
  loader: () =>
    import('@/lib/data/reference-loaders').then(m => m.loadClasses()),
  component: ClassesReferencePage,
  validateSearch: search =>
    referenceSearchSchema({
      sort: z.enum(['name', 'domain']).optional().catch(undefined),
    }).parse(search),
  pendingComponent: () => <ReferencePageSkeleton />,
  pendingMs: 0,
});

function ClassesReferencePage() {
  const items = Route.useLoaderData();
  const searchParams = Route.useSearch();
  const config = useLoaderReferenceConfig(items, createClassesConfig);

  return <ReferenceRoutePage config={config} searchParams={searchParams} />;
}
