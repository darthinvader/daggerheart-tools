import {
  createFileRoute,
  type ErrorComponentProps,
} from '@tanstack/react-router';
import { z } from 'zod';

import {
  ReferenceRoutePage,
  useLoaderReferenceConfig,
} from '@/components/references/browser/reference-route-page';
import { referenceSearchSchema } from '@/components/references/browser/reference-search';
import { ReferencePageSkeleton } from '@/components/references/reference-page-skeleton';
import { RouteErrorFallback } from '@/components/ui/route-error-fallback';

import { createGmMovesConfig } from './-gm-moves/config';

export const Route = createFileRoute('/references/gm-moves')({
  loader: () =>
    import('@/lib/data/reference-loaders').then(m => m.loadGmMoves()),
  component: GMMovesReferencePage,
  validateSearch: search =>
    referenceSearchSchema({
      sort: z.enum(['name', 'category']).optional().catch(undefined),
    }).parse(search),
  pendingComponent: () => <ReferencePageSkeleton />,
  pendingMs: 0,
  errorComponent: ({ error }: ErrorComponentProps) => (
    <RouteErrorFallback error={error} />
  ),
});

function GMMovesReferencePage() {
  const items = Route.useLoaderData();
  const searchParams = Route.useSearch();
  const config = useLoaderReferenceConfig(items, createGmMovesConfig);

  return <ReferenceRoutePage config={config} searchParams={searchParams} />;
}
