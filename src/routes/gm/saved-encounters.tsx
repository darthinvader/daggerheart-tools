import { createFileRoute, redirect } from '@tanstack/react-router';

export const Route = createFileRoute('/gm/saved-encounters')({
  beforeLoad: () => {
    throw redirect({ to: '/gm/battles' });
  },
});
