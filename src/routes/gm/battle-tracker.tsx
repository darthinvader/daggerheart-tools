import { createFileRoute, redirect } from '@tanstack/react-router';
import { z } from 'zod';

const searchSchema = z.object({
  battleId: z.string().optional(),
});

export const Route = createFileRoute('/gm/battle-tracker')({
  validateSearch: search => searchSchema.parse(search),
  beforeLoad: ({ search }) => {
    throw redirect({
      to: '/gm/battles',
      search: { battleId: search.battleId },
    });
  },
});
