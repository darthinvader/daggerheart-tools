import { z } from 'zod';

export const TierEnum = z.enum(['1', '2', '3', '4']);
type Tier = z.infer<typeof TierEnum>;
