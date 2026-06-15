/**
 * Date/time utility functions shared across the app.
 */

const relativeFormatter = new Intl.RelativeTimeFormat(undefined, {
  numeric: 'auto',
});

const RELATIVE_UNITS: { amount: number; unit: Intl.RelativeTimeFormatUnit }[] =
  [
    { amount: 60, unit: 'second' },
    { amount: 60, unit: 'minute' },
    { amount: 24, unit: 'hour' },
    { amount: 30, unit: 'day' },
  ];

/**
 * Format a date string as a relative time ("2h ago", "just now", etc.).
 * Falls back to locale date string for dates older than 30 days.
 */
export function formatRelativeTime(dateString: string): string {
  return formatRelativeTimeFromMs(new Date(dateString).getTime(), {
    fallbackDate: dateString,
  });
}

/** Like `formatRelativeTime`, but returns null when the input is missing. */
export function formatRelativeTimeOptional(
  dateString: string | undefined
): string | null {
  if (!dateString) return null;
  return formatRelativeTime(dateString);
}

function formatWithIntl(diffSec: number): string {
  let duration = -diffSec;
  let unit: Intl.RelativeTimeFormatUnit = 'second';

  for (const division of RELATIVE_UNITS) {
    if (Math.abs(duration) < division.amount) {
      unit = division.unit;
      break;
    }
    duration /= division.amount;
  }

  return relativeFormatter.format(Math.round(duration), unit);
}

/**
 * Format a millisecond timestamp as relative time.
 * Use `includeSeconds` for sub-minute undo/history UIs.
 */
export function formatRelativeTimeFromMs(
  timestamp: number,
  options?: { fallbackDate?: string; includeSeconds?: boolean }
): string {
  const diffMs = Date.now() - timestamp;
  const diffSec = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffMs / 60_000);
  const diffHours = Math.floor(diffMs / 3_600_000);
  const diffDays = Math.floor(diffMs / 86_400_000);

  if (options?.includeSeconds) {
    if (diffSec < 5) return 'just now';
    if (diffSec < 60) return `${diffSec}s ago`;
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 30) return `${diffDays}d ago`;
  } else if (diffDays < 30) {
    return formatWithIntl(diffSec);
  }

  if (diffDays >= 30) {
    if (options?.fallbackDate) {
      return new Date(options.fallbackDate).toLocaleDateString();
    }
    return new Date(timestamp).toLocaleDateString();
  }

  return `${diffDays}d ago`;
}
