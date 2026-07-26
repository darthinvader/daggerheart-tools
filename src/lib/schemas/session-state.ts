import { z } from 'zod';

// =====================================================================================
// Death & Scars System
// =====================================================================================

const ScarSchema = z.object({
  id: z.string(),
  description: z.string(),
  hopeSlotIndex: z.number().int().min(0),
  acquiredAtLevel: z.number().int().min(1).max(10).optional(),
  narrativeImpact: z.string().optional(),
});

export type Scar = z.infer<typeof ScarSchema>;
