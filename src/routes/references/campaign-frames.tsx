import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';

import {
  ReferenceRoutePage,
  useLoaderReferenceConfig,
} from '@/components/references/browser/reference-route-page';
import { referenceSearchSchema } from '@/components/references/browser/reference-search';
import { ReferencePageSkeleton } from '@/components/references/reference-page-skeleton';

import { createCampaignFramesConfig } from './-campaign-frames/config';

export const Route = createFileRoute('/references/campaign-frames')({
  loader: () =>
    import('@/lib/data/reference-loaders').then(m => m.loadCampaignFrames()),
  component: CampaignFramesReferencePage,
  validateSearch: search =>
    referenceSearchSchema({
      sort: z.enum(['name', 'complexity']).optional().catch(undefined),
    }).parse(search),
  pendingComponent: () => <ReferencePageSkeleton />,
  pendingMs: 0,
});

function CampaignFramesReferencePage() {
  const items = Route.useLoaderData();
  const searchParams = Route.useSearch();
  const config = useLoaderReferenceConfig(items, createCampaignFramesConfig);

  return <ReferenceRoutePage config={config} searchParams={searchParams} />;
}
