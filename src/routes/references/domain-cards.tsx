import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';

import {
  ReferenceRoutePage,
  useLoaderReferenceConfig,
} from '@/components/references/browser/reference-route-page';
import { referenceSearchSchema } from '@/components/references/browser/reference-search';
import { ReferencePageSkeleton } from '@/components/references/reference-page-skeleton';

import { createDomainCardsConfig } from './-domain-cards/config';

export const Route = createFileRoute('/references/domain-cards')({
  loader: () =>
    import('@/lib/data/reference-loaders').then(m => m.loadDomainCards()),
  component: DomainCardsReferencePage,
  validateSearch: search =>
    referenceSearchSchema({
      sort: z
        .enum(['name', 'domain', 'level', 'type'])
        .optional()
        .catch(undefined),
    }).parse(search),
  pendingComponent: () => <ReferencePageSkeleton />,
  pendingMs: 0,
});

function DomainCardsReferencePage() {
  const items = Route.useLoaderData();
  const searchParams = Route.useSearch();
  const config = useLoaderReferenceConfig(items, createDomainCardsConfig);

  return <ReferenceRoutePage config={config} searchParams={searchParams} />;
}
