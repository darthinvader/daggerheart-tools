import type { Scar } from '@/lib/schemas/session-state';

export interface HopeWithScarsState {
  current: number;
  max: number;
  scars: Scar[];
  /** Extra hope slots beyond the primary 6 (user-added) */
  extraSlots?: number;
  /** Whether the companion's bonus hope slot is filled (independent toggle) */
  companionHopeFilled?: boolean;
  /** Keep max hope synced to SRD pool (6 − scars + extra slots). */
  autoCalculateMax?: boolean;
}
