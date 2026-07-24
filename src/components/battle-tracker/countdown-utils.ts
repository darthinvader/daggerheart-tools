/**
 * SRD countdown helpers (Chapter 3 — Countdowns).
 *
 * Stat blocks declare countdowns inline, e.g. "Countdown (5)",
 * "Countdown (Loop 1d6)", "Long-Term Countdown (8)", "Progress Countdown (8)".
 * Standard countdowns tick down on every PC action roll and trigger at 0;
 * loop countdowns reset to their starting value after triggering; dice
 * values ("1d6") are randomized starting values rolled on activation.
 */

export interface CountdownSpec {
  /** Resolved starting value (dice already rolled). */
  value: number;
  /** SRD "Loop" — resets to the starting value after triggering. */
  loop: boolean;
  /** Raw dice notation when the block uses a randomized starting value. */
  dice?: string;
  /** Feature/event name the countdown belongs to. */
  label?: string;
  /** Advancement clause quoted from the text ("ticks down when a PC attacks"). */
  advancement?: string;
}

type FeatureLike = string | { name?: string; description?: string };

const COUNTDOWN_RE =
  /(?:long-term\s+|progress\s+|consequence\s+)?countdown\s*\(([^)]+)\)/i;

const ADVANCEMENT_RE = /ticks? down\b([^.]*)\./i;

/** Roll dice notation like "1d6" or "2d6". `rng` injectable for tests. */
export function rollDiceNotation(
  notation: string,
  rng: () => number = Math.random
): number {
  const match = /^(\d*)d(\d+)$/i.exec(notation.trim());
  if (!match) return 0;
  const count = match[1] ? parseInt(match[1], 10) : 1;
  const sides = parseInt(match[2], 10);
  let total = 0;
  for (let i = 0; i < count; i++) {
    total += 1 + Math.floor(rng() * sides);
  }
  return total;
}

/**
 * Parse a "Countdown (...)" declaration from feature text.
 * Handles "5", "Loop 6", "Loop 1d6", "Decreasing 8", plain dice "1d12".
 */
export function parseCountdownSpec(
  text: string,
  rng: () => number = Math.random
): Omit<CountdownSpec, 'label' | 'advancement'> | null {
  const match = COUNTDOWN_RE.exec(text);
  const body = match?.[1]?.trim();
  if (!body) return null;
  const loop = /^loop\s+/i.test(body);
  const rest = body
    .replace(/^loop\s+/i, '')
    .replace(/^decreasing\s+/i, '')
    .trim();
  if (/^\d*d\d+$/i.test(rest)) {
    return { value: rollDiceNotation(rest, rng), loop, dice: rest };
  }
  const value = parseInt(rest, 10);
  if (Number.isNaN(value)) return null;
  return { value, loop };
}

/** Extract the advancement clause ("ticks down when a PC attacks"). */
export function extractAdvancement(text: string): string | undefined {
  const match = ADVANCEMENT_RE.exec(text);
  if (!match) return undefined;
  return `ticks down${match[1]}`.replace(/\s+/g, ' ').trim();
}

function featureNameAndText(feature: FeatureLike): {
  name?: string;
  text: string;
} {
  if (typeof feature === 'string') {
    // String features look like "Name - Type: description".
    const dash = feature.indexOf(' - ');
    return {
      name: dash > 0 ? feature.slice(0, dash).trim() : undefined,
      text: feature,
    };
  }
  return { name: feature.name, text: feature.description ?? '' };
}

/**
 * Scan a stat block's features for the first countdown declaration.
 * Returns the spec with the feature name and advancement clause attached.
 */
export function getCountdownSpecFromFeatures(
  features: readonly FeatureLike[],
  rng: () => number = Math.random
): CountdownSpec | null {
  for (const feature of features) {
    const { name, text } = featureNameAndText(feature);
    if (!COUNTDOWN_RE.test(text)) continue;
    const spec = parseCountdownSpec(text, rng);
    if (!spec) continue;
    return { ...spec, label: name, advancement: extractAdvancement(text) };
  }
  return null;
}

/** Fields to spread onto a tracker when a countdown spec was detected. */
export function countdownSpecToTrackerFields(spec: CountdownSpec): {
  countdown: number;
  countdownStart: number;
  countdownLoop: boolean;
  countdownLabel?: string;
  countdownAdvancement?: string;
} {
  return {
    countdown: spec.value,
    countdownStart: spec.value,
    countdownLoop: spec.loop,
    countdownLabel: spec.label,
    countdownAdvancement: spec.advancement,
  };
}
