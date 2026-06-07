import { z } from 'zod';

export const referenceBaseSearchSchema = z.object({
  q: z.string().optional().catch(undefined),
  dir: z.enum(['asc', 'desc']).optional().catch(undefined),
  f: z.string().optional().catch(undefined),
  id: z.string().optional().catch(undefined),
});

export function referenceSearchSchema<T extends z.ZodRawShape>(extra: T) {
  return referenceBaseSearchSchema.extend(extra);
}
