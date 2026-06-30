import { z } from 'zod';

// =====================================================================================
// Session & Rest State Tracking
// =====================================================================================

/**
 * Tracks which features have been used this session or since last rest
 */
const FeatureUsageSchema = z.object({
  featureId: z.string(),
  featureName: z.string(),
  usedCount: z.number().int().min(0).default(0),
  maxUses: z.number().int().min(1).default(1),
  refreshOn: z.enum(['short_rest', 'long_rest', 'session']),
});

const SessionStateSchema = z.object({
  sessionNumber: z.number().int().min(1).default(1),
  shortRestCount: z.number().int().min(0).max(3).default(0),
  featureUsage: z.array(FeatureUsageSchema).default([]),
  tagTeamUsed: z.boolean().default(false),
  lastRestType: z.enum(['short', 'long', 'none']).default('none'),
});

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

const DeathStateSchema = z.object({
  isUnconscious: z.boolean().default(false),
  scars: z.array(ScarSchema).default([]),
  deathMovesPending: z.boolean().default(false),
});

// =====================================================================================
// Character Notes & Journal
// =====================================================================================

const NoteEntrySchema = z.object({
  id: z.string(),
  title: z.string(),
  content: z.string(),
  sessionNumber: z.number().int().min(1).optional(),
  createdAt: z.string().datetime().optional(),
  tags: z.array(z.string()).default([]),
  pinned: z.boolean().default(false),
});

const CharacterNotesSchema = z.object({
  entries: z.array(NoteEntrySchema).default([]),
  quickNotes: z.string().default(''),
});

// =====================================================================================
// Downtime Actions
// =====================================================================================

const DowntimeMoveSchema = z.enum([
  'tend_to_wounds',
  'clear_stress',
  'repair_armor',
  'prepare',
  'tend_to_all_wounds',
  'clear_all_stress',
  'repair_all_armor',
  'work_on_project',
]);

const DowntimeLogEntrySchema = z.object({
  id: z.string(),
  restType: z.enum(['short', 'long']),
  move: DowntimeMoveSchema,
  result: z.string().optional(),
  diceRoll: z.number().int().optional(),
  timestamp: z.string().datetime().optional(),
});

// =====================================================================================
// Type Exports
// =====================================================================================

type FeatureUsage = z.infer<typeof FeatureUsageSchema>;
type SessionState = z.infer<typeof SessionStateSchema>;
export type Scar = z.infer<typeof ScarSchema>;
type DeathState = z.infer<typeof DeathStateSchema>;
type NoteEntry = z.infer<typeof NoteEntrySchema>;
type CharacterNotes = z.infer<typeof CharacterNotesSchema>;
type DowntimeMove = z.infer<typeof DowntimeMoveSchema>;
type DowntimeLogEntry = z.infer<typeof DowntimeLogEntrySchema>;

// =====================================================================================
// Default Values
// =====================================================================================

const DEFAULT_SESSION_STATE: SessionState = {
  sessionNumber: 1,
  shortRestCount: 0,
  featureUsage: [],
  tagTeamUsed: false,
  lastRestType: 'none',
};

const DEFAULT_DEATH_STATE: DeathState = {
  isUnconscious: false,
  scars: [],
  deathMovesPending: false,
};

const DEFAULT_CHARACTER_NOTES: CharacterNotes = {
  entries: [],
  quickNotes: '',
};
