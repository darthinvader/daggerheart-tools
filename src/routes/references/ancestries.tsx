import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';

import {
  ReferenceRoutePage,
  useLoaderReferenceConfig,
} from '@/components/references/browser/reference-route-page';
import { referenceSearchSchema } from '@/components/references/browser/reference-search';
import { ReferencePageSkeleton } from '@/components/references/reference-page-skeleton';

import { createAncestriesConfig } from './-ancestries/config';

export const Route = createFileRoute('/references/ancestries')({
  loader: () =>
    import('@/lib/data/reference-loaders').then(m => m.loadAncestries()),
  component: AncestriesReferencePage,
  validateSearch: search =>
    referenceSearchSchema({
      sort: z
        .enum(['name', 'primary', 'secondary'])
        .optional()
        .catch(undefined),
    }).parse(search),
  pendingComponent: () => <ReferencePageSkeleton />,
  pendingMs: 0,
});

function AncestriesReferencePage() {
  const items = Route.useLoaderData();
  const searchParams = Route.useSearch();
  const config = useLoaderReferenceConfig(items, createAncestriesConfig);

  return <ReferenceRoutePage config={config} searchParams={searchParams} />;
}
