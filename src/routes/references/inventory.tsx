import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';

import {
  ReferenceRoutePage,
  useLoaderReferenceConfig,
} from '@/components/references/browser/reference-route-page';
import { referenceSearchSchema } from '@/components/references/browser/reference-search';
import { ReferencePageSkeleton } from '@/components/references/reference-page-skeleton';

import { createInventoryConfig } from './-inventory/config';
import { loadInventoryItems } from './-inventory/helpers';

export const Route = createFileRoute('/references/inventory')({
  loader: () => loadInventoryItems(),
  component: InventoryReferencePage,
  validateSearch: search =>
    referenceSearchSchema({
      sort: z.enum(['name', 'type', 'rarity']).optional().catch(undefined),
    }).parse(search),
  pendingComponent: () => <ReferencePageSkeleton />,
  pendingMs: 0,
});

function InventoryReferencePage() {
  const items = Route.useLoaderData();
  const searchParams = Route.useSearch();
  const config = useLoaderReferenceConfig(items, createInventoryConfig);

  return <ReferenceRoutePage config={config} searchParams={searchParams} />;
}
