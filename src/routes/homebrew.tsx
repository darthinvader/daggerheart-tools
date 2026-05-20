/**
 * Homebrew Layout Route
 *
 * Layout wrapper for all homebrew routes.
 */
import {
  createFileRoute,
  type ErrorComponentProps,
  Outlet,
} from '@tanstack/react-router';
import { RouteErrorFallback } from '@/components/ui/route-error-fallback';

export const Route = createFileRoute('/homebrew')({
  errorComponent: ({ error }: ErrorComponentProps) => (
    <RouteErrorFallback error={error} />
  ),
  component: HomebrewLayout,
});

function HomebrewLayout() {
  return <Outlet />;
}
