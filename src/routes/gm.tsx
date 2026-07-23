import {
  createFileRoute,
  type ErrorComponentProps,
  Outlet,
  useRouterState,
} from '@tanstack/react-router';
import { GmWorkspaceShell } from '@/components/gm/gm-workspace-shell';
import { RouteErrorFallback } from '@/components/ui/route-error-fallback';
import { requireAuth } from '@/lib/auth';
import {
  isGmCampaignStudioPath,
  isGmImmersiveBattlePath,
} from '@/lib/gm-workspace/nav';

export const Route = createFileRoute('/gm')({
  beforeLoad: async () => {
    await requireAuth();
  },
  pendingComponent: GmLoadingState,
  pendingMs: 100,
  pendingMinMs: 200,
  errorComponent: ({ error }: ErrorComponentProps) => (
    <RouteErrorFallback error={error} />
  ),
  component: GmLayout,
});

function GmLoadingState() {
  return (
    <GmWorkspaceShell>
      <div className="space-y-4 p-4 lg:p-6">
        <div className="bg-muted h-7 w-40 animate-pulse rounded-md" />
        <div className="bg-muted h-4 w-72 max-w-full animate-pulse rounded" />
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-muted h-16 animate-pulse rounded-lg" />
          ))}
        </div>
      </div>
    </GmWorkspaceShell>
  );
}

function GmLayout() {
  const { pathname, search } = useRouterState({
    select: s => ({
      pathname: s.location.pathname,
      search: s.location.search as Record<string, unknown>,
    }),
  });

  if (
    isGmCampaignStudioPath(pathname) ||
    isGmImmersiveBattlePath(pathname, search)
  ) {
    return <Outlet />;
  }

  return (
    <GmWorkspaceShell>
      <Outlet />
    </GmWorkspaceShell>
  );
}
