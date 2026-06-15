import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';

import {
  ReferenceRoutePage,
  useLoaderReferenceConfig,
} from '@/components/references/browser/reference-route-page';
import { referenceSearchSchema } from '@/components/references/browser/reference-search';
import { ReferencePageSkeleton } from '@/components/references/reference-page-skeleton';

import { createEquipmentConfig } from './-equipment/config';
import { loadEquipmentItems } from './-equipment/helpers';

export const Route = createFileRoute('/references/equipment')({
  loader: () => loadEquipmentItems(),
  component: EquipmentReferencePage,
  validateSearch: search =>
    referenceSearchSchema({
      sort: z
        .enum(['name', 'tier', 'type', 'trait'])
        .optional()
        .catch(undefined),
    }).parse(search),
  pendingComponent: () => <ReferencePageSkeleton />,
  pendingMs: 0,
});

function EquipmentReferencePage() {
  const items = Route.useLoaderData();
  const searchParams = Route.useSearch();
  const config = useLoaderReferenceConfig(items, createEquipmentConfig);

  return <ReferenceRoutePage config={config} searchParams={searchParams} />;
}
