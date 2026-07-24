import {
  createFileRoute,
  type ErrorComponentProps,
  useSearch,
} from '@tanstack/react-router';
import { Swords } from 'lucide-react';
import { lazy, Suspense } from 'react';
import { z } from 'zod';

import { BattlesHub } from '@/components/gm/battles/battles-hub';
import { GmWorkspacePage } from '@/components/gm/gm-workspace-page';
import { RouteErrorFallback } from '@/components/ui/route-error-fallback';
import { Skeleton } from '@/components/ui/skeleton';

const StandaloneBattleWorkspace = lazy(() =>
  import('@/components/gm/battles/standalone-battle-workspace').then(m => ({
    default: m.StandaloneBattleWorkspace,
  }))
);

const searchSchema = z.object({
  battleId: z.string().optional(),
});

export const Route = createFileRoute('/gm/battles')({
  component: BattlesPage,
  errorComponent: ({ error }: ErrorComponentProps) => (
    <RouteErrorFallback error={error} />
  ),
  validateSearch: search => searchSchema.parse(search),
});

function BattlesPage() {
  const { battleId } = useSearch({ from: '/gm/battles' });

  if (battleId) {
    return (
      <Suspense fallback={<BattleWorkspaceSkeleton />}>
        <StandaloneBattleWorkspace initialBattleId={battleId} />
      </Suspense>
    );
  }

  return (
    <GmWorkspacePage
      icon={Swords}
      tone="rose"
      title="Battles"
      description="Every battle in one place — open the tracker, reuse setups, or tie battles to a campaign."
      contentWidth="full"
    >
      <BattlesHub />
    </GmWorkspacePage>
  );
}

function BattleWorkspaceSkeleton() {
  return (
    <div className="bg-background flex min-h-dvh flex-col">
      <div className="shrink-0 px-3 py-2 sm:px-4">
        <Skeleton className="h-10 w-full rounded-lg" />
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-2 px-3 py-2 sm:px-4">
        <Skeleton className="h-12 w-full rounded-lg" />
        <Skeleton className="min-h-[12rem] flex-1 rounded-lg" />
      </div>
    </div>
  );
}
