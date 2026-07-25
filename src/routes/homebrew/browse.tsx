/**
 * Browse Public Homebrew — merged into the dashboard Community tab.
 * Kept as a route-level redirect so existing deep links keep working.
 */
import { createFileRoute, redirect } from '@tanstack/react-router';
import { z } from 'zod';

export const Route = createFileRoute('/homebrew/browse')({
  validateSearch: z.object({
    q: z.string().optional().catch(undefined),
  }),
  beforeLoad: ({ search }) => {
    throw redirect({
      to: '/homebrew',
      search: { tab: 'community', q: search.q },
    });
  },
});
