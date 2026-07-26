import { z } from 'zod';

const CombatGridLayoutItemSchema = z.object({
  i: z.string(),
  x: z.number().int().min(0).max(99),
  y: z.number().int().min(0),
  w: z.number().int().min(1).max(100),
  h: z.number().int().min(1).max(256),
  minW: z.number().int().min(1).optional(),
  minH: z.number().int().min(1).optional(),
});

/** Persisted layout — react-grid-layout-compatible items */
export const CombatGridLayoutSchema = z.array(CombatGridLayoutItemSchema);

export type CombatGridLayout = z.infer<typeof CombatGridLayoutSchema>;
