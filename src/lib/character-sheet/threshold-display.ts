import type { ThresholdsSettings } from '@/lib/schemas/character-state';

/**
 * Optional Massive Damage house rule (SRD) — not a third armor threshold.
 * When enabled, damage ≥ 2× Severe marks 4 HP instead of 3.
 */
export function shouldShowMassiveThreshold(
  thresholds: ThresholdsSettings
): boolean {
  return thresholds.enableCritical;
}

/** Breakpoint for Massive Damage (= 2× Severe unless manually overridden). */
export function getDisplayMassiveThreshold(
  thresholds: ThresholdsSettings
): number {
  const severe = thresholds.values.severe;
  if (thresholds.autoMajor ?? true) {
    return severe * 2;
  }
  return thresholds.values.critical ?? severe * 2;
}
