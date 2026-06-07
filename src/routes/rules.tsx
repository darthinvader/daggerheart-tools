import {
  createFileRoute,
  type ErrorComponentProps,
  Outlet,
  useRouterState,
} from '@tanstack/react-router';

import { RulesBreadcrumb } from '@/components/rules/rules-breadcrumb';
import { RulesProgressProvider } from '@/components/rules/rules-progress-provider';
import { RouteErrorFallback } from '@/components/ui/route-error-fallback';

export const Route = createFileRoute('/rules')({
  errorComponent: ({ error }: ErrorComponentProps) => (
    <RouteErrorFallback error={error} />
  ),
  component: RulesLayout,
});

function RulesLayout() {
  const pathname = useRouterState({ select: s => s.location.pathname });
  const isIndexPage = pathname === '/rules' || pathname === '/rules/';
  const showBreadcrumb =
    pathname.startsWith('/rules/') && pathname !== '/rules/';

  return (
    <RulesProgressProvider>
      <div
        className={
          isIndexPage
            ? 'relative flex flex-1 flex-col'
            : 'relative flex min-h-0 flex-1 flex-col overflow-hidden'
        }
      >
        {showBreadcrumb && <RulesBreadcrumb />}
        <Outlet />
      </div>
    </RulesProgressProvider>
  );
}
