import { z } from 'zod';

import { TierEnum } from './shared';

export const AdversaryTierEnum = TierEnum;
const AdversaryTierSchema = AdversaryTierEnum;

export const AdversaryRoleEnum = z.enum([
  'Bruiser',
  'Horde',
  'Leader',
  'Minion',
  'Ranged',
  'Skulk',
  'Social',
  'Solo',
  'Standard',
  'Support',
]);

const AdversaryThresholdsSchema = z.union([
  z.string(),
  z.object({
    major: z.number().nullable(),
    severe: z.number().nullable(),
    massive: z.number().nullable().optional(),
  }),
]);

const AdversaryAttackSchema = z.object({
  modifier: z.union([z.string(), z.number()]),
  name: z.string(),
  range: z.string(),
  damage: z.string(),
});

const AdversaryExperienceSchema = z.object({
  name: z.string(),
  bonus: z.number().int(),
  description: z.string().optional(),
});

const AdversaryFeatureSchema = z.object({
  name: z.string(),
  type: z.string().optional(),
  description: z.string(),
});

export const AdversarySchema = z.object({
  name: z.string(),
  tier: AdversaryTierSchema,
  role: AdversaryRoleEnum,
  description: z.string(),
  motivesAndTactics: z.string().optional(),
  difficulty: z.number(),
  thresholds: AdversaryThresholdsSchema,
  hp: z.number(),
  stress: z.number(),
  attack: AdversaryAttackSchema,
  experiences: z
    .array(z.union([z.string(), AdversaryExperienceSchema]))
    .default([]),
  features: z.array(z.union([z.string(), AdversaryFeatureSchema])).default([]),
  tags: z.array(z.string()).optional(),
});

type AdversaryTier = z.infer<typeof AdversaryTierEnum>;
type AdversaryRole = z.infer<typeof AdversaryRoleEnum>;
type AdversaryAttack = z.infer<typeof AdversaryAttackSchema>;
type AdversaryThresholds = z.infer<typeof AdversaryThresholdsSchema>;
type AdversaryExperience = z.infer<typeof AdversaryExperienceSchema>;
type AdversaryFeature = z.infer<typeof AdversaryFeatureSchema>;
export type Adversary = z.infer<typeof AdversarySchema>;
