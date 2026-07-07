import { createFileRoute, Outlet } from '@tanstack/react-router';

export const Route = createFileRoute('/gm/campaigns')({
  component: CampaignsLayout,
});

function CampaignsLayout() {
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <Outlet />
    </div>
  );
}
