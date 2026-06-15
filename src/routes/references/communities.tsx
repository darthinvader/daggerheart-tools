import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';

import {
  ReferenceRoutePage,
  useLoaderReferenceConfig,
} from '@/components/references/browser/reference-route-page';
import { referenceSearchSchema } from '@/components/references/browser/reference-search';
import { ReferencePageSkeleton } from '@/components/references/reference-page-skeleton';

import { createCommunitiesConfig } from './-communities/config';

export const Route = createFileRoute('/references/communities')({
  loader: () =>
    import('@/lib/data/reference-loaders').then(m => m.loadCommunities()),
  component: CommunitiesReferencePage,
  validateSearch: search =>
    referenceSearchSchema({
      sort: z.enum(['name']).optional().catch(undefined),
    }).parse(search),
  pendingComponent: () => <ReferencePageSkeleton />,
  pendingMs: 0,
});

function CommunitiesReferencePage() {
  const items = Route.useLoaderData();
  const searchParams = Route.useSearch();
  const config = useLoaderReferenceConfig(items, createCommunitiesConfig);

  return <ReferenceRoutePage config={config} searchParams={searchParams} />;
}
