import {
  createFileRoute,
  type ErrorComponentProps,
  Outlet,
  useRouterState,
} from '@tanstack/react-router';

import { ReferenceBreadcrumb } from '@/components/references/browser/reference-breadcrumb';
import { ReferencePageSkeleton } from '@/components/references/reference-page-skeleton';
import { RouteErrorFallback } from '@/components/ui/route-error-fallback';
import { TooltipProvider } from '@/components/ui/tooltip';

export const Route = createFileRoute('/references')({
  component: ReferencesLayout,
  errorComponent: ({ error }: ErrorComponentProps) => (
    <RouteErrorFallback error={error} />
  ),
  pendingComponent: ReferencesLoadingState,
  pendingMs: 100,
  pendingMinMs: 200,
});

function ReferencesLoadingState() {
  return <ReferencePageSkeleton />;
}

function ReferencesLayout() {
  const pathname = useRouterState({ select: s => s.location.pathname });
  const isIndexPage = pathname === '/references' || pathname === '/references/';
  const showBreadcrumb =
    pathname.startsWith('/references/') && pathname !== '/references/';

  return (
    <TooltipProvider delayDuration={350} skipDelayDuration={600}>
      <div
        className={
          isIndexPage
            ? 'relative flex flex-1 flex-col'
            : 'relative flex min-h-0 flex-1 flex-col overflow-hidden'
        }
      >
        {showBreadcrumb && <ReferenceBreadcrumb />}
        <Outlet />
      </div>
    </TooltipProvider>
  );
}
