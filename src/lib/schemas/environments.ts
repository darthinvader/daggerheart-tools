import { z } from 'zod';

import { TierEnum } from './shared';

export const EnvironmentTierEnum = TierEnum;
const EnvironmentTierSchema = EnvironmentTierEnum;

export const EnvironmentTypeEnum = z.enum([
  'Exploration',
  'Event',
  'Social',
  'Traversal',
]);

const EnvironmentDifficultySchema = z.union([z.number(), z.string()]);

const EnvironmentFeatureSchema = z.object({
  name: z.string(),
  type: z.string().optional(),
  description: z.string(),
  questions: z.array(z.string()).optional(),
});

export const EnvironmentSchema = z.object({
  name: z.string(),
  tier: EnvironmentTierSchema,
  type: EnvironmentTypeEnum,
  description: z.string(),
  impulses: z.array(z.string()),
  difficulty: EnvironmentDifficultySchema,
  potentialAdversaries: z.array(z.string()),
  features: z
    .array(z.union([z.string(), EnvironmentFeatureSchema]))
    .default([]),
});

type EnvironmentTier = z.infer<typeof EnvironmentTierEnum>;
type EnvironmentType = z.infer<typeof EnvironmentTypeEnum>;
type EnvironmentDifficulty = z.infer<typeof EnvironmentDifficultySchema>;
export type EnvironmentFeature = z.infer<typeof EnvironmentFeatureSchema>;
export type Environment = z.infer<typeof EnvironmentSchema>;
