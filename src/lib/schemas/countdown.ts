import { z } from 'zod';

import type { DualityOutcome } from '@/lib/schemas/dice';
import { DUALITY_ADVANCEMENT, DualityOutcomeEnum } from '@/lib/schemas/dice';

const RollResultSchema = DualityOutcomeEnum;
export type RollResult = DualityOutcome;
const ROLL_RESULT_ADVANCEMENT = DUALITY_ADVANCEMENT;

const CountdownBehaviorSchema = z.enum(['once', 'loop', 'pause']);
const VarianceModeSchema = z.enum(['none', 'low', 'medium', 'high']);

const CountdownTriggerSchema = z.object({
  id: z.string(),
  description: z.string(),
  action: z
    .enum(['notify', 'spawn_adversary', 'environment_change', 'custom'])
    .optional(),
  fired: z.boolean().default(false),
});

const AdvancementHistoryEntrySchema = z.object({
  amount: z.number().int(),
  rollResult: RollResultSchema.optional(),
  timestamp: z.string().datetime().optional(),
});

export const CountdownSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().optional(),
  segments: z.number().int().min(1).default(6),
  filled: z.number().int().min(0).default(0),
  type: z.enum(['threat', 'opportunity', 'neutral']).default('neutral'),
  createdAt: z.string().datetime().optional(),
  dynamicAdvancement: z.boolean().default(false),
  behavior: CountdownBehaviorSchema.default('once'),
  loopCount: z.number().int().min(0).default(0),
  variance: VarianceModeSchema.default('none'),
  trigger: CountdownTriggerSchema.optional(),
  advancementHistory: z.array(AdvancementHistoryEntrySchema).optional(),
});

const CountdownsStateSchema = z.array(CountdownSchema).default([]);

export type CountdownBehavior = z.infer<typeof CountdownBehaviorSchema>;
export type VarianceMode = z.infer<typeof VarianceModeSchema>;
export type CountdownTrigger = z.infer<typeof CountdownTriggerSchema>;
export type Countdown = z.infer<typeof CountdownSchema>;
type CountdownsState = z.infer<typeof CountdownsStateSchema>;
type CountdownType = Countdown['type'];

export const VARIANCE_RANGES: Record<VarianceMode, number> = {
  none: 0,
  low: 0.25,
  medium: 0.5,
  high: 0.75,
};

export interface CreateCountdownOptions {
  name: string;
  segments?: number;
  type?: CountdownType;
  description?: string;
  dynamicAdvancement?: boolean;
  behavior?: CountdownBehavior;
  variance?: VarianceMode;
  trigger?: Omit<CountdownTrigger, 'id' | 'fired'>;
}
