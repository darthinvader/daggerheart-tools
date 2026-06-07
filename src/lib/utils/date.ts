/**
 * Date/time utility functions shared across the app.
 */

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

/**
 * Format a millisecond timestamp as relative time.
 * Use `includeSeconds` for sub-minute undo/history UIs.
 */
export function formatRelativeTimeFromMs(
  timestamp: number,
  options?: { fallbackDate?: string; includeSeconds?: boolean }
): string {
  const now = Date.now();
  const diffMs = now - timestamp;
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffMs / 60_000);
  const diffHours = Math.floor(diffMs / 3_600_000);
  const diffDays = Math.floor(diffMs / 86_400_000);

  if (options?.includeSeconds) {
    if (diffSecs < 5) return 'just now';
    if (diffSecs < 60) return `${diffSecs}s ago`;
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
  } else {
    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
  }

  if (diffDays < 30) return `${diffDays}d ago`;

  if (options?.fallbackDate) {
    return new Date(options.fallbackDate).toLocaleDateString();
  }
  return new Date(timestamp).toLocaleDateString();
}
